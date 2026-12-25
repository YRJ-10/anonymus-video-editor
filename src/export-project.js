"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync, spawn } = require("node:child_process");
const { bundledMediaTool } = require("./process");
const { probeFile } = require("./probe");
const { verifyFile } = require("./verify");
const { removeMoovMetadataBoxes } = require("./mp4");
const {
  blurEffectAt,
  flattenClips,
  normalizeAudioEq,
  normalizeBlurEffect,
  normalizeBlurKeyframes,
  normalizeColorAdjustment,
  normalizeMask,
  normalizeTextKeyframes,
  normalizeTextTypography,
  normalizeTransform,
  normalizeTransition,
  textPositionAt,
  mediaTransformAt,
  normalizeMediaKeyframes,
} = require("../desktop/renderer/timeline-model");
const { resolveFontFile } = require("./fonts");

const BLUR_TRACKING_SAFETY_PADDING_PX = 8;

const EXPORT_QUALITY_PRESETS = Object.freeze({
  ultra: Object.freeze({
    id: "ultra",
    label: "Ultra (DSLR)",
    crf: "16",
    audioBitrate: "256k",
  }),
  high: Object.freeze({
    id: "high",
    label: "High Quality",
    crf: "18",
    audioBitrate: "192k",
  }),
  balanced: Object.freeze({
    id: "balanced",
    label: "Balanced",
    crf: "21",
    audioBitrate: "160k",
  }),
  small: Object.freeze({
    id: "small",
    label: "Small File",
    crf: "26",
    audioBitrate: "128k",
  }),
});

let cachedGpuEncoder;

function detectGpuEncoder() {
  if (cachedGpuEncoder !== undefined) return cachedGpuEncoder;
  const ffmpeg = bundledMediaTool("ffmpeg");
  const candidates = [
    {
      encoder: "h264_nvenc",
      vendor: "NVIDIA",
      label: "GPU (NVIDIA NVENC)",
      probeArgs: ["-c:v", "h264_nvenc", "-preset", "p5", "-cq", "19"],
    },
    {
      encoder: "h264_amf",
      vendor: "AMD",
      label: "GPU (AMD AMF)",
      probeArgs: ["-c:v", "h264_amf", "-quality", "quality", "-rc", "cqp", "-qp_i", "19", "-qp_p", "19"],
    },
    {
      encoder: "h264_qsv",
      vendor: "Intel",
      label: "GPU (Intel QSV)",
      probeArgs: ["-c:v", "h264_qsv", "-global_quality", "19"],
    },
  ];
  for (const candidate of candidates) {
    try {
      execFileSync(
        ffmpeg,
        [
          "-hide_banner",
          "-v",
          "error",
          "-f",
          "lavfi",
          "-i",
          "color=c=black:s=256x144:r=30:d=0.1",
          "-pix_fmt",
          "yuv420p",
          ...candidate.probeArgs,
          "-f",
          "null",
          "-",
        ],
        { windowsHide: true, stdio: "pipe", timeout: 8000 },
      );
      cachedGpuEncoder = {
        encoder: candidate.encoder,
        vendor: candidate.vendor,
        label: candidate.label,
      };
      return cachedGpuEncoder;
    } catch {
      // Try next GPU encoder.
    }
  }
  cachedGpuEncoder = null;
  return null;
}

function buildVideoEncoderArgs(quality, level, gpu) {
  if (!gpu) {
    return [
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      quality.crf,
      "-pix_fmt",
      "yuv420p",
      "-profile:v",
      "high",
      "-level:v",
      level,
      "-flags:v",
      "+bitexact",
      "-bsf:v",
      "filter_units=remove_types=6",
    ];
  }
  if (gpu.encoder === "h264_nvenc") {
    return [
      "-c:v",
      "h264_nvenc",
      "-preset",
      "p5",
      "-rc",
      "vbr",
      "-cq",
      quality.crf,
      "-b:v",
      "0",
      "-pix_fmt",
      "yuv420p",
      "-profile:v",
      "high",
      "-level:v",
      level,
      "-bsf:v",
      "filter_units=remove_types=6",
    ];
  }
  if (gpu.encoder === "h264_amf") {
    return [
      "-c:v",
      "h264_amf",
      "-quality",
      "balanced",
      "-rc",
      "cqp",
      "-qp_i",
      quality.crf,
      "-qp_p",
      quality.crf,
      "-qp_b",
      quality.crf,
      "-pix_fmt",
      "yuv420p",
      "-profile:v",
      "high",
      "-level:v",
      level,
      "-bsf:v",
      "filter_units=remove_types=6",
    ];
  }
  return [
    "-c:v",
    "h264_qsv",
    "-preset",
    "medium",
    "-global_quality",
    quality.crf,
    "-pix_fmt",
    "yuv420p",
    "-profile:v",
    "high",
    "-level:v",
    level,
    "-bsf:v",
    "filter_units=remove_types=6",
  ];
}

function exportQualityPreset(value) {
  return EXPORT_QUALITY_PRESETS[value] || EXPORT_QUALITY_PRESETS.balanced;
}

function clipSpeed(clip) {
  return Math.min(4, Math.max(0.1, Number(clip.speed) || 1));
}

function sourceDuration(clip) {
  return Math.max(0, Number(clip.sourceOut) - Number(clip.sourceIn));
}

function clipDuration(clip) {
  return sourceDuration(clip) / clipSpeed(clip);
}

function clipEnd(clip) {
  return Number(clip.start) + clipDuration(clip);
}

function projectDuration(project) {
  return project.clips.reduce((maximum, clip) => Math.max(maximum, clipEnd(clip)), 0);
}

function filterNumber(value) {
  return Number(value).toFixed(4).replace(/\.?0+$/, "");
}

function clipVolume(clip) {
  if (clip.muted) return 0;
  return Math.min(2, Math.max(0, Number(clip.volume ?? 1)));
}

function atempoChain(factor) {
  const filters = [];
  let remaining = factor;
  while (remaining > 2.0) {
    filters.push("atempo=2");
    remaining /= 2;
  }
  while (remaining < 0.5) {
    filters.push("atempo=0.5");
    remaining /= 0.5;
  }
  if (Math.abs(remaining - 1) > 0.001) {
    filters.push(`atempo=${filterNumber(remaining)}`);
  }
  return filters;
}

function buildAudioFilterChain(inputIndex, clip, audioLabel) {
  const srcLen = sourceDuration(clip);
  const timelineLen = clipDuration(clip);
  const speed = clipSpeed(clip);
  const pitch = Math.round(Math.min(12, Math.max(-12, Number(clip.pitch) || 0)));
  const pitchFactor = pitch === 0 ? 1 : Math.pow(2, pitch / 12);
  const tempoFactor = speed / pitchFactor;
  const delay = Math.max(0, Math.round(Number(clip.start) * 1000));
  const fIn = Math.min(timelineLen / 2, Math.max(0, Number(clip.fadeIn) || 0));
  const fOut = Math.min(timelineLen / 2, Math.max(0, Number(clip.fadeOut) || 0));

  const chain = [
    `atrim=duration=${filterNumber(srcLen)}`,
    "asetpts=PTS-STARTPTS",
    "aresample=48000",
    "aformat=sample_rates=48000:channel_layouts=stereo",
  ];
  if (pitch !== 0) {
    chain.push(`asetrate=${filterNumber(48000 * pitchFactor)}`, "aresample=48000");
  }
  chain.push(...atempoChain(tempoFactor));
  if (pitch !== 0 || Math.abs(speed - 1) > 0.001) {
    chain.push(`atrim=duration=${filterNumber(timelineLen)}`);
  }
  const eq = clip.audioEq ? normalizeAudioEq(clip.audioEq) : null;
  if (eq) {
    if (eq.highpass) chain.push("highpass=f=80");
    if (Math.abs(eq.bass) > 0.05) {
      chain.push(`bass=g=${filterNumber(eq.bass)}:f=100:w=0.6`);
    }
    if (Math.abs(eq.mid) > 0.05) {
      chain.push(`equalizer=f=1000:t=q:w=1.0:g=${filterNumber(eq.mid)}`);
    }
    if (Math.abs(eq.treble) > 0.05) {
      chain.push(`treble=g=${filterNumber(eq.treble)}:f=8000:w=0.6`);
    }
  }
  chain.push(`volume=${filterNumber(clipVolume(clip))}`);
  if (fIn > 0.001) chain.push(`afade=t=in:st=0:d=${filterNumber(fIn)}`);
  if (fOut > 0.001) {
    chain.push(
      `afade=t=out:st=${filterNumber(Math.max(0, timelineLen - fOut))}:d=${filterNumber(fOut)}`,
    );
  }
  chain.push(`adelay=delays=${delay}:all=1`);
  return `[${inputIndex}:a:0]${chain.join(",")}[${audioLabel}]`;
}

