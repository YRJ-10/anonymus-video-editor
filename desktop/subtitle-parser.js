"use strict";

const MAX_TEXT_LENGTH = 240;
const MIN_DURATION = 0.1;

function parseTimestamp(raw) {
  const match = String(raw || "")
    .trim()
    .match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[.,](\d{1,3})$/);
  if (!match) return null;

  const hours = match[1] ? Number(match[1]) : 0;
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  const millis = Number(match[4].padEnd(3, "0"));

  if (minutes >= 60 || seconds >= 60) return null;
  const total = hours * 3600 + minutes * 60 + seconds + millis / 1000;
  return Math.round(total * 10000) / 10000;
}

function cleanSubtitleText(lines) {
  const joined = lines
    .join("\n")
    .replace(/\{\\[^}]*\}/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n")
    .trim();

  return joined.slice(0, MAX_TEXT_LENGTH);
}

function parseSubtitles(content) {
  const normalized = String(content || "")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n");
  const blocks = normalized.split(/\n{2,}/);
  const entries = [];

  for (const block of blocks) {
    const lines = block
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;

    const first = lines[0].toUpperCase();
    if (
      first.startsWith("WEBVTT") ||
      first.startsWith("NOTE") ||
      first.startsWith("STYLE") ||
      first.startsWith("REGION")
    ) {
      continue;
    }

    const timeLineIndex = lines.findIndex((line) => line.includes("-->"));
    if (timeLineIndex === -1) continue;

    const timeLine = lines[timeLineIndex];
    const parts = timeLine.split("-->");
    if (parts.length !== 2) continue;

    const start = parseTimestamp(parts[0].trim());
    const endToken = parts[1].trim().split(/\s+/)[0];
    const end = parseTimestamp(endToken);
    if (start === null || end === null || end <= start) continue;

    const text = cleanSubtitleText(lines.slice(timeLineIndex + 1));
    if (!text) continue;

    entries.push({
      start,
      end: Math.max(start + MIN_DURATION, end),
      text,
    });
  }

  return entries.sort((left, right) => left.start - right.start);
}

module.exports = {
  parseSubtitles,
  parseTimestamp,
};
