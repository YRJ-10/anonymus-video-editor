"use strict";

const fs = require("node:fs");

const MAX_ISSUES_PER_PATTERN = 1;
const FORBIDDEN_METADATA_KEY_PATTERN =
  /\b(?:creation_time|encoded_by|encoder|artist|album|comment|copyright|description|title|location|gps(?:latitude|longitude)?|device[_ -]?model|camera[_ -]?model|software)\b/gi;
const STRONG_STANDALONE_METADATA_KEYS = new Set([
  "creation_time",
  "encoded_by",
  "gpslatitude",
  "gpslongitude",
  "device_model",
  "device-model",
  "device model",
  "camera_model",
  "camera-model",
  "camera model",
]);

const FORBIDDEN_RAW_PATTERNS = Object.freeze([
  { label: "source-secret marker", pattern: /SOURCE_SECRET/i },
  { label: "trace marker", pattern: /TRACE_ME/i },
  { label: "FFmpeg signature", pattern: /\bFFmpeg\b/i, containerOnly: true },
  { label: "FFmpeg signature", pattern: /\b(?:FFmpeg|ffmpeg|FFMPEG)\b/ },
  { label: "Lavf muxer signature", pattern: /\bLavf\d/i, containerOnly: true },
  { label: "Lavf muxer signature", pattern: /\bLavf\d{2}\.\d/ },
  { label: "x264 encoder signature", pattern: /\bx264\b/i, containerOnly: true },
  {
    label: "x264 encoder signature",
    pattern: /\bx264(?:\s*-\s*core|\s+build|\s+r\d{3,}|\s+encoding)/i,
  },
  {
    label: "QuickTime metadata namespace",
    pattern: /\b(?:com\.apple\.quicktime|QuickTime|iTunes|iTun[A-Za-z0-9_]{3,})\b/,
  },
  { label: "Windows user path", pattern: /[A-Za-z]:\\(?:Users|Documents and Settings)\\/i },
  { label: "Unix user path", pattern: /\/(?:home|Users)\/[^/\s]+/i, containerOnly: true },
  { label: "Unix user path", pattern: /\/(?:home|Users)\/[A-Za-z0-9._-]{3,}\// },
  { label: "URL", pattern: /\b(?:https?:\/\/[A-Z0-9.-]{3,}|www\.[A-Z0-9-]{2,}\.[A-Z]{2,})\b/i },
  { label: "email address", pattern: /\b[A-Z0-9._%+-]{3,}@[A-Z0-9.-]{3,}\.[A-Z]{3,}\b/i, containerOnly: true },
  { label: "email address", pattern: /\b[A-Za-z0-9._%+-]{4,}@[A-Za-z0-9-]{3,}\.[A-Za-z]{2,6}\b/ },
]);

const FORBIDDEN_RAW_BOX_TYPES = Object.freeze(["uuid", "udta", "meta", "ilst", "keys"]);
const FORBIDDEN_RAW_BOX_SIGNATURES = Object.freeze(
  FORBIDDEN_RAW_BOX_TYPES.map((type) => ({ type, signature: Buffer.from(type, "latin1") })),
);
const STREAM_CHUNK_SIZE = 4 * 1024 * 1024;
const STREAM_OVERLAP = 256;

function isPrintableAscii(byte) {
  return byte >= 0x20 && byte <= 0x7e;
}

function clipped(value) {
  return value.length <= 80 ? value : `${value.slice(0, 77)}...`;
}

function extractAsciiRuns(buffer, minimumLength = 4) {
  const runs = [];
  let start = null;

  for (let offset = 0; offset <= buffer.length; offset += 1) {
    const printable = offset < buffer.length && isPrintableAscii(buffer[offset]);
    if (printable && start === null) start = offset;
    if ((!printable || offset === buffer.length) && start !== null) {
      if (offset - start >= minimumLength) {
        runs.push({
          encoding: "ASCII",
          offset: start,
          text: buffer.toString("latin1", start, offset),
        });
      }
      start = null;
    }
  }

  return runs;
}

function extractUtf16LeRuns(buffer, minimumLength = 4) {
  const runs = [];
  let offset = 0;

  while (offset + 1 < buffer.length) {
    const start = offset;
    let text = "";
    while (
      offset + 1 < buffer.length &&
      isPrintableAscii(buffer[offset]) &&
      buffer[offset + 1] === 0x00
    ) {
      text += String.fromCharCode(buffer[offset]);
      offset += 2;
    }

    if (text.length >= minimumLength) {
      runs.push({ encoding: "UTF-16LE", offset: start, text });
      continue;
    }
    offset = start + 1;
  }

  return runs;
}

function nextNonWhitespace(text, index) {
  for (let cursor = index; cursor < text.length; cursor += 1) {
    if (!/\s/.test(text[cursor])) return text[cursor];
  }
  return "";
}

function normalizeMetadataKey(key) {
  return String(key || "").toLowerCase();
}

function hasCanonicalKeyCasing(rawKey) {
  return (
    rawKey === rawKey.toLowerCase() ||
    rawKey === rawKey.toUpperCase() ||
    (rawKey[0] === rawKey[0].toUpperCase() &&
      rawKey.slice(1) === rawKey.slice(1).toLowerCase())
  );
}

function hasMetadataKeyContext(text, match, inMdat = false) {
  const rawKey = match[0];
  const key = normalizeMetadataKey(rawKey);
  if (STRONG_STANDALONE_METADATA_KEYS.has(key)) return true;

  const afterIndex = match.index + rawKey.length;
  let cursor = afterIndex;
  while (cursor < text.length && /\s/.test(text[cursor])) cursor += 1;
  const separator = text[cursor] || "";
  if (separator !== ":" && separator !== "=") return false;
  const rest = text.slice(cursor + 1).trim();
  if (inMdat) {
    // Inside compressed video/audio payload (mdat), random entropy bytes can spell
    // mixed-case 3-letter noise like "GpS=Ta" once every ~200 MB. Require realistic
    // metadata casing and a structured value (>= 5 clean characters) inside mdat.
    if (!hasCanonicalKeyCasing(rawKey)) return false;
    return /^[A-Za-z0-9.,_:/+ -]{5,}/.test(rest);
  }
  // Outside mdat (MP4 headers/boxes/non-MP4): strict check (>= 2 value chars).
  return rest.length >= 2;
}

function findForbiddenMetadataKey(text, inMdat = false) {
  FORBIDDEN_METADATA_KEY_PATTERN.lastIndex = 0;
  for (const match of text.matchAll(FORBIDDEN_METADATA_KEY_PATTERN)) {
    if (hasMetadataKeyContext(text, match, inMdat)) return match[0];
  }
  return null;
}

function findMdatPayloadRange(fd, fileSize) {
  const header = Buffer.allocUnsafe(16);
  let offset = 0;
  let sawFtyp = false;
  let mdatRange = null;

  while (offset + 8 <= fileSize) {
    const toRead = Math.min(16, fileSize - offset);
    fs.readSync(fd, header, 0, toRead, offset);
    let size = header.readUInt32BE(0);
    const type = header.toString("latin1", 4, 8);
    let headerSize = 8;

    if (size === 1) {
      if (toRead < 16) return null;
      const largeSize = header.readBigUInt64BE(8);
      if (largeSize > BigInt(Number.MAX_SAFE_INTEGER)) return null;
      size = Number(largeSize);
      headerSize = 16;
    } else if (size === 0) {
      size = fileSize - offset;
    }

    if (size < headerSize || offset + size > fileSize) return null;
    if (offset === 0 && type === "ftyp") sawFtyp = true;
    if (type === "mdat") {
      mdatRange = { start: offset + headerSize, end: offset + size };
    }
    offset += size;
  }

  return sawFtyp && offset === fileSize ? mdatRange : null;
}

function isInsideMdat(fileOffset, mdatRange) {
  return Boolean(mdatRange && fileOffset >= mdatRange.start && fileOffset < mdatRange.end);
}

function inspectRunText(encoding, fileOffset, text, state) {
  const stride = encoding === "UTF-16LE" ? 2 : 1;
  for (let index = 0; index < FORBIDDEN_RAW_PATTERNS.length; index += 1) {
    if (state.patternHits[index] >= MAX_ISSUES_PER_PATTERN) continue;
    const { label, pattern, containerOnly } = FORBIDDEN_RAW_PATTERNS[index];
    const match = pattern.exec(text);
    if (!match) continue;
    const matchOffset = fileOffset + match.index * stride;
    if (containerOnly && isInsideMdat(matchOffset, state.mdatRange)) continue;
    state.issues.push(
      `raw ${encoding} text contains forbidden ${label} at byte ${matchOffset}: ${JSON.stringify(clipped(text))}`,
    );
    state.patternHits[index] += 1;
  }

  if (state.metadataHits < MAX_ISSUES_PER_PATTERN) {
    FORBIDDEN_METADATA_KEY_PATTERN.lastIndex = 0;
    for (const match of text.matchAll(FORBIDDEN_METADATA_KEY_PATTERN)) {
      const matchOffset = fileOffset + match.index * stride;
      const matchInMdat = isInsideMdat(matchOffset, state.mdatRange);
      if (hasMetadataKeyContext(text, match, matchInMdat)) {
        state.issues.push(
          `raw ${encoding} text contains forbidden metadata key ${JSON.stringify(match[0])} at byte ${matchOffset}: ${JSON.stringify(clipped(text))}`,
        );
        state.metadataHits += 1;
        break;
      }
    }
  }
}

function scanChunkRuns(buffer, length, baseOffset, state) {
  let asciiStart = -1;
  for (let offset = 0; offset <= length; offset += 1) {
    const printable = offset < length && isPrintableAscii(buffer[offset]);
    if (printable) {
      if (asciiStart === -1) asciiStart = offset;
    } else if (asciiStart !== -1) {
      if (offset - asciiStart >= 4) {
        inspectRunText(
          "ASCII",
          baseOffset + asciiStart,
          buffer.toString("latin1", asciiStart, offset),
          state,
        );
      }
      asciiStart = -1;
    }
  }

  let offset = 0;
  while (offset + 1 < length) {
    if (isPrintableAscii(buffer[offset]) && buffer[offset + 1] === 0x00) {
      const start = offset;
      let count = 0;
      while (
        offset + 1 < length &&
        isPrintableAscii(buffer[offset]) &&
        buffer[offset + 1] === 0x00
      ) {
        count += 1;
        offset += 2;
      }
      if (count >= 4) {
        let text = "";
        for (let cursor = start; cursor < offset; cursor += 2) {
          text += String.fromCharCode(buffer[cursor]);
        }
        inspectRunText("UTF-16LE", baseOffset + start, text, state);
      }
    } else {
      offset += 1;
    }
  }

  const slice = length === buffer.length ? buffer : buffer.subarray(0, length);
  for (let index = 0; index < FORBIDDEN_RAW_BOX_SIGNATURES.length; index += 1) {
    if (state.boxHits[index] >= 1) continue;
    const { type, signature } = FORBIDDEN_RAW_BOX_SIGNATURES[index];
    let searchFrom = 4;
    while (searchFrom < length) {
      const found = slice.indexOf(signature, searchFrom);
      if (found === -1) break;
      const size = slice.readUInt32BE(found - 4);
      const fileBoxOffset = baseOffset + found - 4;
      if (
        !isInsideMdat(fileBoxOffset, state.mdatRange) &&
        size >= 8 &&
        fileBoxOffset + size <= state.fileSize
      ) {
        state.issues.push(
          `raw file scan found forbidden MP4 box signature ${type} at byte ${fileBoxOffset}`,
        );
        state.boxHits[index] = 1;
        break;
      }
      searchFrom = found + 1;
    }
  }
}

function validateRawFileAnonymity(filePath) {
  const fd = fs.openSync(filePath, "r");
  try {
    const fileSize = fs.fstatSync(fd).size;
    const state = {
      fileSize,
      mdatRange: findMdatPayloadRange(fd, fileSize),
      issues: [],
      patternHits: new Uint8Array(FORBIDDEN_RAW_PATTERNS.length),
      metadataHits: 0,
      boxHits: new Uint8Array(FORBIDDEN_RAW_BOX_SIGNATURES.length),
    };

    if (fileSize === 0) return state.issues;

    const readSize = Math.min(fileSize, STREAM_CHUNK_SIZE);
    const buffer = Buffer.allocUnsafe(readSize + STREAM_OVERLAP);
    let filePos = 0;
    let carry = 0;

    while (filePos < fileSize) {
      const toRead = Math.min(readSize, fileSize - filePos);
      const bytesRead = fs.readSync(fd, buffer, carry, toRead, filePos);
      if (bytesRead <= 0) break;

      const totalLength = carry + bytesRead;
      const baseOffset = filePos - carry;
      scanChunkRuns(buffer, totalLength, baseOffset, state);

      filePos += bytesRead;
      if (filePos < fileSize) {
        carry = Math.min(STREAM_OVERLAP, totalLength);
        buffer.copy(buffer, 0, totalLength - carry, totalLength);
      }
    }

    return state.issues;
  } finally {
    fs.closeSync(fd);
  }
}

module.exports = {
  extractAsciiRuns,
  extractUtf16LeRuns,
  findForbiddenMetadataKey,
  validateRawFileAnonymity,
};