function textFadeAlphaExpression(clip) {
  const start = Number(clip.start);
  const dur = clipDuration(clip);
  const end = start + dur;
  const fIn = Math.min(dur / 2, Math.max(0, Number(clip.fadeIn) || 0));
  const fOut = Math.min(dur / 2, Math.max(0, Number(clip.fadeOut) || 0));
  if (fIn <= 0.001 && fOut <= 0.001) return "";
  const inExpr =
    fIn > 0.001
      ? `if(lt(t\\,${filterNumber(start + fIn)})\\,(t-${filterNumber(start)})/${filterNumber(fIn)}\\,`
      : "";
  const outExpr =
    fOut > 0.001
      ? `if(gt(t\\,${filterNumber(end - fOut)})\\,(${filterNumber(end)}-t)/${filterNumber(fOut)}\\,1)`
      : "1";
  return inExpr ? `${inExpr}${outExpr})` : outExpr;
}

function colorAdjustmentFilter(clip) {
  const color = normalizeColorAdjustment(clip.colorAdjustment);
  const filters = [];
  if (Math.abs(color.exposure || 0) > 0.001) {
    const exp = filterNumber((color.exposure || 0) / 50);
    filters.push(`exposure=exposure=${exp}`);
  }
  if (
    Math.abs(color.brightness) > 0.001 ||
    Math.abs(color.contrast - 100) > 0.001 ||
    Math.abs(color.saturation - 100) > 0.001
  ) {
    const brightness = filterNumber(color.brightness / 200);
    const contrast = filterNumber(color.contrast / 100);
    const saturation = filterNumber(color.saturation / 100);
    filters.push(`eq=brightness=${brightness}:contrast=${contrast}:saturation=${saturation}`);
  }
  const warmth = (color.warmth || 0) / 250;
  const highlights = (color.highlights || 0) / 250;
  const shadows = (color.shadows || 0) / 250;
  if (
    Math.abs(warmth) > 0.001 ||
    Math.abs(highlights) > 0.001 ||
    Math.abs(shadows) > 0.001
  ) {
    const rs = filterNumber(Math.max(-1, Math.min(1, warmth + shadows)));
    const gs = filterNumber(Math.max(-1, Math.min(1, shadows)));
    const bs = filterNumber(Math.max(-1, Math.min(1, -warmth + shadows)));
    const rm = filterNumber(Math.max(-1, Math.min(1, warmth)));
    const bm = filterNumber(Math.max(-1, Math.min(1, -warmth)));
    const rh = filterNumber(Math.max(-1, Math.min(1, warmth + highlights)));
    const gh = filterNumber(Math.max(-1, Math.min(1, highlights)));
    const bh = filterNumber(Math.max(-1, Math.min(1, -warmth + highlights)));
    filters.push(
      `colorbalance=rs=${rs}:gs=${gs}:bs=${bs}:rm=${rm}:bm=${bm}:rh=${rh}:gh=${gh}:bh=${bh}`,
    );
  }
  if (Math.abs(color.vibrance || 0) > 0.001) {
    const vib = filterNumber((color.vibrance || 0) / 100);
    filters.push(`vibrance=intensity=${vib}`);
  }
  if ((color.sharpen || 0) > 0.001) {
    const amt = filterNumber(((color.sharpen || 0) / 100) * 2.5);
    filters.push(`unsharp=5:5:${amt}:5:5:0`);
  }
  if ((color.vignette || 0) > 0.001) {
    const angle = filterNumber((Math.PI / 5) + ((color.vignette || 0) / 100) * (Math.PI / 4));
    filters.push(`vignette=angle=${angle}`);
  }
  return filters.join(",");
}

function pointInPolygon(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i].x;
    const yi = pts[i].y;
    const xj = pts[j].x;
    const yj = pts[j].y;
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function writeMaskPgm(filePath, rawMask, width = 480, height = 270) {
  const mask = normalizeMask(rawMask);
  const header = Buffer.from(`P5\n${width} ${height}\n255\n`, "ascii");
  const pixels = Buffer.allocUnsafe(width * height);
  const insideVal = mask.invert ? 0 : 255;
  const outsideVal = mask.invert ? 255 : 0;

  if (mask.shape === "polygon") {
    if (mask.points.length < 3) {
      pixels.fill(255);
      fs.writeFileSync(filePath, Buffer.concat([header, pixels]));
      return;
    }
    const pts = mask.points.map((p) => ({
      x: (p.x / 100) * width,
      y: (p.y / 100) * height,
    }));
    for (let y = 0; y < height; y += 1) {
      const py = y + 0.5;
      const rowOff = y * width;
      for (let x = 0; x < width; x += 1) {
        pixels[rowOff + x] = pointInPolygon(x + 0.5, py, pts)
          ? insideVal
          : outsideVal;
      }
    }
    fs.writeFileSync(filePath, Buffer.concat([header, pixels]));
    return;
  }

  const cx = (mask.x / 100) * width;
  const cy = (mask.y / 100) * height;
  const rx = Math.max(1, ((mask.width / 100) * width) / 2);
  const ry = Math.max(1, ((mask.height / 100) * height) / 2);

  for (let y = 0; y < height; y += 1) {
    const dy = (y + 0.5 - cy) / ry;
    const rowOff = y * width;
    for (let x = 0; x < width; x += 1) {
      const dx = (x + 0.5 - cx) / rx;
      const inside =
        mask.shape === "ellipse"
          ? dx * dx + dy * dy <= 1
          : Math.abs(dx) <= 1 && Math.abs(dy) <= 1;
      pixels[rowOff + x] = inside ? insideVal : outsideVal;
    }
  }
  fs.writeFileSync(filePath, Buffer.concat([header, pixels]));
}

function escapeFilterPath(filePath) {
  return filePath
    .replaceAll("\\", "/")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/,/g, "\\,")
    .replace(/\[/g, "\\[")
    .replace(/\]/g, "\\]");
}

function findSystemFont() {
  const candidates = [
    process.env.WINDIR && path.join(process.env.WINDIR, "Fonts", "arial.ttf"),
    process.env.WINDIR && path.join(process.env.WINDIR, "Fonts", "segoeui.ttf"),
    process.env.WINDIR && path.join(process.env.WINDIR, "Fonts", "consola.ttf"),
    "C:\\Windows\\Fonts\\arial.ttf",
    "C:\\Windows\\Fonts\\segoeui.ttf",
    "C:\\Windows\\Fonts\\consola.ttf",
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/Library/Fonts/Arial.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
    "/System/Library/Fonts/PingFang.ttc",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
    "/usr/share/fonts/truetype/ubuntu/Ubuntu-R.ttf",
    "/usr/share/fonts/truetype/freefont/FreeSans.ttf",
  ].filter(Boolean);
  return candidates.find((candidate) => fs.existsSync(candidate)) || null;
}

function makeTemporaryPaths(outputPath) {
  const directory = path.dirname(outputPath);
  const base = path.basename(outputPath, path.extname(outputPath));
  const token = crypto.randomBytes(6).toString("hex");
  return {
    output: path.join(directory, `.${base}.render-${process.pid}-${token}.mp4`),
    supportDirectory: path.join(directory, `.anon-export-${process.pid}-${token}`),
  };
}

async function hasAudioStream(filePath, cache) {
  if (!cache.has(filePath)) {
    const probe = await probeFile(filePath);
    cache.set(
      filePath,
      (probe.streams || []).some((stream) => stream.codec_type === "audio"),
    );
  }
  return cache.get(filePath);
}

