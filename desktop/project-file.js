"use strict";

const {
  normalizeAudioEq,
  normalizeBlurEffect,
  normalizeBlurKeyframes,
  normalizeColorAdjustment,
  normalizeFaceBeauty,
  normalizeMask,
  normalizeTextKeyframes,
  normalizeTextTypography,
  normalizeTransform,
  normalizeTransition,
  normalizeMediaKeyframes,
} = require("./renderer/timeline-model");

const PROJECT_FORMAT = "anon-editor-project";
const PROJECT_VERSION = 1;
const MAX_PROJECT_BYTES = 10 * 1024 * 1024;

function finite(value, fallback = 0) {
  return Number.isFinite(Number(value)) ? Number(value) : fallback;
}

function cleanString(value, maximum = 4096) {
  return String(value || "").slice(0, maximum);
}

function normalizeProject(input) {
  if (!input || typeof input !== "object") throw new Error("Project must be an object");
  if (input.format !== PROJECT_FORMAT || input.version !== PROJECT_VERSION) {
    throw new Error("Unsupported Anon Editor project format");
  }

  if (!Array.isArray(input.assets) || input.assets.length > 10000) {
    throw new Error("Project assets are invalid");
  }
  if (!Array.isArray(input.tracks) || input.tracks.length < 1 || input.tracks.length > 100) {
    throw new Error("Project tracks are invalid");
  }
  if (!Array.isArray(input.clips) || input.clips.length > 100000) {
    throw new Error("Project clips are invalid");
  }

  const assets = input.assets.map((asset) => {
    const type = asset?.type;
    if (!["video", "image", "audio"].includes(type)) {
      throw new Error("Unsupported asset type");
    }
    const assetPath = cleanString(asset.path);
    if (!assetPath) throw new Error("Asset path cannot be empty");
    return {
      path: assetPath,
      name: cleanString(asset.name, 512),
      type,
      duration: asset.duration == null ? null : Math.max(0, finite(asset.duration)),
      width: asset.width == null ? null : Math.max(1, Math.round(finite(asset.width, 1))),
      height: asset.height == null ? null : Math.max(1, Math.round(finite(asset.height, 1))),
      fps: asset.fps == null ? null : Math.min(240, Math.max(1, finite(asset.fps, 30))),
      hasAudio: Boolean(asset.hasAudio),
    };
  });

  const trackIds = new Set();
  const tracks = input.tracks.map((track, index) => {
    const id = cleanString(track?.id, 64);
    if (!id || trackIds.has(id)) throw new Error("Track ids must be unique");
    trackIds.add(id);
    return {
      id,
      name: cleanString(track.name, 64) || `V${index + 1}`,
      kind: track.kind === "audio" || id.toLowerCase().startsWith("a") ? "audio" : "video",
    };
  });

  const assetPaths = new Set(assets.map((asset) => asset.path));

  function normalizeClipList(rawClips, validTrackIds, depth = 0) {
    if (!Array.isArray(rawClips) || depth > 8) return [];
    const clipIds = new Set();
    return rawClips.map((clip) => {
      const id = cleanString(clip?.id, 128);
      const type = clip?.type;
      const trackId = cleanString(clip?.trackId, 64);
      if (!id || clipIds.has(id)) throw new Error("Clip ids must be unique");
      if (!["video", "image", "text", "audio", "blur", "compound"].includes(type)) {
        throw new Error("Unsupported clip type");
      }
      if (!validTrackIds.has(trackId)) throw new Error("Clip references an unknown track");
      if (!["text", "blur", "compound"].includes(type) && !assetPaths.has(clip.assetPath)) {
        throw new Error("Clip references an unknown asset");
      }
      clipIds.add(id);

      const normalized = {
        id,
        assetPath: ["text", "blur", "compound"].includes(type) ? null : cleanString(clip.assetPath),
        assetName: cleanString(clip.assetName, 512),
        type,
        trackId,
        start: Math.max(0, finite(clip.start)),
        sourceIn: Math.max(0, finite(clip.sourceIn)),
        sourceOut: Math.max(0, finite(clip.sourceOut)),
        assetDuration: Math.max(0, finite(clip.assetDuration)),
      };
      if (normalized.sourceOut <= normalized.sourceIn) {
        throw new Error("Clip source range is invalid");
      }

      if (type === "compound") {
        const innerTracks = Array.isArray(clip.tracks) && clip.tracks.length > 0
          ? clip.tracks.map((t, i) => ({
              id: cleanString(t?.id, 64) || `v${i + 1}`,
              name: cleanString(t?.name, 64) || `V${i + 1}`,
              kind: t?.kind === "audio" || String(t?.id || "").toLowerCase().startsWith("a") ? "audio" : "video",
            }))
          : [{ id: trackId, name: trackId.toUpperCase(), kind: "video" }];
        const innerTrackIds = new Set(innerTracks.map((t) => t.id));
        normalized.assetName = normalized.assetName || "Compound clip";
        normalized.tracks = innerTracks;
        normalized.clips = normalizeClipList(clip.clips || [], innerTrackIds, depth + 1);
        normalized.volume = Math.min(2, Math.max(0, finite(clip.volume, 1)));
        normalized.muted = Boolean(clip.muted);
        normalized.fadeIn = Math.min(3, Math.max(0, finite(clip.fadeIn, 0)));
        normalized.fadeOut = Math.min(3, Math.max(0, finite(clip.fadeOut, 0)));
      } else if (type === "text") {
        normalized.text = cleanString(clip.text, 240);
        if (!normalized.text.trim()) throw new Error("Text clip cannot be empty");
        normalized.fontSize = Math.min(160, Math.max(12, finite(clip.fontSize, 48)));
        normalized.color = /^#[0-9a-f]{6}$/i.test(clip.color) ? clip.color : "#ffffff";
        normalized.x = Math.min(100, Math.max(0, finite(clip.x, 50)));
        normalized.y = Math.min(100, Math.max(0, finite(clip.y, 50)));
        normalized.bgBox = Boolean(clip.bgBox);
        Object.assign(normalized, normalizeTextTypography(clip));
        normalized.fadeIn = Math.min(3, Math.max(0, finite(clip.fadeIn, 0)));
        normalized.fadeOut = Math.min(3, Math.max(0, finite(clip.fadeOut, 0)));
        normalized.keyframes = normalizeTextKeyframes(
          clip.keyframes,
          normalized.assetDuration,
          { x: normalized.x, y: normalized.y },
        );
      } else if (type === "audio") {
        normalized.volume = Math.min(2, Math.max(0, finite(clip.volume, 1)));
        normalized.muted = Boolean(clip.muted);
        normalized.speed = Math.min(4, Math.max(0.1, finite(clip.speed, 1)));
        normalized.pitch = Math.round(Math.min(12, Math.max(-12, finite(clip.pitch, 0))));
        if (clip.audioEq) normalized.audioEq = normalizeAudioEq(clip.audioEq);
        normalized.fadeIn = Math.min(3, Math.max(0, finite(clip.fadeIn, 0)));
        normalized.fadeOut = Math.min(3, Math.max(0, finite(clip.fadeOut, 0)));
      } else if (type === "blur") {
        normalized.assetName = cleanString(clip.assetName, 512) || "Blur / Sensor";
        normalized.effect = normalizeBlurEffect(clip.effect);
        normalized.keyframes = normalizeBlurKeyframes(
          clip.keyframes,
          normalized.assetDuration,
          normalized.effect,
        );
      } else {
        normalized.transform = normalizeTransform(clip.transform, trackId);
        normalized.keyframes = normalizeMediaKeyframes(
          clip.keyframes,
          normalized.assetDuration,
          normalized.transform,
          trackId,
        );
        normalized.colorAdjustment = normalizeColorAdjustment(clip.colorAdjustment);
        if (clip.mask?.enabled) normalized.mask = normalizeMask(clip.mask);
        if (clip.faceBeauty?.enabled) normalized.faceBeauty = normalizeFaceBeauty(clip.faceBeauty);
        if (clip.transition && clip.transition.type && clip.transition.type !== "none") {
          normalized.transition = normalizeTransition(clip.transition);
        }
        normalized.volume = Math.min(2, Math.max(0, finite(clip.volume, 1)));
        normalized.muted = Boolean(clip.muted);
        normalized.audioDetached = Boolean(clip.audioDetached);
        normalized.speed = type === "video" ? Math.min(4, Math.max(0.1, finite(clip.speed, 1))) : 1;
        normalized.pitch = type === "video" ? Math.round(Math.min(12, Math.max(-12, finite(clip.pitch, 0)))) : 0;
        if (type === "video" && clip.audioEq) normalized.audioEq = normalizeAudioEq(clip.audioEq);
        normalized.fadeIn = Math.min(3, Math.max(0, finite(clip.fadeIn, 0)));
        normalized.fadeOut = Math.min(3, Math.max(0, finite(clip.fadeOut, 0)));
      }
      return normalized;
    });
  }

  const clips = normalizeClipList(input.clips, trackIds);

  const activeTrackId = trackIds.has(input.activeTrackId)
    ? input.activeTrackId
    : tracks[0].id;

  return {
    format: PROJECT_FORMAT,
    version: PROJECT_VERSION,
    assets,
    tracks,
    clips,
    activeTrackId,
    playhead: Math.max(0, finite(input.playhead)),
    pixelsPerSecond: Math.min(240, Math.max(0.25, finite(input.pixelsPerSecond, 90))),
    fps: Number(input.fps) === 60 ? 60 : 30,
    canvas: (() => {
      const portrait = input.canvas?.orientation === "portrait";
      const is1440 =
        Number(input.canvas?.resolution) === 1440 ||
        Number(input.canvas?.width) === 2560 ||
        Number(input.canvas?.height) === 2560;
      const resolution = is1440 ? 1440 : 1080;
      if (portrait) {
        return {
          orientation: "portrait",
          resolution,
          width: resolution,
          height: is1440 ? 2560 : 1920,
          aspectRatio: "9:16",
        };
      }
      return {
        orientation: "landscape",
        resolution,
        width: is1440 ? 2560 : 1920,
        height: resolution,
        aspectRatio: "16:9",
      };
    })(),
  };
}

function serializeProject(project) {
  return `${JSON.stringify(normalizeProject(project), null, 2)}\n`;
}

function parseProject(text) {
  if (Buffer.byteLength(text, "utf8") > MAX_PROJECT_BYTES) {
    throw new Error("Project file exceeds the 10 MB limit");
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Project file is not valid JSON");
  }
  return normalizeProject(parsed);
}

module.exports = {
  MAX_PROJECT_BYTES,
  PROJECT_FORMAT,
  PROJECT_VERSION,
  normalizeProject,
  parseProject,
  serializeProject,
};