function makeEvenSpan(value, maximum) {
  const span = Math.max(2, Math.min(maximum, Math.round(value)));
  if (span % 2 === 0) return span;
  return span < maximum ? span + 1 : span - 1;
}

function blurRegionForEffect(canvas, effect, padding = 0) {
  const normalized = normalizeBlurEffect(effect);
  const baseWidth = makeEvenSpan(canvas.width * (normalized.width / 100), canvas.width);
  const baseHeight = makeEvenSpan(canvas.height * (normalized.height / 100), canvas.height);
  const baseX = Math.min(
    canvas.width - baseWidth,
    Math.max(0, Math.round(canvas.width * (normalized.x / 100) - baseWidth / 2)),
  );
  const baseY = Math.min(
    canvas.height - baseHeight,
    Math.max(0, Math.round(canvas.height * (normalized.y / 100) - baseHeight / 2)),
  );
  const left = Math.max(0, baseX - padding);
  const top = Math.max(0, baseY - padding);
  const right = Math.min(canvas.width, baseX + baseWidth + padding);
  const bottom = Math.min(canvas.height, baseY + baseHeight + padding);
  const regionWidth = makeEvenSpan(right - left, canvas.width - left);
  const regionHeight = makeEvenSpan(bottom - top, canvas.height - top);
  return {
    x: left,
    y: top,
    width: regionWidth,
    height: regionHeight,
    strength: Math.max(
      1,
      Math.min(normalized.strength, Math.floor(Math.min(regionWidth, regionHeight) / 2)),
    ),
  };
}

function buildInterpolationExpression(values, timeVar = "t") {
  const build = (index) => {
    if (index >= values.length - 1) {
      return filterNumber(values[values.length - 1].value);
    }
    const current = values[index];
    const next = values[index + 1];
    const span = Math.max(0.0001, next.time - current.time);
    const linear =
      `${filterNumber(current.value)}+(${filterNumber(next.value - current.value)})*` +
      `(${timeVar}-${filterNumber(current.time)})/${filterNumber(span)}`;
    if (index === 0) {
      return `if(lt(${timeVar}\\,${filterNumber(current.time)})\\,${filterNumber(current.value)}\\,if(lte(${timeVar}\\,${filterNumber(next.time)})\\,${linear}\\,${build(index + 1)}))`;
    }
    return `if(lte(${timeVar}\\,${filterNumber(next.time)})\\,${linear}\\,${build(index + 1)})`;
  };
  return build(0);
}

function blurExpression(points, field) {
  if (points.length === 0) return "0";
  return buildInterpolationExpression(
    points.map((point) => ({ time: Number(point.time), value: Number(point[field]) })),
  );
}

// For x/y: raw values are 0-100, FFmpeg needs 0-1 ratio
function textPositionExpression(points, field, timeVar = "t") {
  if (points.length === 0) return "0";
  const values = points.map((point) => ({
    time: Number(point.time),
    value: Number(point[field]) / 100,
  }));
  return buildInterpolationExpression(values, timeVar);
}

// For scale and other raw values that should NOT be divided by 100
function rawValueExpression(points, field, timeVar = "t") {
  if (points.length === 0) return "1";
  const values = points.map((point) => ({
    time: Number(point.time),
    value: Number(point[field]),
  }));
  return buildInterpolationExpression(values, timeVar);
}

function textPositionPointsForClip(clip) {
  const duration = Math.max(clip.sourceOut || 0, clip.assetDuration || 0, clipDuration(clip));
  const sourceStart = Number(clip.sourceIn) || 0;
  const sourceEnd = Number(clip.sourceOut) || sourceStart + clipDuration(clip);
  const keyframes = normalizeTextKeyframes(clip.keyframes, duration, {
    x: clip.x,
    y: clip.y,
  });
  return [
    { time: Number(clip.start), ...textPositionAt(clip, Number(clip.start)) },
    ...keyframes
      .filter((keyframe) => keyframe.time >= sourceStart && keyframe.time <= sourceEnd)
      .map((keyframe) => ({
        time: Number(clip.start) + (keyframe.time - sourceStart),
        x: keyframe.x,
        y: keyframe.y,
      })),
    { time: clipEnd(clip), ...textPositionAt(clip, clipEnd(clip)) },
  ]
    .sort((left, right) => left.time - right.time)
    .filter((point, index, list) => index === 0 || Math.abs(point.time - list[index - 1].time) > 0.0001);
}

function mediaTransformPointsForClip(clip) {
  const duration = Math.max(clip.sourceOut || 0, clip.assetDuration || 0, clipDuration(clip));
  const sourceStart = Number(clip.sourceIn) || 0;
  const sourceEnd = Number(clip.sourceOut) || sourceStart + clipDuration(clip);
  const speed = clip.type === "video" ? clipSpeed(clip) : 1;
  const keyframes = normalizeMediaKeyframes(clip.keyframes, duration, clip.transform, clip.trackId);
  return [
    { time: Number(clip.start), transform: mediaTransformAt(clip, Number(clip.start)) },
    ...keyframes
      .filter((keyframe) => keyframe.time >= sourceStart && keyframe.time <= sourceEnd)
      .map((keyframe) => ({
        time: Number(clip.start) + (keyframe.time - sourceStart) / speed,
        transform: keyframe.transform,
      })),
    { time: clipEnd(clip), transform: mediaTransformAt(clip, clipEnd(clip)) },
  ]
    .sort((left, right) => left.time - right.time)
    .filter((point, index, list) => index === 0 || Math.abs(point.time - list[index - 1].time) > 0.0001);
}

function trackedBlurRegionForClip(canvas, clip) {
  const duration = Math.max(clip.sourceOut || 0, clip.assetDuration || 0, clipDuration(clip));
  const keyframes = normalizeBlurKeyframes(clip.keyframes, duration, clip.effect);
  const sourceStart = Number(clip.sourceIn) || 0;
  const sourceEnd = Number(clip.sourceOut) || sourceStart + clipDuration(clip);
  const points = [
    { time: Number(clip.start), effect: blurEffectAt(clip, Number(clip.start)) },
    ...keyframes
      .filter((keyframe) => keyframe.time >= sourceStart && keyframe.time <= sourceEnd)
      .map((keyframe) => ({
        time: Number(clip.start) + (keyframe.time - sourceStart),
        effect: keyframe.effect,
      })),
    { time: clipEnd(clip), effect: blurEffectAt(clip, clipEnd(clip)) },
  ]
    .sort((left, right) => left.time - right.time)
    .filter((point, index, list) => index === 0 || Math.abs(point.time - list[index - 1].time) > 0.0001);
  const baseRegions = points.map((point) =>
    blurRegionForEffect(canvas, point.effect, BLUR_TRACKING_SAFETY_PADDING_PX),
  );
  const width = makeEvenSpan(
    Math.max(...baseRegions.map((region) => region.width)),
    canvas.width,
  );
  const height = makeEvenSpan(
    Math.max(...baseRegions.map((region) => region.height)),
    canvas.height,
  );
  const strength = Math.max(...baseRegions.map((region) => region.strength));
  const positioned = points.map((point) => {
    const effect = normalizeBlurEffect(point.effect);
    const x = Math.min(
      canvas.width - width,
      Math.max(0, Math.round(canvas.width * (effect.x / 100) - width / 2)),
    );
    const y = Math.min(
      canvas.height - height,
      Math.max(0, Math.round(canvas.height * (effect.y / 100) - height / 2)),
    );
    return { time: point.time, x, y };
  });

  return {
    start: Number(clip.start),
    end: clipEnd(clip),
    x: blurExpression(positioned, "x"),
    y: blurExpression(positioned, "y"),
    width,
    height,
    strength,
  };
}

function blurRegionsForClip(canvas, clip) {
  const start = Number(clip.start);
  const end = clipEnd(clip);
  const duration = Math.max(0, end - start);
  if (duration <= 0) return [];
  const hasTracking = Array.isArray(clip.keyframes) && clip.keyframes.length > 1;
  if (hasTracking) return [trackedBlurRegionForClip(canvas, clip)];
  return [
    {
      start,
      end,
      ...blurRegionForEffect(canvas, blurEffectAt(clip, start), 0),
    },
  ];
}

async function buildExportPlan(
  project,
  temporaryPaths,
  beautyOverrides = null,
  useHwDecode = false,
) {
  const duration = projectDuration(project);
  if (duration <= 0) throw new Error("The timeline is empty");
  const portrait = project.canvas?.orientation === "portrait";
  const is1440 =
    Number(project.canvas?.resolution) === 1440 ||
    Number(project.canvas?.width) === 2560 ||
    Number(project.canvas?.height) === 2560;
  const canvas = portrait
    ? {
        orientation: "portrait",
        resolution: is1440 ? 1440 : 1080,
        width: is1440 ? 1440 : 1080,
        height: is1440 ? 2560 : 1920,
      }
    : {
        orientation: "landscape",
        resolution: is1440 ? 1440 : 1080,
        width: is1440 ? 2560 : 1920,
        height: is1440 ? 1440 : 1080,
      };
  const fps = Number(project.fps) === 60 ? 60 : 30;

  const flatClips = flattenClips(project.clips);
  const assetByPath = new Map(project.assets.map((asset) => [asset.path, asset]));
  const trackOrder = new Map(project.tracks.map((track, index) => [track.id, index]));
  const visualClips = flatClips
    .filter((clip) => ["video", "image"].includes(clip.type))
    .sort((left, right) => {
      const trackDifference =
        (trackOrder.get(left.trackId) || 0) - (trackOrder.get(right.trackId) || 0);
      return trackDifference || left.start - right.start;
    });
  const textClips = flatClips
    .filter((clip) => clip.type === "text")
    .sort((left, right) => {
      const trackDifference =
        (trackOrder.get(left.trackId) || 0) - (trackOrder.get(right.trackId) || 0);
      return trackDifference || left.start - right.start;
    });
  const blurClips = flatClips
    .filter((clip) => clip.type === "blur")
    .sort((left, right) => {
      const trackDifference =
        (trackOrder.get(left.trackId) || 0) - (trackOrder.get(right.trackId) || 0);
      return trackDifference || left.start - right.start;
    });
  const detachedAudioClips = flatClips
    .filter((clip) => clip.type === "audio")
    .sort((left, right) => left.start - right.start);

  // Detect outgoing tail padding needed when the next clip on the same track has a transition
  const outgoingTailPad = new Map();
  for (let i = 0; i < visualClips.length; i += 1) {
    const clip = visualClips[i];
    const tr = normalizeTransition(clip.transition);
    if (tr.type === "none") continue;
    const trDur = Math.min(tr.duration, clipDuration(clip) * 0.45);
    if (trDur < 0.05) continue;
    for (let j = i - 1; j >= 0; j -= 1) {
      const prev = visualClips[j];
      if (prev.trackId !== clip.trackId) continue;
      if (Math.abs(clipEnd(prev) - Number(clip.start)) <= 0.08) {
        outgoingTailPad.set(prev.id, Math.max(outgoingTailPad.get(prev.id) || 0, trDur));
      }
      break;
    }
  }
  const fontFile = textClips.length > 0 ? findSystemFont() : null;
  if (textClips.length > 0 && !fontFile) {
    throw new Error("No supported system font was found for text rendering");
  }

  // Decide whether full-chroma RGB canvas is required (for alpha masks, animated
  // perspective keyframes, fades, or images). Pure opaque static video edits stay
  // in native BT.709 YUV420p for 0-error color AND much lower CPU overhead.
  const needsRgbCanvas = visualClips.some((clip) => {
    const asset = assetByPath.get(clip.assetPath);
    if (!asset) return false;
    if (asset.type === "image") return true;
    if (clip.mask?.enabled) return true;
    if ((Number(clip.fadeIn) || 0) > 0.001 || (Number(clip.fadeOut) || 0) > 0.001) {
      return true;
    }
    const pts = mediaTransformPointsForClip(clip);
    if (pts.length > 1) {
      const t0 = pts[0].transform;
      const animated = pts.some(
        (p) =>
          Math.abs(p.transform.scale - t0.scale) >= 0.0001 ||
          Math.abs(p.transform.x - t0.x) >= 0.0001 ||
          Math.abs(p.transform.y - t0.y) >= 0.0001,
      );
      if (animated) return true;
    }
    return false;
  });

  fs.mkdirSync(temporaryPaths.supportDirectory, { recursive: true });
  const inputArgs = [];
  const canvasPixelPipeline = needsRgbCanvas
    ? "format=rgb24"
    : "format=yuv420p,setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709";
  const overlayFormat = needsRgbCanvas ? "rgb" : "yuv420";
  const filters = [
    `color=c=black:s=${canvas.width}x${canvas.height}:r=${fps}:` +
      `d=${filterNumber(duration)},${canvasPixelPipeline}[canvas0]`,
  ];
  const audioLabels = [];
  const audioCache = new Map();
  let currentVideo = "canvas0";
  let nextInputIndex = 0;

  for (let index = 0; index < visualClips.length; index += 1) {
    const clip = visualClips[index];
    const asset = assetByPath.get(clip.assetPath);
    if (!asset) throw new Error(`Missing asset for clip: ${clip.assetName}`);
    if (!fs.existsSync(asset.path)) throw new Error(`Media file is missing: ${asset.path}`);

    const beautyFile = beautyOverrides?.get(clip.id) || null;
    const videoInputIndex = nextInputIndex;
    nextInputIndex += 1;
    const srcLen = sourceDuration(clip);
    const clipLength = clipDuration(clip);
    const speed = asset.type === "video" ? clipSpeed(clip) : 1;
    if (asset.type === "image") {
      inputArgs.push(
        "-loop",
        "1",
        "-framerate",
        String(fps),
        "-t",
        filterNumber(clipLength),
        "-i",
        beautyFile || asset.path,
      );
    } else if (beautyFile) {
      inputArgs.push("-t", filterNumber(srcLen), "-i", beautyFile);
    } else {
      if (useHwDecode) {
        inputArgs.push("-hwaccel", "auto");
      }
      inputArgs.push(
        "-ss",
        filterNumber(clip.sourceIn),
        "-t",
        filterNumber(srcLen),
        "-i",
        asset.path,
      );
    }

    const mask = clip.mask?.enabled ? normalizeMask(clip.mask) : null;
    let maskInputIndex = -1;
    if (mask) {
      const maskFile = path.join(temporaryPaths.supportDirectory, `mask-${index}.pgm`);
      writeMaskPgm(maskFile, mask, 480, 270);
      maskInputIndex = nextInputIndex;
      nextInputIndex += 1;
      inputArgs.push(
        "-loop",
        "1",
        "-framerate",
        String(fps),
        "-t",
        filterNumber(clipLength),
        "-i",
        maskFile,
      );
    }

    const layer = `layer${index}`;
    const nextVideo = `composite${index + 1}`;
    const transform = normalizeTransform(clip.transform, clip.trackId);
    const transformPoints = mediaTransformPointsForClip(clip);
    // For clip-internal filters (scale), t starts from 0 at the clip start.
    // Convert timeline times to local clip times.
    const localTransformPoints = transformPoints.map(p => ({
      ...p,
      time: p.time - clip.start,
    }));
    const scalePoints = localTransformPoints.map((p) => ({
      time: p.time,
      val: p.transform.scale,
    }));
    const firstScale = scalePoints[0]?.val ?? transform.scale;
    const isStaticScale = scalePoints.every(
      (p) => Math.abs(p.val - firstScale) < 0.0001,
    );
    const xPoints = transformPoints.map((p) => ({ time: p.time, x: p.transform.x }));
    const yPoints = transformPoints.map((p) => ({ time: p.time, y: p.transform.y }));
    const isStaticX = xPoints.every(
      (p) => Math.abs(p.x - (xPoints[0]?.x ?? transform.x)) < 0.0001,
    );
    const isStaticY = yPoints.every(
      (p) => Math.abs(p.y - (yPoints[0]?.y ?? transform.y)) < 0.0001,
    );
    const isAnimatedTransform = !isStaticScale || !isStaticX || !isStaticY;

    const horizontalFactor = 1 - transform.crop.left - transform.crop.right;
    const verticalFactor = 1 - transform.crop.top - transform.crop.bottom;
    const hasCrop =
      transform.crop.left > 0.0001 ||
      transform.crop.right > 0.0001 ||
      transform.crop.top > 0.0001 ||
      transform.crop.bottom > 0.0001;
    const crop = hasCrop
      ? `crop=w='trunc(iw*${filterNumber(horizontalFactor)}/2)*2':` +
        `h='trunc(ih*${filterNumber(verticalFactor)}/2)*2':` +
        `x='trunc(iw*${filterNumber(transform.crop.left)}/2)*2':` +
        `y='trunc(ih*${filterNumber(transform.crop.top)}/2)*2'`
      : "";
    const xOffset =
      transform.crop.left === transform.crop.right
        ? "0"
        : `(${filterNumber(transform.crop.left - transform.crop.right)})*` +
          `w/${filterNumber(horizontalFactor)}/2`;
    const yOffset =
      transform.crop.top === transform.crop.bottom
        ? "0"
        : `(${filterNumber(transform.crop.top - transform.crop.bottom)})*` +
          `h/${filterNumber(verticalFactor)}/2`;
    const colorFilter = colorAdjustmentFilter(clip);
    const fIn = Math.min(clipLength / 2, Math.max(0, Number(clip.fadeIn) || 0));
    const fOut = Math.min(clipLength / 2, Math.max(0, Number(clip.fadeOut) || 0));
    const hasFade = fIn > 0.001 || fOut > 0.001;
    const hasSpeed = Math.abs(speed - 1) > 0.001;
    const tailPadSec = outgoingTailPad.get(clip.id) || 0;
    const clipEndExtended = clipEnd(clip) + tailPadSec;
    const tr = normalizeTransition(clip.transition);
    const transDur =
      tr.type !== "none" ? Math.min(tr.duration, clipLength * 0.45) : 0;
    const hasTransition = tr.type !== "none" && transDur >= 0.05;

    if (isAnimatedTransform) {
      // True floating-point sub-pixel pan/zoom via perspective (eval=frame, cubic).
      // Eliminates integer-pixel snapping & jitter while running at native 1x resolution.
      const padW = canvas.width + 2;
      const padH = canvas.height + 2;
      const frameTimeVar = `((in-1)/${fps})`;
      const scaleExpr = isStaticScale
        ? filterNumber(firstScale)
        : rawValueExpression(scalePoints, "val", frameTimeVar);
      const localXPoints = localTransformPoints.map((p) => ({
        time: p.time,
        x: p.transform.x,
      }));
      const localYPoints = localTransformPoints.map((p) => ({
        time: p.time,
        y: p.transform.y,
      }));
      const localXExpr = isStaticX
        ? filterNumber((localXPoints[0]?.x ?? transform.x) / 100)
        : textPositionExpression(localXPoints, "x", frameTimeVar);
      const localYExpr = isStaticY
        ? filterNumber((localYPoints[0]?.y ?? transform.y) / 100)
        : textPositionExpression(localYPoints, "y", frameTimeVar);

      const scaleFlags = "in_color_matrix=auto:flags=lanczos+accurate_rnd+full_chroma_int";
      const baseScale =
        transform.fitMode === "fill"
          ? `scale=w=${canvas.width}:h=${canvas.height}:` +
            `force_original_aspect_ratio=increase:${scaleFlags},` +
            `crop=w=${canvas.width}:h=${canvas.height}:x='round((iw-${canvas.width})/2)':` +
            `y='round((ih-${canvas.height})/2)'`
          : `scale=w=${canvas.width}:h=${canvas.height}:` +
            `force_original_aspect_ratio=decrease:${scaleFlags}`;

      // Pad into (W+2)x(H+2) with >=1px transparent margin on all 4 sides so
      // perspective edge-clamping samples pure transparency (0x00000000).
      const padToFrame = hasCrop
        ? `pad=w=${padW}:h=${padH}:` +
          `x='max(1\\,min(ow-iw-1\\,round((ow-iw/${filterNumber(horizontalFactor)})/2+iw*${filterNumber(transform.crop.left)}/${filterNumber(horizontalFactor)})))':` +
          `y='max(1\\,min(oh-ih-1\\,round((oh-ih/${filterNumber(verticalFactor)})/2+ih*${filterNumber(transform.crop.top)}/${filterNumber(verticalFactor)})))':` +
          "color=0x00000000"
        : `pad=w=${padW}:h=${padH}:x='round((ow-iw)/2)':y='round((oh-ih)/2)':color=0x00000000`;

      const cxExpr = `1+${canvas.width}*(${localXExpr})`;
      const cyExpr = `1+${canvas.height}*(${localYExpr})`;
      const halfWExpr = `(W/2)*(${scaleExpr})`;
      const halfHExpr = `(H/2)*(${scaleExpr})`;
      const xLeft = `${cxExpr}-${halfWExpr}`;
      const xRight = `${cxExpr}+${halfWExpr}`;
      const yTop = `${cyExpr}-${halfHExpr}`;
      const yBottom = `${cyExpr}+${halfHExpr}`;
      const perspectiveFilter =
        `perspective=` +
        `x0='${xLeft}':y0='${yTop}':` +
        `x1='${xRight}':y1='${yTop}':` +
        `x2='${xLeft}':y2='${yBottom}':` +
        `x3='${xRight}':y3='${yBottom}':` +
        "sense=destination:eval=frame:interpolation=cubic";

      const srcFilters = [
        `trim=duration=${filterNumber(asset.type === "image" ? clipLength : srcLen)}`,
        hasSpeed
          ? `setpts=(PTS-STARTPTS)/${filterNumber(speed)}`
          : "setpts=PTS-STARTPTS",
        `fps=${fps}`,
        baseScale,
      ];
      if (crop) srcFilters.push(crop);
      if (colorFilter) srcFilters.push(colorFilter);
      srcFilters.push("format=rgba", "setsar=1");

      let workingLabel = `preAnim${index}`;
      filters.push(`[${videoInputIndex}:v:0]${srcFilters.join(",")}[${workingLabel}]`);
      if (mask) {
        const maskRef = `maskRef${index}`;
        const maskScaled = `maskScaled${index}`;
        const maskedLabel = `maskedAnim${index}`;
        const featherFilter =
          mask.feather > 0
            ? `,boxblur=luma_radius=${mask.feather}:luma_power=1`
            : "";
        filters.push(
          `[${maskInputIndex}:v:0][${workingLabel}]scale2ref=flags=bilinear[${maskScaled}Raw][${maskRef}]`,
        );
        filters.push(
          `[${maskScaled}Raw]format=gray${featherFilter}[${maskScaled}]`,
        );
        filters.push(
          `[${maskRef}][${maskScaled}]alphamerge[${maskedLabel}]`,
        );
        workingLabel = maskedLabel;
      }

      const animPostFilters = [
        padToFrame,
        perspectiveFilter,
        `crop=${canvas.width}:${canvas.height}:1:1`,
      ];
      if (fIn > 0.001) {
        animPostFilters.push(`fade=t=in:st=0:d=${filterNumber(fIn)}:alpha=1`);
      }
      if (fOut > 0.001) {
        animPostFilters.push(
          `fade=t=out:st=${filterNumber(Math.max(0, clipLength - fOut))}:d=${filterNumber(fOut)}:alpha=1`,
        );
      }
      if (tailPadSec > 0.001) {
        animPostFilters.push(
          `tpad=stop_mode=clone:stop_duration=${filterNumber(tailPadSec)}`,
        );
      }
      if (Number(clip.start) > 0.0001) {
        animPostFilters.push(`setpts=PTS+${filterNumber(clip.start)}/TB`);
      }
      filters.push(`[${workingLabel}]${animPostFilters.join(",")}[${layer}]`);
      if (hasTransition) {
        const trBase = `trBase${index}`;
        const trPrev = `trPrev${index}`;
        const trLayerA = `trLayerA${index}`;
        const trLayerB = `trLayerB${index}`;
        const trPrevClip = `trPrevClip${index}`;
        const trNewCanvas = `trNewCanvas${index}`;
        const trNewClip = `trNewClip${index}`;
        const trXfade = `trXfade${index}`;
        const trMid = `trMid${index}`;
        const trStart = Number(clip.start);
        const trEnd = trStart + transDur;
        filters.push(`[${currentVideo}]split=2[${trBase}][${trPrev}]`);
        filters.push(`[${layer}]split=2[${trLayerA}][${trLayerB}]`);
        filters.push(
          `[${trPrev}]trim=start=${filterNumber(trStart)}:duration=${filterNumber(transDur)},setpts=PTS-STARTPTS,fps=${fps},${canvasPixelPipeline}[${trPrevClip}]`,
        );
        filters.push(
          `color=c=black:s=${canvas.width}x${canvas.height}:r=${fps}:d=${filterNumber(transDur)},${canvasPixelPipeline}[${trNewCanvas}]`,
        );
        filters.push(
          `[${trLayerA}]trim=start=${filterNumber(trStart)}:duration=${filterNumber(transDur)},setpts=PTS-STARTPTS,fps=${fps}[${trLayerA}Win]`,
        );
        filters.push(
          `[${trNewCanvas}][${trLayerA}Win]overlay=x=0:y=0:format=${overlayFormat}:shortest=1,${canvasPixelPipeline}[${trNewClip}]`,
        );
        filters.push(
          `[${trPrevClip}][${trNewClip}]xfade=transition=${tr.type}:duration=${filterNumber(transDur)}:offset=0,setpts=PTS+${filterNumber(trStart)}/TB[${trXfade}]`,
        );
        filters.push(
          `[${trBase}][${trXfade}]overlay=x=0:y=0:format=${overlayFormat}:eof_action=pass:shortest=0:enable='between(t,${filterNumber(trStart)},${filterNumber(trEnd)})'[${trMid}]`,
        );
        filters.push(
          `[${trMid}][${trLayerB}]overlay=x=0:y=0:format=${overlayFormat}:eof_action=pass:shortest=0:enable='between(t,${filterNumber(trEnd)},${filterNumber(clipEndExtended)})'[${nextVideo}]`,
        );
      } else {
        filters.push(
          `[${currentVideo}][${layer}]overlay=x=0:y=0:format=rgb:` +
            `eof_action=pass:shortest=0:enable='between(t,${filterNumber(clip.start)},` +
            `${filterNumber(clipEndExtended)})'[${nextVideo}]`,
        );
      }
    } else {
      const targetWidth = Math.max(2, Math.trunc((canvas.width * firstScale) / 2) * 2);
      const targetHeight = Math.max(2, Math.trunc((canvas.height * firstScale) / 2) * 2);
      const scaleFlags = needsRgbCanvas
        ? "in_color_matrix=auto:flags=lanczos+accurate_rnd+full_chroma_int"
        : "in_color_matrix=auto:out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd";
      const scaleAndFrame =
        transform.fitMode === "fill"
          ? `scale=w=${targetWidth}:h=${targetHeight}:` +
            `force_original_aspect_ratio=increase:force_divisible_by=2:${scaleFlags},` +
            `crop=w=${targetWidth}:h=${targetHeight}:x='(iw-${targetWidth})/2':` +
            `y='(ih-${targetHeight})/2'`
          : `scale=w=${targetWidth}:h=${targetHeight}:` +
            `force_original_aspect_ratio=decrease:force_divisible_by=2:${scaleFlags}`;
      const xExpression = textPositionExpression(xPoints, "x");
      const yExpression = textPositionExpression(yPoints, "y");
      const needsLocalTime = hasSpeed || hasFade || Boolean(mask) || tailPadSec > 0.001;

      const layerFilters = [
        `trim=duration=${filterNumber(asset.type === "image" ? clipLength : srcLen)}`,
      ];
      if (needsLocalTime) {
        layerFilters.push(
          hasSpeed
            ? `setpts=(PTS-STARTPTS)/${filterNumber(speed)}`
            : "setpts=PTS-STARTPTS",
        );
      } else {
        layerFilters.push(`setpts=PTS-STARTPTS+${filterNumber(clip.start)}/TB`);
      }
      layerFilters.push(`fps=${fps}`, scaleAndFrame);
      if (crop) layerFilters.push(crop);
      if (colorFilter) layerFilters.push(colorFilter);
      layerFilters.push("setsar=1");
      if (asset.type === "image" || hasFade || mask) layerFilters.push("format=rgba");
      else if (needsRgbCanvas) layerFilters.push("format=rgb24");
      else {
        layerFilters.push(
          "format=yuv420p",
          "setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709",
        );
      }

      if (mask) {
        const preMask = `preMask${index}`;
        const maskRef = `maskRef${index}`;
        const maskScaled = `maskScaled${index}`;
        const maskedLabel = `maskedStatic${index}`;
        const featherFilter =
          mask.feather > 0
            ? `,boxblur=luma_radius=${mask.feather}:luma_power=1`
            : "";
        filters.push(`[${videoInputIndex}:v:0]${layerFilters.join(",")}[${preMask}]`);
        filters.push(
          `[${maskInputIndex}:v:0][${preMask}]scale2ref=flags=bilinear[${maskScaled}Raw][${maskRef}]`,
        );
        filters.push(
          `[${maskScaled}Raw]format=gray${featherFilter}[${maskScaled}]`,
        );
        filters.push(`[${maskRef}][${maskScaled}]alphamerge[${maskedLabel}]`);
        const postMask = [];
        if (fIn > 0.001) {
          postMask.push(`fade=t=in:st=0:d=${filterNumber(fIn)}:alpha=1`);
        }
        if (fOut > 0.001) {
          postMask.push(
            `fade=t=out:st=${filterNumber(Math.max(0, clipLength - fOut))}:d=${filterNumber(fOut)}:alpha=1`,
          );
        }
        if (tailPadSec > 0.001) {
          postMask.push(
            `tpad=stop_mode=clone:stop_duration=${filterNumber(tailPadSec)}`,
          );
        }
        if (Number(clip.start) > 0.0001) {
          postMask.push(`setpts=PTS+${filterNumber(clip.start)}/TB`);
        }
        if (postMask.length > 0) {
          filters.push(`[${maskedLabel}]${postMask.join(",")}[${layer}]`);
        } else {
          filters.push(`[${maskedLabel}]null[${layer}]`);
        }
      } else {
        if (fIn > 0.001) {
          layerFilters.push(`fade=t=in:st=0:d=${filterNumber(fIn)}:alpha=1`);
        }
        if (fOut > 0.001) {
          layerFilters.push(
            `fade=t=out:st=${filterNumber(Math.max(0, clipLength - fOut))}:d=${filterNumber(fOut)}:alpha=1`,
          );
        }
        if (tailPadSec > 0.001) {
          layerFilters.push(
            `tpad=stop_mode=clone:stop_duration=${filterNumber(tailPadSec)}`,
          );
        }
        if (needsLocalTime && Number(clip.start) > 0.0001) {
          layerFilters.push(`setpts=PTS+${filterNumber(clip.start)}/TB`);
        }
        filters.push(`[${videoInputIndex}:v:0]${layerFilters.join(",")}[${layer}]`);
      }
      if (hasTransition) {
        const trBase = `trBase${index}`;
        const trPrev = `trPrev${index}`;
        const trLayerA = `trLayerA${index}`;
        const trLayerB = `trLayerB${index}`;
        const trPrevClip = `trPrevClip${index}`;
        const trNewCanvas = `trNewCanvas${index}`;
        const trNewClip = `trNewClip${index}`;
        const trXfade = `trXfade${index}`;
        const trMid = `trMid${index}`;
        const trStart = Number(clip.start);
        const trEnd = trStart + transDur;
        filters.push(`[${currentVideo}]split=2[${trBase}][${trPrev}]`);
        filters.push(`[${layer}]split=2[${trLayerA}][${trLayerB}]`);
        filters.push(
          `[${trPrev}]trim=start=${filterNumber(trStart)}:duration=${filterNumber(transDur)},setpts=PTS-STARTPTS,fps=${fps},${canvasPixelPipeline}[${trPrevClip}]`,
        );
        filters.push(
          `color=c=black:s=${canvas.width}x${canvas.height}:r=${fps}:d=${filterNumber(transDur)},${canvasPixelPipeline}[${trNewCanvas}]`,
        );
        filters.push(
          `[${trLayerA}]trim=start=${filterNumber(trStart)}:duration=${filterNumber(transDur)},setpts=PTS-STARTPTS,fps=${fps}[${trLayerA}Win]`,
        );
        filters.push(
          `[${trNewCanvas}][${trLayerA}Win]overlay=x='round(W*(${xExpression})-w/2+${xOffset})':y='round(H*(${yExpression})-h/2+${yOffset})':format=${overlayFormat}:shortest=1,${canvasPixelPipeline}[${trNewClip}]`,
        );
        filters.push(
          `[${trPrevClip}][${trNewClip}]xfade=transition=${tr.type}:duration=${filterNumber(transDur)}:offset=0,setpts=PTS+${filterNumber(trStart)}/TB[${trXfade}]`,
        );
        filters.push(
          `[${trBase}][${trXfade}]overlay=x=0:y=0:format=${overlayFormat}:eof_action=pass:shortest=0:enable='between(t,${filterNumber(trStart)},${filterNumber(trEnd)})'[${trMid}]`,
        );
        filters.push(
          `[${trMid}][${trLayerB}]overlay=` +
            `x='round(W*(${xExpression})-w/2+${xOffset})':` +
            `y='round(H*(${yExpression})-h/2+${yOffset})':format=${overlayFormat}:` +
            `eof_action=pass:shortest=0:enable='between(t,${filterNumber(trEnd)},` +
            `${filterNumber(clipEndExtended)})'[${nextVideo}]`,
        );
      } else {
        filters.push(
          `[${currentVideo}][${layer}]overlay=` +
            `x='round(W*(${xExpression})-w/2+${xOffset})':` +
            `y='round(H*(${yExpression})-h/2+${yOffset})':format=${overlayFormat}:` +
            `eof_action=pass:shortest=0:enable='between(t,${filterNumber(clip.start)},` +
            `${filterNumber(clipEndExtended)})'[${nextVideo}]`,
        );
      }
    }
    currentVideo = nextVideo;

    if (
      asset.type === "video" &&
      !clip.audioDetached &&
      (await hasAudioStream(asset.path, audioCache))
    ) {
      let audioInputIndex = videoInputIndex;
      if (beautyFile) {
        audioInputIndex = nextInputIndex;
        nextInputIndex += 1;
        inputArgs.push(
          "-ss",
          filterNumber(clip.sourceIn),
          "-t",
          filterNumber(srcLen),
          "-i",
          asset.path,
        );
      }
      const audioClipForFilter =
        hasTransition && !(Number(clip.fadeIn) > 0.001)
          ? { ...clip, fadeIn: transDur * 0.5 }
          : tailPadSec > 0.001 && !(Number(clip.fadeOut) > 0.001)
            ? { ...clip, fadeOut: tailPadSec * 0.5 }
            : clip;
      const audioLabel = `audio${index}`;
      filters.push(buildAudioFilterChain(audioInputIndex, audioClipForFilter, audioLabel));
      audioLabels.push(audioLabel);
    }
  }

  for (let index = 0; index < detachedAudioClips.length; index += 1) {
    const clip = detachedAudioClips[index];
    const asset = assetByPath.get(clip.assetPath);
    if (!asset) throw new Error(`Missing asset for audio clip: ${clip.assetName}`);
    if (!fs.existsSync(asset.path)) throw new Error(`Media file is missing: ${asset.path}`);
    if (!(await hasAudioStream(asset.path, audioCache))) {
      throw new Error(`Audio stream is missing: ${clip.assetName}`);
    }

    const srcLen = sourceDuration(clip);
    const inputIndex = nextInputIndex;
    nextInputIndex += 1;
    inputArgs.push(
      "-ss",
      filterNumber(clip.sourceIn),
      "-t",
      filterNumber(srcLen),
      "-i",
      asset.path,
    );
    const audioLabel = `detachedAudio${index}`;
    filters.push(buildAudioFilterChain(inputIndex, clip, audioLabel));
    audioLabels.push(audioLabel);
  }

  for (let index = 0; index < blurClips.length; index += 1) {
    const clip = blurClips[index];
    const regions = blurRegionsForClip(canvas, clip);
    for (let regionIndex = 0; regionIndex < regions.length; regionIndex += 1) {
      const region = regions[regionIndex];
      const label = `${index}_${regionIndex}`;
      const baseLabel = `blurBase${label}`;
      const sourceLabel = `blurSource${label}`;
      const blurredLabel = `blurredRegion${label}`;
      const nextVideo = `blurComposite${label}`;
      const activeWindow = `between(t,${filterNumber(region.start)},${filterNumber(region.end)})`;
      filters.push(`[${currentVideo}]split=2[${baseLabel}][${sourceLabel}]`);
      filters.push(
        `[${sourceLabel}]crop=w=${region.width}:h=${region.height}:` +
          `x='${region.x}':y='${region.y}',` +
          `boxblur=luma_radius=${region.strength}:luma_power=1:` +
          `chroma_radius=${region.strength}:chroma_power=1:enable='${activeWindow}'[${blurredLabel}]`,
      );
      filters.push(
        `[${baseLabel}][${blurredLabel}]overlay=x='${region.x}':y='${region.y}':format=${overlayFormat}:` +
          `eof_action=pass:shortest=0:enable='${activeWindow}'[${nextVideo}]`,
      );
      currentVideo = nextVideo;
    }
  }

  for (let index = 0; index < textClips.length; index += 1) {
    const clip = textClips[index];
    const textFile = path.join(temporaryPaths.supportDirectory, `text-${index}.txt`);
    fs.writeFileSync(textFile, clip.text, "utf8");
    const nextVideo = `textComposite${index + 1}`;
    const points = textPositionPointsForClip(clip);
    const x = textPositionExpression(points, "x");
    const y = textPositionExpression(points, "y");
    const color = /^#[0-9a-f]{6}$/i.test(clip.color)
      ? `0x${clip.color.slice(1)}`
      : "0xFFFFFF";
    const typo = normalizeTextTypography(clip);
    const clipFont =
      resolveFontFile(typo.fontFamily, typo.fontWeight, typo.fontStyle, fontFile) ||
      fontFile;
    const boxPart = clip.bgBox ? ":box=1:boxcolor=0x000000@0.6:boxborderw=10" : "";
    const borderPart =
      typo.outlineWidth > 0
        ? `:borderw=${typo.outlineWidth}:bordercolor=0x${typo.outlineColor.slice(1)}`
        : "";
    const shadowPart = typo.shadow
      ? ":shadowx=2:shadowy=2:shadowcolor=0x000000@0.75"
      : "";
    const alignPart = typo.align !== "center" ? `:text_align=${typo.align}` : ":text_align=center";
    const spacingPart = `:line_spacing=${typo.lineSpacing}`;
    const alphaExpr = textFadeAlphaExpression(clip);
    const alphaPart = alphaExpr ? `:alpha='${alphaExpr}'` : "";
    filters.push(
      `[${currentVideo}]drawtext=fontfile='${escapeFilterPath(clipFont)}':` +
        `textfile='${escapeFilterPath(textFile)}':reload=0:expansion=none:` +
        `fontsize=${Math.round(Number(clip.fontSize) || 48)}:fontcolor=${color}` +
        `${boxPart}${borderPart}${shadowPart}${alignPart}${spacingPart}${alphaPart}:` +
        `x=(w-text_w)*(${x}):y=(h-text_h)*(${y}):` +
        `enable='between(t,${filterNumber(clip.start)},${filterNumber(clipEnd(clip))})'` +
        `[${nextVideo}]`,
    );
    currentVideo = nextVideo;
  }

  if (needsRgbCanvas) {
    filters.push(
      `[${currentVideo}]trim=duration=${filterNumber(duration)},fps=${fps},` +
        "scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int," +
        "format=yuv420p,setparams=range=limited:color_primaries=bt709:color_trc=bt709:" +
        "colorspace=bt709[vout]",
    );
  } else {
    filters.push(
      `[${currentVideo}]trim=duration=${filterNumber(duration)},fps=${fps},` +
        "format=yuv420p,setparams=range=limited:color_primaries=bt709:color_trc=bt709:" +
        "colorspace=bt709[vout]",
    );
  }

  if (audioLabels.length > 0) {
    filters.push(
      `${audioLabels.map((label) => `[${label}]`).join("")}` +
        `amix=inputs=${audioLabels.length}:duration=longest:dropout_transition=0:` +
        `normalize=0,alimiter=limit=0.95,apad,atrim=duration=${filterNumber(duration)}[aout]`,
    );
  } else {
    filters.push(
      `anullsrc=channel_layout=stereo:sample_rate=48000,` +
        `atrim=duration=${filterNumber(duration)}[aout]`,
    );
  }

  return {
    canvas,
    duration,
    fps,
    filterGraph: filters.join(";"),
    inputArgs,
  };
}

function createExportCanceledError() {
  const error = new Error("Export canceled by user");
  error.canceled = true;
  return error;
}

function runFfmpeg(args, duration, onProgress, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(createExportCanceledError());
      return;
    }

    const child = spawn(bundledMediaTool("ffmpeg"), args, {
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let progressBuffer = "";
    let errorOutput = "";
    let canceled = false;

    const onAbort = () => {
      canceled = true;
      try {
        child.kill();
      } catch {
        // Ignore if child already exited.
      }
    };
    signal?.addEventListener("abort", onAbort, { once: true });

    const cleanup = () => {
      signal?.removeEventListener("abort", onAbort);
    };

    child.stdout.on("data", (chunk) => {
      if (canceled) return;
      progressBuffer += chunk.toString("utf8");
      const lines = progressBuffer.split(/\r?\n/);
      progressBuffer = lines.pop() || "";
      for (const line of lines) {
        const [key, rawValue] = line.split("=", 2);
        if (key === "out_time_us") {
          const seconds = Number(rawValue) / 1_000_000;
          onProgress?.(Math.min(0.99, Math.max(0, seconds / duration)));
        } else if (key === "progress" && rawValue === "end") {
          onProgress?.(1);
        }
      }
    });

    child.stderr.on("data", (chunk) => {
      if (errorOutput.length < 2 * 1024 * 1024) errorOutput += chunk.toString("utf8");
    });
    child.on("error", (error) => {
      cleanup();
      reject(canceled ? createExportCanceledError() : error);
    });
    child.on("close", (code) => {
      cleanup();
      if (canceled) reject(createExportCanceledError());
      else if (code === 0) resolve();
      else reject(new Error(`FFmpeg export failed${errorOutput.trim() ? `: ${errorOutput.trim()}` : ""}`));
    });
  });
}

async function exportProject(project, outputPath, options = {}) {
  const output = path.resolve(outputPath);
  if (path.extname(output).toLowerCase() !== ".mp4") {
    throw new Error("Export output must use the .mp4 extension");
  }
  if (fs.existsSync(output) && !options.force) {
    throw new Error(`Output already exists: ${output}`);
  }

  fs.mkdirSync(path.dirname(output), { recursive: true });
  try {
    const statFs = fs.statfsSync(path.dirname(output));
    const freeBytes = Number(statFs.bavail) * Number(statFs.bsize);
    const minNeededBytes = Math.max(10 * 1024 * 1024, Math.round(projectDuration(project) * 200 * 1024));
    if (Number.isFinite(freeBytes) && freeBytes > 0 && freeBytes < minNeededBytes) {
      const freeMb = Math.floor(freeBytes / (1024 * 1024));
      throw new Error(
        `Insufficient free disk space in output folder (${freeMb} MB available). Free up space before exporting.`,
      );
    }
  } catch (error) {
    if (/Insufficient free disk space/.test(error.message)) throw error;
  }
  const temporaryPaths = makeTemporaryPaths(output);
  const useGpu = options.renderMode === "gpu";
  const gpuEncoder = useGpu ? detectGpuEncoder() : null;
  if (useGpu && !gpuEncoder) {
    throw new Error("No supported hardware GPU encoder (NVIDIA, AMD, or Intel) was detected on this PC.");
  }
  const plan = await buildExportPlan(
    project,
    temporaryPaths,
    options.beautyOverrides || null,
    Boolean(gpuEncoder),
  );
  const quality = exportQualityPreset(options.quality);
  const h264Level =
    plan.canvas.resolution === 1440
      ? plan.fps === 60
        ? "5.1"
        : "5.0"
      : plan.fps === 60
        ? "4.2"
        : "4.1";

  const filterScriptPath = path.join(temporaryPaths.supportDirectory, "filter_complex.txt");
  fs.writeFileSync(filterScriptPath, plan.filterGraph, "utf8");

  const args = [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    ...plan.inputArgs,
    "-filter_complex_script",
    filterScriptPath,
    "-map",
    "[vout]",
    "-map",
    "[aout]",
    "-map_metadata",
    "-1",
    "-map_metadata:s",
    "-1",
    "-map_chapters",
    "-1",
    "-sn",
    "-dn",
    ...buildVideoEncoderArgs(quality, h264Level, gpuEncoder),
    "-color_range",
    "tv",
    "-colorspace",
    "bt709",
    "-color_trc",
    "bt709",
    "-color_primaries",
    "bt709",
    "-c:a",
    "aac",
    "-b:a",
    quality.audioBitrate,
    "-ar",
    "48000",
    "-ac",
    "2",
    "-flags:a",
    "+bitexact",
    "-metadata",
    "encoder=",
    "-metadata",
    "creation_time=",
    "-metadata:s:v:0",
    "language=und",
    "-metadata:s:v:0",
    "handler_name=VideoHandler",
    "-metadata:s:v:0",
    "vendor_id=[0][0][0][0]",
    "-metadata:s:v:0",
    "encoder=",
    "-metadata:s:a:0",
    "language=und",
    "-metadata:s:a:0",
    "handler_name=SoundHandler",
    "-metadata:s:a:0",
    "vendor_id=[0][0][0][0]",
    "-metadata:s:a:0",
    "encoder=",
    "-brand",
    "isom",
    "-fflags",
    "+bitexact",
    "-t",
    filterNumber(plan.duration),
    "-progress",
    "pipe:1",
    "-nostats",
    temporaryPaths.output,
  ];

  try {
    await runFfmpeg(args, plan.duration, options.onProgress, options.signal);
    if (options.signal?.aborted) throw createExportCanceledError();
    removeMoovMetadataBoxes(temporaryPaths.output);
    if (options.signal?.aborted) throw createExportCanceledError();
    const verification = await verifyFile(temporaryPaths.output, {
      width: plan.canvas.width,
      height: plan.canvas.height,
      fps: plan.fps,
      allowNoCtts: Boolean(gpuEncoder),
    });
    if (options.signal?.aborted) throw createExportCanceledError();
    if (!verification.ok) {
      throw new Error(`Export failed privacy verification:\n- ${verification.issues.join("\n- ")}`);
    }
    if (fs.existsSync(output)) fs.rmSync(output, { force: true });
    fs.renameSync(temporaryPaths.output, output);
    return {
      output,
      duration: plan.duration,
      quality: quality.id,
      renderMode: gpuEncoder ? "gpu" : "cpu",
      encoderLabel: gpuEncoder ? gpuEncoder.label : "CPU (libx264)",
      verification: { ...verification, file: output },
    };
  } finally {
    if (fs.existsSync(temporaryPaths.output)) {
      fs.rmSync(temporaryPaths.output, { force: true });
    }
    const supportRoot = path.resolve(temporaryPaths.supportDirectory);
    const outputRoot = path.resolve(path.dirname(output));
    if (supportRoot.startsWith(`${outputRoot}${path.sep}`) && fs.existsSync(supportRoot)) {
      fs.rmSync(supportRoot, { recursive: true, force: true });
    }
  }
}

module.exports = {
  buildExportPlan,
  detectGpuEncoder,
  escapeFilterPath,
  exportProject,
  exportQualityPreset,
  findSystemFont,
  projectDuration,
};
