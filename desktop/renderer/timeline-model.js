(function exposeTimelineModel(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.TimelineModel = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createTimelineModel() {
  "use strict";

  const FRAME_RATE = 30;
  const FRAME_DURATION = 1 / FRAME_RATE;
  const MIN_CLIP_DURATION = 0.1;
  const textKeyframeCache = new WeakMap();
  const blurKeyframeCache = new WeakMap();
  const mediaKeyframeCache = new WeakMap();

  function finiteNumber(value, fallback = 0) {
    return Number.isFinite(value) ? value : fallback;
  }

  function roundTime(value) {
    return Math.round(value * 10000) / 10000;
  }

  function snapFrameTime(time) {
    return roundTime(
      Math.max(0, finiteNumber(Math.round(Number(time) * FRAME_RATE) / FRAME_RATE)),
    );
  }

  function clipSpeed(clip) {
    return roundTime(clampNumber(clip?.speed ?? 1, 0.1, 4));
  }

  function clipDuration(clip) {
    return roundTime(Math.max(0, clip.sourceOut - clip.sourceIn) / clipSpeed(clip));
  }

  function clipEnd(clip) {
    return roundTime(clip.start + clipDuration(clip));
  }

  function snapTime(time, pixelsPerSecond, gridSeconds = 1, thresholdPixels = 8) {
    const value = Math.max(0, finiteNumber(time));
    const grid = Math.max(0.001, finiteNumber(gridSeconds, 1));
    const pixels = Math.max(0.01, finiteNumber(pixelsPerSecond, 1));
    const threshold = Math.min(0.2, Math.max(0, thresholdPixels) / pixels);
    const snapped = Math.round(value / grid) * grid;
    return Math.abs(snapped - value) <= threshold ? roundTime(snapped) : roundTime(value);
  }

  function smartSnapTime(time, pixelsPerSecond, clips = [], playhead = -1, thresholdPixels = 8, gridSeconds = 1) {
    const value = Math.max(0, finiteNumber(time));
    const pixels = Math.max(0.01, finiteNumber(pixelsPerSecond, 1));
    const threshold = Math.min(0.2, Math.max(0, thresholdPixels) / pixels);
    
    const magneticPoints = new Set();
    if (finiteNumber(playhead, -1) >= 0) magneticPoints.add(roundTime(playhead));
    
    for (const clip of clips) {
      magneticPoints.add(roundTime(clip.start));
      magneticPoints.add(roundTime(clipEnd(clip)));
    }
    
    let bestSnap = null;
    let minDistance = Infinity;
    
    for (const point of magneticPoints) {
      const distance = Math.abs(point - value);
      if (distance <= threshold && distance < minDistance) {
        minDistance = distance;
        bestSnap = point;
      }
    }
    
    if (bestSnap !== null) return bestSnap;
    
    const grid = Math.max(0.001, finiteNumber(gridSeconds, 1));
    const snapped = Math.round(value / grid) * grid;
    return Math.abs(snapped - value) <= threshold ? roundTime(snapped) : roundTime(value);
  }

  function enforceMagneticV1(clips, preserveOrder = false) {
    const v1Clips = clips.filter((clip) => clip.trackId === "v1");
    if (v1Clips.length === 0) return clips;
    if (!preserveOrder) {
      v1Clips.sort((a, b) => a.start - b.start);
    }
    let cursor = 0;
    const v1Updates = new Map();
    for (const clip of v1Clips) {
      const nextStart = roundTime(cursor);
      if (Math.abs(clip.start - nextStart) > 0.00005) {
        v1Updates.set(clip.id, nextStart);
      }
      cursor += Math.max(MIN_CLIP_DURATION, clipDuration(clip));
    }
    if (v1Updates.size === 0) return clips;
    return clips.map((clip) => {
      if (v1Updates.has(clip.id)) return { ...clip, start: v1Updates.get(clip.id) };
      return clip;
    });
  }

  function normalizeTransform(transform, trackId = "v1") {
    const crop = transform?.crop || {};
    let left = clampNumber(crop.left, 0, 0.9);
    let right = clampNumber(crop.right, 0, 0.9);
    let top = clampNumber(crop.top, 0, 0.9);
    let bottom = clampNumber(crop.bottom, 0, 0.9);
    if (left + right > 0.95) {
      const ratio = 0.95 / (left + right);
      left *= ratio;
      right *= ratio;
    }
    if (top + bottom > 0.95) {
      const ratio = 0.95 / (top + bottom);
      top *= ratio;
      bottom *= ratio;
    }

    return {
      x: roundTime(clampNumber(transform?.x ?? 50, 0, 100)),
      y: roundTime(clampNumber(transform?.y ?? 50, 0, 100)),
      scale: roundTime(
        clampNumber(transform?.scale ?? (trackId === "v1" ? 1 : 0.5), 0.05, 10),
      ),
      fitMode: ["fit", "fill"].includes(transform?.fitMode)
        ? transform.fitMode
        : "fit",
      crop: {
        left: roundTime(left),
        right: roundTime(right),
        top: roundTime(top),
        bottom: roundTime(bottom),
      },
    };
  }

  function normalizeColorAdjustment(adjustment) {
    const result = {
      brightness: roundTime(clampNumber(adjustment?.brightness ?? 0, -100, 100)),
      contrast: roundTime(clampNumber(adjustment?.contrast ?? 100, 0, 200)),
      saturation: roundTime(clampNumber(adjustment?.saturation ?? 100, 0, 200)),
      warmth: roundTime(clampNumber(adjustment?.warmth ?? 0, -100, 100)),
    };
    const exposure = roundTime(clampNumber(adjustment?.exposure ?? 0, -100, 100));
    const highlights = roundTime(clampNumber(adjustment?.highlights ?? 0, -100, 100));
    const shadows = roundTime(clampNumber(adjustment?.shadows ?? 0, -100, 100));
    const vibrance = roundTime(clampNumber(adjustment?.vibrance ?? 0, -100, 100));
    const sharpen = roundTime(clampNumber(adjustment?.sharpen ?? 0, 0, 100));
    const vignette = roundTime(clampNumber(adjustment?.vignette ?? 0, 0, 100));
    if (exposure !== 0) result.exposure = exposure;
    if (highlights !== 0) result.highlights = highlights;
    if (shadows !== 0) result.shadows = shadows;
    if (vibrance !== 0) result.vibrance = vibrance;
    if (sharpen !== 0) result.sharpen = sharpen;
    if (vignette !== 0) result.vignette = vignette;
    return result;
  }

  function hasColorToneOrMatrix(adjustment) {
    const color = normalizeColorAdjustment(adjustment);
    return (
      Math.abs(color.exposure || 0) > 0.001 ||
      Math.abs(color.brightness) > 0.001 ||
      Math.abs(color.contrast - 100) > 0.001 ||
      Math.abs(color.highlights || 0) > 0.001 ||
      Math.abs(color.shadows || 0) > 0.001 ||
      Math.abs(color.saturation - 100) > 0.001 ||
      Math.abs(color.vibrance || 0) > 0.001 ||
      Math.abs(color.warmth) > 0.001
    );
  }

  function hasColorAdjustment(adjustment) {
    const color = normalizeColorAdjustment(adjustment);
    return (
      hasColorToneOrMatrix(color) ||
      (color.sharpen || 0) > 0.001 ||
      (color.vignette || 0) > 0.001
    );
  }

  function evalChannelTone(value, channel, color) {
    let x = Math.min(1, Math.max(0, value));
    const exposure = color.exposure || 0;
    if (Math.abs(exposure) > 0.001) {
      x = Math.min(1, Math.max(0, x * Math.pow(2, exposure / 80)));
    }
    const brightness = color.brightness || 0;
    if (Math.abs(brightness) > 0.001) {
      const b = brightness / 100;
      const gamma = Math.pow(2, -b * 0.55);
      x = Math.min(1, Math.max(0, Math.pow(x, gamma) * (1 + b * 0.25)));
    }
    const shadows = color.shadows || 0;
    if (Math.abs(shadows) > 0.001) {
      const sh = shadows / 100;
      const wSh = (1 - x) * (1 - x) * Math.min(1, x * 6);
      x = Math.min(1, Math.max(0, x + sh * 0.28 * wSh));
    }
    const highlights = color.highlights || 0;
    if (Math.abs(highlights) > 0.001) {
      const hi = highlights / 100;
      const wHi = x * x * (1 - x * 0.15);
      x = Math.min(1, Math.max(0, x + hi * 0.28 * wHi));
    }
    const contrast = color.contrast ?? 100;
    if (Math.abs(contrast - 100) > 0.001) {
      x = Math.min(1, Math.max(0, (x - 0.5) * (contrast / 100) + 0.5));
    }
    const warmth = color.warmth || 0;
    if (Math.abs(warmth) > 0.001) {
      const w = warmth / 100;
      const gain = channel === 0 ? 1 + w * 0.18 : channel === 1 ? 1 + w * 0.03 : 1 - w * 0.18;
      x = Math.min(1, Math.max(0, x * gain));
    }
    return x;
  }

  function colorChannelTable(adjustment, channel, steps = 65) {
    const color = normalizeColorAdjustment(adjustment);
    const out = new Array(steps);
    const denom = Math.max(1, steps - 1);
    for (let i = 0; i < steps; i += 1) {
      out[i] = evalChannelTone(i / denom, channel, color);
    }
    return out;
  }

  function colorSaturationMatrix(adjustment) {
    const color = normalizeColorAdjustment(adjustment);
    const sat = (color.saturation ?? 100) / 100;
    const vib = (color.vibrance || 0) / 100;
    if (Math.abs(sat - 1) <= 0.001 && Math.abs(vib) <= 0.001) {
      return null;
    }
    const Lr = 0.2126;
    const Lg = 0.7152;
    const Lb = 0.0722;
    // Skin-safe vibrance: boosts green & blue chroma more than red/skin tones
    const sr = Math.max(0, sat + vib * 0.35);
    const sg = Math.max(0, sat + vib * 0.65);
    const sb = Math.max(0, sat + vib * 0.65);
    return [
      Lr + (1 - Lr) * sr, Lg * (1 - sr), Lb * (1 - sr),
      Lr * (1 - sg), Lg + (1 - Lg) * sg, Lb * (1 - sg),
      Lr * (1 - sb), Lg * (1 - sb), Lb + (1 - Lb) * sb,
    ];
  }

  function evalColorRgb(r, g, b, adjustment) {
    const color = normalizeColorAdjustment(adjustment);
    let tr = evalChannelTone(r, 0, color);
    let tg = evalChannelTone(g, 1, color);
    let tb = evalChannelTone(b, 2, color);
    const m = colorSaturationMatrix(color);
    if (m) {
      const nr = m[0] * tr + m[1] * tg + m[2] * tb;
      const ng = m[3] * tr + m[4] * tg + m[5] * tb;
      const nb = m[6] * tr + m[7] * tg + m[8] * tb;
      tr = Math.min(1, Math.max(0, nr));
      tg = Math.min(1, Math.max(0, ng));
      tb = Math.min(1, Math.max(0, nb));
    }
    return [tr, tg, tb];
  }

  function buildColorCubeLut(adjustment, size = 17) {
    const color = normalizeColorAdjustment(adjustment);
    const m = colorSaturationMatrix(color);
    const rTab = new Array(size);
    const gTab = new Array(size);
    const bTab = new Array(size);
    const denom = Math.max(1, size - 1);
    for (let i = 0; i < size; i += 1) {
      const v = i / denom;
      rTab[i] = evalChannelTone(v, 0, color);
      gTab[i] = evalChannelTone(v, 1, color);
      bTab[i] = evalChannelTone(v, 2, color);
    }
    const lines = [`LUT_3D_SIZE ${size}`];
    for (let bi = 0; bi < size; bi += 1) {
      const tb0 = bTab[bi];
      for (let gi = 0; gi < size; gi += 1) {
        const tg0 = gTab[gi];
        for (let ri = 0; ri < size; ri += 1) {
          let tr = rTab[ri];
          let tg = tg0;
          let tb = tb0;
          if (m) {
            const nr = m[0] * tr + m[1] * tg + m[2] * tb;
            const ng = m[3] * tr + m[4] * tg + m[5] * tb;
            const nb = m[6] * tr + m[7] * tg + m[8] * tb;
            tr = Math.min(1, Math.max(0, nr));
            tg = Math.min(1, Math.max(0, ng));
            tb = Math.min(1, Math.max(0, nb));
          }
          lines.push(`${tr.toFixed(6)} ${tg.toFixed(6)} ${tb.toFixed(6)}`);
        }
      }
    }
    return `${lines.join("\n")}\n`;
  }

  function normalizeMask(mask) {
    const shape = ["rect", "ellipse", "polygon"].includes(mask?.shape)
      ? mask.shape
      : "polygon";
    const rawPoints = Array.isArray(mask?.points) ? mask.points : [];
    const points = rawPoints
      .filter((p) => p && Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.y)))
      .slice(0, 64)
      .map((p) => ({
        x: roundTime(clampNumber(Number(p.x), 0, 100)),
        y: roundTime(clampNumber(Number(p.y), 0, 100)),
      }));
    return {
      enabled: Boolean(mask?.enabled),
      shape,
      invert: Boolean(mask?.invert),
      x: roundTime(clampNumber(mask?.x ?? 50, 0, 100)),
      y: roundTime(clampNumber(mask?.y ?? 50, 0, 100)),
      width: roundTime(clampNumber(mask?.width ?? 50, 2, 100)),
      height: roundTime(clampNumber(mask?.height ?? 50, 2, 100)),
      feather: Math.round(clampNumber(mask?.feather ?? 0, 0, 30)),
      points,
    };
  }

  function normalizeAudioEq(eq) {
    const preset = ["flat", "clear-voice", "podcast", "de-hiss", "custom"].includes(eq?.preset)
      ? eq.preset
      : "flat";
    return {
      preset,
      bass: roundTime(clampNumber(eq?.bass ?? 0, -12, 12)),
      mid: roundTime(clampNumber(eq?.mid ?? 0, -12, 12)),
      treble: roundTime(clampNumber(eq?.treble ?? 0, -12, 12)),
      highpass: Boolean(eq?.highpass),
    };
  }

  function normalizeFaceBeauty(beauty) {
    return {
      enabled: Boolean(beauty?.enabled),
      slim: Math.round(clampNumber(beauty?.slim ?? 0, 0, 100)),
      brighten: Math.round(clampNumber(beauty?.brighten ?? 0, 0, 100)),
      smooth: Math.round(clampNumber(beauty?.smooth ?? 0, 0, 100)),
    };
  }

  const TRANSITION_TYPES = new Set([
    "none",
    "fade",
    "fadeblack",
    "slideleft",
    "wipeleft",
    "zoomin",
  ]);

  function normalizeTransition(transition) {
    const type = TRANSITION_TYPES.has(transition?.type) ? transition.type : "none";
    const duration = roundTime(clampNumber(transition?.duration ?? 0.5, 0.2, 2.0));
    return { type, duration };
  }

  function createCompoundClip({ id, clips, tracks = [], trackId = "v1", name = "" }) {
    if (!id) throw new Error("A compound clip id is required");
    if (!Array.isArray(clips) || clips.length < 2) {
      throw new Error("At least 2 clips are required to create a compound clip");
    }
    const minStart = Math.min(...clips.map((c) => finiteNumber(c.start, 0)));
    const maxEnd = Math.max(...clips.map((c) => clipEnd(c)));
    const duration = Math.max(MIN_CLIP_DURATION, roundTime(maxEnd - minStart));
    const innerClips = clips.map((c) => ({
      ...JSON.parse(JSON.stringify(c)),
      start: roundTime(Math.max(0, finiteNumber(c.start, 0) - minStart)),
    }));
    const usedTrackIds = new Set(innerClips.map((c) => c.trackId));
    const innerTracks = tracks
      .filter((t) => usedTrackIds.has(t.id))
      .map((t) => ({ id: t.id, name: t.name, kind: t.kind || (t.id.startsWith("a") ? "audio" : "video") }));
    if (innerTracks.length === 0) {
      for (const tid of usedTrackIds) {
        innerTracks.push({
          id: tid,
          name: tid.toUpperCase(),
          kind: tid.toLowerCase().startsWith("a") ? "audio" : "video",
        });
      }
    }
    return {
      id,
      assetPath: null,
      assetName: String(name || "").trim() || `Compound (${innerClips.length} clips)`,
      type: "compound",
      trackId,
      start: roundTime(Math.max(0, minStart)),
      sourceIn: 0,
      sourceOut: duration,
      assetDuration: duration,
      clips: innerClips,
      tracks: innerTracks,
      volume: 1,
      muted: false,
      fadeIn: 0,
      fadeOut: 0,
    };
  }

  function flattenClips(clips, depth = 0) {
    if (!Array.isArray(clips) || depth > 8) return [];
    const result = [];
    for (const clip of clips) {
      if (clip.type !== "compound") {
        result.push(clip);
        continue;
      }
      const compStart = finiteNumber(clip.start, 0);
      const compEnd = clipEnd(clip);
      const compSourceIn = finiteNumber(clip.sourceIn, 0);
      const compMuted = Boolean(clip.muted);
      const compVolume = clampNumber(clip.volume ?? 1, 0, 2);
      const compFadeIn = clampNumber(clip.fadeIn ?? 0, 0, 3);
      const compFadeOut = clampNumber(clip.fadeOut ?? 0, 0, 3);
      const expanded = flattenClips(clip.clips || [], depth + 1);
      for (const child of expanded) {
        const shiftedStart = roundTime(compStart + child.start - compSourceIn);
        const childDur = clipDuration(child);
        const shiftedEnd = roundTime(shiftedStart + childDur);
        if (shiftedEnd <= compStart + 0.001 || shiftedStart >= compEnd - 0.001) {
          continue;
        }
        const speed = clipSpeed(child);
        const leftTrim = Math.max(0, compStart - shiftedStart);
        const rightTrim = Math.max(0, shiftedEnd - compEnd);
        const nextSourceIn = roundTime(child.sourceIn + leftTrim * speed);
        const nextSourceOut = roundTime(child.sourceOut - rightTrim * speed);
        if (nextSourceOut <= nextSourceIn + 0.01) continue;
        const finalStart = roundTime(Math.max(compStart, shiftedStart));
        const finalEnd = roundTime(Math.min(compEnd, shiftedEnd));
        const childFadeIn = Number(child.fadeIn) || 0;
        const childFadeOut = Number(child.fadeOut) || 0;
        const nextFadeIn =
          compFadeIn > 0.001 && finalStart <= compStart + 0.05
            ? Math.max(childFadeIn, compFadeIn)
            : childFadeIn;
        const nextFadeOut =
          compFadeOut > 0.001 && finalEnd >= compEnd - 0.05
            ? Math.max(childFadeOut, compFadeOut)
            : childFadeOut;
        result.push({
          ...child,
          start: finalStart,
          sourceIn: nextSourceIn,
          sourceOut: nextSourceOut,
          muted: compMuted || Boolean(child.muted),
          volume: roundTime(clampNumber((child.volume ?? 1) * compVolume, 0, 2)),
          fadeIn: roundTime(nextFadeIn),
          fadeOut: roundTime(nextFadeOut),
        });
      }
    }
    return result;
  }

  function unpackCompoundClip(clips, compoundId) {
    const target = clips.find((c) => c.id === compoundId && c.type === "compound");
    if (!target) return { clips, unpackedIds: [] };
    const compStart = finiteNumber(target.start, 0);
    const compEnd = clipEnd(target);
    const compSourceIn = finiteNumber(target.sourceIn, 0);
    const unpacked = [];
    for (const child of target.clips || []) {
      const shiftedStart = roundTime(compStart + child.start - compSourceIn);
      const childDur = clipDuration(child);
      const shiftedEnd = roundTime(shiftedStart + childDur);
      if (shiftedEnd <= compStart + 0.001 || shiftedStart >= compEnd - 0.001) continue;
      const speed = clipSpeed(child);
      const leftTrim = Math.max(0, compStart - shiftedStart);
      const rightTrim = Math.max(0, shiftedEnd - compEnd);
      const nextSourceIn = roundTime(child.sourceIn + leftTrim * speed);
      const nextSourceOut = roundTime(child.sourceOut - rightTrim * speed);
      if (nextSourceOut <= nextSourceIn + 0.01) continue;
      unpacked.push({
        ...JSON.parse(JSON.stringify(child)),
        start: roundTime(Math.max(compStart, shiftedStart)),
        sourceIn: nextSourceIn,
        sourceOut: nextSourceOut,
      });
    }
    const nextClips = [
      ...clips.filter((c) => c.id !== compoundId),
      ...unpacked,
    ];
    return {
      clips: enforceMagneticV1(nextClips),
      unpackedIds: unpacked.map((c) => c.id),
      tracks: target.tracks || [],
    };
  }

  function normalizeTextTypography(input) {
    const fontFamily = String(input?.fontFamily || "").trim().slice(0, 128);
    const fontWeight = input?.fontWeight === "bold" ? "bold" : "normal";
    const fontStyle = input?.fontStyle === "italic" ? "italic" : "normal";
    const outlineColor = /^#[0-9a-f]{6}$/i.test(input?.outlineColor)
      ? input.outlineColor
      : "#000000";
    const outlineWidth = Math.round(clampNumber(input?.outlineWidth ?? 0, 0, 12));
    const shadow = Boolean(input?.shadow);
    const align = ["left", "center", "right"].includes(input?.align) ? input.align : "center";
    const lineSpacing = Math.round(clampNumber(input?.lineSpacing ?? 6, 0, 40));
    return {
      fontFamily,
      fontWeight,
      fontStyle,
      outlineColor,
      outlineWidth,
      shadow,
      align,
      lineSpacing,
    };
  }

  function createClip({ id, asset, start = 0, trackId = "v1" }) {
    if (!id) throw new Error("A clip id is required");
    if (!asset?.path || !asset?.name || !asset?.type) {
      throw new Error("A valid media asset is required");
    }

    const duration = finiteNumber(asset.duration);
    if (duration <= 0) throw new Error("Asset duration must be known before adding it");

    return {
      id,
      assetPath: asset.path,
      assetName: asset.name,
      type: asset.type,
      trackId,
      start: roundTime(Math.max(0, finiteNumber(start))),
      sourceIn: 0,
      sourceOut: roundTime(duration),
      assetDuration: roundTime(duration),
      transform: normalizeTransform(null, trackId),
      colorAdjustment: normalizeColorAdjustment(null),
      speed: 1,
      pitch: 0,
      fadeIn: 0,
      fadeOut: 0,
    };
  }

  function createTextClip({
    id,
    text,
    trackId = "v2",
    start = 0,
    duration = 5,
    fontSize = 48,
    color = "#ffffff",
    x = 50,
    y = 50,
    bgBox = false,
    fontFamily = "",
    fontWeight = "normal",
    fontStyle = "normal",
    outlineColor = "#000000",
    outlineWidth = 0,
    shadow = false,
    align = "center",
    lineSpacing = 6,
  }) {
    if (!id) throw new Error("A text clip id is required");
    const normalizedText = String(text || "").trim();
    if (!normalizedText) throw new Error("Text cannot be empty");
    const normalizedDuration = Math.max(MIN_CLIP_DURATION, finiteNumber(duration, 5));
    const typo = normalizeTextTypography({
      fontFamily,
      fontWeight,
      fontStyle,
      outlineColor,
      outlineWidth,
      shadow,
      align,
      lineSpacing,
    });

    return {
      id,
      assetPath: null,
      assetName: normalizedText,
      type: "text",
      trackId,
      start: roundTime(Math.max(0, finiteNumber(start))),
      sourceIn: 0,
      sourceOut: roundTime(normalizedDuration),
      assetDuration: roundTime(normalizedDuration),
      text: normalizedText,
      fontSize: Math.round(clampNumber(fontSize, 12, 160)),
      color: /^#[0-9a-f]{6}$/i.test(color) ? color : "#ffffff",
      x: roundTime(clampNumber(x, 0, 100)),
      y: roundTime(clampNumber(y, 0, 100)),
      bgBox: Boolean(bgBox),
      ...typo,
      fadeIn: 0,
      fadeOut: 0,
      keyframes: [],
    };
  }

  function normalizeTextKeyframes(keyframes, duration = 5, fallbackPosition = null) {
    if (!Array.isArray(keyframes)) return [];
    const maximum = Math.max(MIN_CLIP_DURATION, finiteNumber(Number(duration), 5));
    const fallback = {
      x: clampNumber(fallbackPosition?.x ?? 50, 0, 100),
      y: clampNumber(fallbackPosition?.y ?? 50, 0, 100),
    };
    const byTime = new Map();
    for (const keyframe of keyframes) {
      const time = roundTime(clampNumber(keyframe?.time, 0, maximum));
      byTime.set(time, {
        time,
        x: roundTime(clampNumber(keyframe?.x ?? fallback.x, 0, 100)),
        y: roundTime(clampNumber(keyframe?.y ?? fallback.y, 0, 100)),
      });
    }
    return [...byTime.values()].sort((left, right) => left.time - right.time);
  }

  function interpolateTextPosition(left, right, ratio) {
    const amount = clampNumber(ratio, 0, 1);
    const lerp = (start, end) => start + (end - start) * amount;
    return {
      x: roundTime(clampNumber(lerp(left.x, right.x), 0, 100)),
      y: roundTime(clampNumber(lerp(left.y, right.y), 0, 100)),
    };
  }

  function textPositionAt(clip, timelineTime) {
    const fallback = {
      x: roundTime(clampNumber(clip?.x ?? 50, 0, 100)),
      y: roundTime(clampNumber(clip?.y ?? 50, 0, 100)),
    };
    if (!clip || clip.type !== "text") return fallback;
    if (!Array.isArray(clip.keyframes) || clip.keyframes.length === 0) return fallback;
    const assetDuration = Math.max(
      clip.sourceOut || 0,
      clip.assetDuration || 0,
      MIN_CLIP_DURATION,
    );
    let cached = textKeyframeCache.get(clip.keyframes);
    if (!cached || cached.duration !== assetDuration) {
      cached = {
        duration: assetDuration,
        list: normalizeTextKeyframes(clip.keyframes, assetDuration, fallback),
      };
      textKeyframeCache.set(clip.keyframes, cached);
    }
    const keyframes = cached.list;
    if (keyframes.length === 0) return fallback;

    const sourceTime = clampNumber(
      clip.sourceIn +
        (finiteNumber(Number(timelineTime), clip.start) - clip.start) *
          clipSpeed(clip),
      0,
      assetDuration,
    );
    if (sourceTime <= keyframes[0].time) return keyframes[0];
    const last = keyframes[keyframes.length - 1];
    if (sourceTime >= last.time) return last;
    for (let index = 0; index < keyframes.length - 1; index += 1) {
      const left = keyframes[index];
      const right = keyframes[index + 1];
      if (sourceTime >= left.time && sourceTime <= right.time) {
        const span = Math.max(0.0001, right.time - left.time);
        return interpolateTextPosition(left, right, (sourceTime - left.time) / span);
      }
    }
    return fallback;
  }

  function normalizeBlurEffect(effect) {
    return {
      x: roundTime(clampNumber(effect?.x ?? 50, 0, 100)),
      y: roundTime(clampNumber(effect?.y ?? 50, 0, 100)),
      width: roundTime(clampNumber(effect?.width ?? 24, 2, 100)),
      height: roundTime(clampNumber(effect?.height ?? 16, 2, 100)),
      strength: Math.round(clampNumber(effect?.strength ?? 18, 1, 60)),
    };
  }

  function normalizeBlurKeyframes(keyframes, duration = 5, fallbackEffect = null) {
    if (!Array.isArray(keyframes)) return [];
    const maximum = Math.max(MIN_CLIP_DURATION, finiteNumber(Number(duration), 5));
    const byTime = new Map();
    for (const keyframe of keyframes) {
      const time = roundTime(clampNumber(keyframe?.time, 0, maximum));
      byTime.set(time, {
        time,
        effect: normalizeBlurEffect(keyframe?.effect || fallbackEffect),
      });
    }
    return [...byTime.values()].sort((left, right) => left.time - right.time);
  }

  function interpolateBlurEffect(left, right, ratio) {
    const amount = clampNumber(ratio, 0, 1);
    const lerp = (start, end) => start + (end - start) * amount;
    return normalizeBlurEffect({
      x: lerp(left.x, right.x),
      y: lerp(left.y, right.y),
      width: lerp(left.width, right.width),
      height: lerp(left.height, right.height),
      strength: lerp(left.strength, right.strength),
    });
  }

  function blurEffectAt(clip, timelineTime) {
    const fallback = normalizeBlurEffect(clip?.effect);
    if (!clip || clip.type !== "blur") return fallback;
    if (!Array.isArray(clip.keyframes) || clip.keyframes.length === 0) return fallback;
    const assetDuration = Math.max(
      clip.sourceOut || 0,
      clip.assetDuration || 0,
      MIN_CLIP_DURATION,
    );
    let cached = blurKeyframeCache.get(clip.keyframes);
    if (!cached || cached.duration !== assetDuration) {
      cached = {
        duration: assetDuration,
        list: normalizeBlurKeyframes(clip.keyframes, assetDuration, fallback),
      };
      blurKeyframeCache.set(clip.keyframes, cached);
    }
    const keyframes = cached.list;
    if (keyframes.length === 0) return fallback;

    const sourceTime = clampNumber(
      clip.sourceIn +
        (finiteNumber(Number(timelineTime), clip.start) - clip.start) *
          clipSpeed(clip),
      0,
      assetDuration,
    );
    if (sourceTime <= keyframes[0].time) return keyframes[0].effect;
    const last = keyframes[keyframes.length - 1];
    if (sourceTime >= last.time) return last.effect;
    for (let index = 0; index < keyframes.length - 1; index += 1) {
      const left = keyframes[index];
      const right = keyframes[index + 1];
      if (sourceTime >= left.time && sourceTime <= right.time) {
        const span = Math.max(0.0001, right.time - left.time);
        return interpolateBlurEffect(left.effect, right.effect, (sourceTime - left.time) / span);
      }
    }
    return fallback;
  }
  function normalizeMediaKeyframes(keyframes, duration = 5, fallbackTransform = null, trackId = "v1") {
    if (!Array.isArray(keyframes)) return [];
    const maximum = Math.max(MIN_CLIP_DURATION, finiteNumber(Number(duration), 5));
    const fallback = normalizeTransform(fallbackTransform, trackId);
    const byTime = new Map();
    for (const keyframe of keyframes) {
      const time = roundTime(clampNumber(keyframe?.time, 0, maximum));
      byTime.set(time, {
        time,
        transform: normalizeTransform(keyframe?.transform ?? fallback, trackId),
      });
    }
    return [...byTime.values()].sort((left, right) => left.time - right.time);
  }

  function interpolateMediaTransform(left, right, ratio, trackId = "v1") {
    const amount = clampNumber(ratio, 0, 1);
    const lerp = (start, end) => start + (end - start) * amount;
    return normalizeTransform({
      x: lerp(left.transform.x, right.transform.x),
      y: lerp(left.transform.y, right.transform.y),
      scale: lerp(left.transform.scale, right.transform.scale),
      fitMode: left.transform.fitMode,
      crop: {
        left: lerp(left.transform.crop.left, right.transform.crop.left),
        right: lerp(left.transform.crop.right, right.transform.crop.right),
        top: lerp(left.transform.crop.top, right.transform.crop.top),
        bottom: lerp(left.transform.crop.bottom, right.transform.crop.bottom),
      }
    }, trackId);
  }

  function mediaTransformAt(clip, timelineTime) {
    const fallback = normalizeTransform(clip?.transform, clip?.trackId || "v1");
    if (!clip || !["video", "image"].includes(clip.type)) return fallback;
    if (!Array.isArray(clip.keyframes) || clip.keyframes.length === 0) return fallback;
    const assetDuration = Math.max(
      clip.sourceOut || 0,
      clip.assetDuration || 0,
      MIN_CLIP_DURATION,
    );
    const trackId = clip.trackId || "v1";
    let cached = mediaKeyframeCache.get(clip.keyframes);
    if (!cached || cached.duration !== assetDuration || cached.trackId !== trackId) {
      cached = {
        duration: assetDuration,
        trackId,
        list: normalizeMediaKeyframes(clip.keyframes, assetDuration, fallback, trackId),
      };
      mediaKeyframeCache.set(clip.keyframes, cached);
    }
    const keyframes = cached.list;
    if (keyframes.length === 0) return fallback;

    const sourceTime = clampNumber(
      clip.sourceIn +
        (finiteNumber(Number(timelineTime), clip.start) - clip.start) *
          clipSpeed(clip),
      0,
      assetDuration,
    );
    if (sourceTime <= keyframes[0].time) return keyframes[0].transform;
    const last = keyframes[keyframes.length - 1];
    if (sourceTime >= last.time) return last.transform;
    for (let index = 0; index < keyframes.length - 1; index += 1) {
      const left = keyframes[index];
      const right = keyframes[index + 1];
      if (sourceTime >= left.time && sourceTime <= right.time) {
        const span = Math.max(0.0001, right.time - left.time);
        return interpolateMediaTransform(left, right, (sourceTime - left.time) / span, clip.trackId);
      }
    }
    return fallback;
  }

  function createBlurClip({
    id,
    trackId = "v2",
    start = 0,
    duration = 5,
    effect = null,
  }) {
    if (!id) throw new Error("A blur clip id is required");
    const normalizedDuration = Math.max(MIN_CLIP_DURATION, finiteNumber(duration, 5));

    return {
      id,
      assetPath: null,
      assetName: "Blur / Sensor",
      type: "blur",
      trackId,
      start: roundTime(Math.max(0, finiteNumber(start))),
      sourceIn: 0,
      sourceOut: roundTime(normalizedDuration),
      assetDuration: roundTime(normalizedDuration),
      effect: normalizeBlurEffect(effect),
      keyframes: [],
    };
  }

  function createAudioClip({ id, videoClip, trackId = "a1" }) {
    if (!id) throw new Error("An audio clip id is required");
    if (!videoClip || videoClip.type !== "video") {
      throw new Error("A video clip is required to detach audio");
    }
    return {
      id,
      assetPath: videoClip.assetPath,
      assetName: videoClip.assetName,
      type: "audio",
      trackId,
      start: roundTime(videoClip.start),
      sourceIn: roundTime(videoClip.sourceIn),
      sourceOut: roundTime(videoClip.sourceOut),
      assetDuration: roundTime(videoClip.assetDuration),
      volume: clampNumber(videoClip.volume ?? 1, 0, 2),
      muted: Boolean(videoClip.muted),
      speed: clipSpeed(videoClip),
      pitch: Math.round(clampNumber(videoClip.pitch ?? 0, -12, 12)),
      fadeIn: roundTime(clampNumber(videoClip.fadeIn ?? 0, 0, 3)),
      fadeOut: roundTime(clampNumber(videoClip.fadeOut ?? 0, 0, 3)),
    };
  }

  function createAudioAssetClip({ id, asset, start = 0, trackId = "a1" }) {
    if (!id) throw new Error("An audio clip id is required");
    if (!asset?.path || !asset?.name || asset?.type !== "audio") {
      throw new Error("A valid audio asset is required");
    }
    const duration = finiteNumber(asset.duration);
    if (duration <= 0) throw new Error("Audio duration must be known before adding it");
    return {
      id,
      assetPath: asset.path,
      assetName: asset.name,
      type: "audio",
      trackId,
      start: roundTime(Math.max(0, finiteNumber(start))),
      sourceIn: 0,
      sourceOut: roundTime(duration),
      assetDuration: roundTime(duration),
      volume: 1,
      muted: false,
      speed: 1,
      pitch: 0,
      fadeIn: 0,
      fadeOut: 0,
    };
  }

  function clampNumber(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, finiteNumber(Number(value), minimum)));
  }

  function timelineEnd(clips) {
    return clips.reduce((maximum, clip) => Math.max(maximum, clipEnd(clip)), 0);
  }

  function trackEnd(clips, trackId) {
    return clips
      .filter((clip) => clip.trackId === trackId)
      .reduce((maximum, clip) => Math.max(maximum, clipEnd(clip)), 0);
  }

  function appendClip(clips, clip) {
    const next = [...clips, { ...clip, start: roundTime(trackEnd(clips, clip.trackId)) }];
    return enforceMagneticV1(next);
  }

  function updateClip(clips, clipId, updater, magnetic = true, preserveOrder = false) {
    const next = clips.map((clip) => (clip.id === clipId ? updater({ ...clip }) : clip));
    return magnetic ? enforceMagneticV1(next, preserveOrder) : next;
  }

  function moveClip(clips, clipId, requestedStart, requestedTrackId, magnetic = true) {
    return updateClip(
      clips,
      clipId,
      (clip) => ({
        ...clip,
        trackId: requestedTrackId || clip.trackId,
        start: roundTime(Math.max(0, finiteNumber(requestedStart))),
      }),
      magnetic,
      false,
    );
  }

  function trimClipLeft(clips, clipId, requestedStart, magnetic = true) {
    return updateClip(clips, clipId, (clip) => {
      const speed = clipSpeed(clip);
      const end = clipEnd(clip);
      const earliestStart = clip.trackId === "v1"
        ? clip.start - clip.sourceIn / speed
        : Math.max(0, clip.start - clip.sourceIn / speed);
      const latestStart = end - MIN_CLIP_DURATION;
      const nextStart = Math.min(
        latestStart,
        Math.max(earliestStart, finiteNumber(requestedStart, clip.start)),
      );
      const delta = nextStart - clip.start;

      return {
        ...clip,
        start: roundTime(nextStart),
        sourceIn: roundTime(Math.max(0, clip.sourceIn + delta * speed)),
      };
    }, magnetic, true);
  }

  function trimClipRight(clips, clipId, requestedEnd, magnetic = true) {
    return updateClip(clips, clipId, (clip) => {
      const speed = clipSpeed(clip);
      const earliestEnd = clip.start + MIN_CLIP_DURATION;
      const latestEnd = clip.start + (clip.assetDuration - clip.sourceIn) / speed;
      const nextEnd = Math.min(
        latestEnd,
        Math.max(earliestEnd, finiteNumber(requestedEnd, clipEnd(clip))),
      );

      return {
        ...clip,
        sourceOut: roundTime(
          Math.min(clip.assetDuration, clip.sourceIn + (nextEnd - clip.start) * speed),
        ),
      };
    }, magnetic, true);
  }

  function splitClip(clips, clipId, timelineTime, newId) {
    const clip = clips.find((candidate) => candidate.id === clipId);
    if (!clip || !newId) return { clips, rightId: null };

    const splitAt = finiteNumber(timelineTime, -1);
    const end = clipEnd(clip);
    if (
      splitAt <= clip.start + MIN_CLIP_DURATION ||
      splitAt >= end - MIN_CLIP_DURATION
    ) {
      return { clips, rightId: null };
    }

    const speed = clipSpeed(clip);
    const sourceSplit = clip.sourceIn + (splitAt - clip.start) * speed;
    const left = { ...clip, sourceOut: roundTime(sourceSplit) };
    const right = {
      ...clip,
      id: newId,
      start: roundTime(splitAt),
      sourceIn: roundTime(sourceSplit),
    };

    const index = clips.findIndex((candidate) => candidate.id === clipId);
    const next = clips.slice();
    next.splice(index, 1, left, right);
    return { clips: enforceMagneticV1(next), rightId: newId };
  }

  function deleteClip(clips, clipId) {
    return enforceMagneticV1(clips.filter((clip) => clip.id !== clipId));
  }

  function deleteClips(clips, clipIds) {
    const idSet = clipIds instanceof Set ? clipIds : new Set(clipIds);
    return enforceMagneticV1(clips.filter((clip) => !idSet.has(clip.id)));
  }

  function findClipAt(clips, timelineTime) {
    const time = finiteNumber(timelineTime, -1);
    for (let index = clips.length - 1; index >= 0; index -= 1) {
      const clip = clips[index];
      if (time >= clip.start && time < clipEnd(clip)) return clip;
    }
    return null;
  }

  function findClipsAt(clips, timelineTime) {
    const time = finiteNumber(timelineTime, -1);
    return clips.filter((clip) => time >= clip.start && time < clipEnd(clip));
  }

  function updateTextClip(clips, clipId, changes) {
    return updateClip(clips, clipId, (clip) => {
      if (clip.type !== "text") return clip;
      const duration =
        changes.duration === undefined
          ? clipDuration(clip)
          : Math.max(MIN_CLIP_DURATION, finiteNumber(Number(changes.duration), 5));
      const typo = normalizeTextTypography({
        fontFamily: changes.fontFamily ?? clip.fontFamily,
        fontWeight: changes.fontWeight ?? clip.fontWeight,
        fontStyle: changes.fontStyle ?? clip.fontStyle,
        outlineColor: changes.outlineColor ?? clip.outlineColor,
        outlineWidth: changes.outlineWidth ?? clip.outlineWidth,
        shadow: changes.shadow ?? clip.shadow,
        align: changes.align ?? clip.align,
        lineSpacing: changes.lineSpacing ?? clip.lineSpacing,
      });
      return {
        ...clip,
        text:
          changes.text === undefined ? clip.text : String(changes.text).trim() || clip.text,
        fontSize:
          changes.fontSize === undefined
            ? clip.fontSize
            : Math.round(clampNumber(changes.fontSize, 12, 160)),
        color:
          changes.color === undefined || !/^#[0-9a-f]{6}$/i.test(changes.color)
            ? clip.color
            : changes.color,
        x: changes.x === undefined ? clip.x : roundTime(clampNumber(changes.x, 0, 100)),
        y: changes.y === undefined ? clip.y : roundTime(clampNumber(changes.y, 0, 100)),
        bgBox: changes.bgBox === undefined ? Boolean(clip.bgBox) : Boolean(changes.bgBox),
        ...typo,
        keyframes: normalizeTextKeyframes(
          changes.keyframes ?? clip.keyframes,
          clip.sourceIn + duration,
          { x: changes.x ?? clip.x, y: changes.y ?? clip.y },
        ),
        sourceOut: roundTime(clip.sourceIn + duration),
        assetDuration: roundTime(clip.sourceIn + duration),
      };
    });
  }

  function updateTextClipAtTime(clips, clipId, timelineTime, changes) {
    return updateClip(clips, clipId, (clip) => {
      if (clip.type !== "text") return clip;
      const assetDuration = Math.max(
        clip.sourceOut || 0,
        clip.assetDuration || 0,
        MIN_CLIP_DURATION,
      );
      const sourceTime = roundTime(
        clampNumber(
          clip.sourceIn + finiteNumber(Number(timelineTime), clip.start) - clip.start,
          0,
          assetDuration,
        ),
      );
      const keyframes = normalizeTextKeyframes(clip.keyframes, assetDuration, {
        x: clip.x,
        y: clip.y,
      });
      if (keyframes.length === 0) {
        keyframes.push({
          time: roundTime(clip.sourceIn),
          x: roundTime(clampNumber(clip.x, 0, 100)),
          y: roundTime(clampNumber(clip.y, 0, 100)),
        });
      }
      const existing = keyframes.find((keyframe) => Math.abs(keyframe.time - sourceTime) <= 0.0334);
      const current = existing || textPositionAt(clip, timelineTime);
      const next = {
        x: roundTime(clampNumber(changes.x ?? current.x, 0, 100)),
        y: roundTime(clampNumber(changes.y ?? current.y, 0, 100)),
      };
      if (existing) {
        existing.x = next.x;
        existing.y = next.y;
      } else {
        keyframes.push({ time: sourceTime, ...next });
      }
      return {
        ...clip,
        keyframes: normalizeTextKeyframes(keyframes, assetDuration, next),
      };
    });
  }

  function clearTextKeyframes(clips, clipId, timelineTime) {
    return updateClip(clips, clipId, (clip) => {
      if (clip.type !== "text") return clip;
      const position = textPositionAt(clip, finiteNumber(Number(timelineTime), clip.start));
      return {
        ...clip,
        x: position.x,
        y: position.y,
        keyframes: [],
      };
    });
  }

  function updateClipTransform(clips, clipId, changes) {
    return updateClip(clips, clipId, (clip) => {
      if (["text", "blur", "audio"].includes(clip.type)) return clip;
      const current = normalizeTransform(clip.transform, clip.trackId);
      return {
        ...clip,
        transform: normalizeTransform(
          {
            ...current,
            ...changes,
            crop: changes.crop ? { ...current.crop, ...changes.crop } : current.crop,
          },
          clip.trackId,
        ),
      };
    });
  }

  function updateMediaClipTransformAtTime(clips, clipId, timelineTime, changes) {
    return updateClip(clips, clipId, (clip) => {
      if (!["video", "image"].includes(clip.type)) return clip;
      const assetDuration = Math.max(
        clip.sourceOut || 0,
        clip.assetDuration || 0,
        MIN_CLIP_DURATION,
      );
      const sourceTime = roundTime(
        clampNumber(
          clip.sourceIn +
            (finiteNumber(Number(timelineTime), clip.start) - clip.start) *
              clipSpeed(clip),
          0,
          assetDuration,
        ),
      );

      const fallback = normalizeTransform(clip.transform, clip.trackId);
      const keyframes = normalizeMediaKeyframes(clip.keyframes, assetDuration, fallback, clip.trackId);
      if (keyframes.length === 0) {
        keyframes.push({ time: roundTime(clip.sourceIn), transform: fallback });
      }

      const existing = keyframes.find((keyframe) => Math.abs(keyframe.time - sourceTime) <= 0.0334);
      const base = existing ? existing.transform : mediaTransformAt(clip, timelineTime);
      const nextTransform = normalizeTransform(
        {
          ...base,
          ...changes,
          crop: changes.crop ? { ...base.crop, ...changes.crop } : base.crop,
        },
        clip.trackId,
      );

      if (existing) {
        existing.transform = nextTransform;
      } else {
        keyframes.push({ time: sourceTime, transform: nextTransform });
      }

      return {
        ...clip,
        transform: nextTransform,
        keyframes: normalizeMediaKeyframes(keyframes, assetDuration, base, clip.trackId),
      };
    });
  }

  function removeMediaKeyframeAtTime(clips, clipId, timelineTime) {
    return updateClip(clips, clipId, (clip) => {
      if (!["video", "image"].includes(clip.type)) return clip;
      const assetDuration = Math.max(
        clip.sourceOut || 0,
        clip.assetDuration || 0,
        MIN_CLIP_DURATION,
      );
      const sourceTime = roundTime(
        clampNumber(
          clip.sourceIn +
            (finiteNumber(Number(timelineTime), clip.start) - clip.start) *
              clipSpeed(clip),
          0,
          assetDuration,
        ),
      );
      const keyframes = normalizeMediaKeyframes(clip.keyframes, assetDuration, clip.transform, clip.trackId);
      const filtered = keyframes.filter((keyframe) => Math.abs(keyframe.time - sourceTime) > 0.0334);
      return {
        ...clip,
        keyframes: normalizeMediaKeyframes(filtered, assetDuration, clip.transform, clip.trackId),
      };
    });
  }

  function clearMediaKeyframes(clips, clipId, timelineTime) {
    return updateClip(clips, clipId, (clip) => {
      if (!["video", "image"].includes(clip.type)) return clip;
      const currentTransform = mediaTransformAt(clip, timelineTime);
      return {
        ...clip,
        keyframes: [],
        transform: {
          ...clip.transform,
          ...currentTransform,
        },
      };
    });
  }

  function updateClipColorAdjustment(clips, clipId, changes, options = {}) {
    const replace = Boolean(options?.replace);
    const applyToClip = (clip) => {
      if (["text", "blur", "audio"].includes(clip.type)) return clip;
      if (clip.type === "compound") {
        return {
          ...clip,
          clips: Array.isArray(clip.clips) ? clip.clips.map(applyToClip) : [],
        };
      }
      return {
        ...clip,
        colorAdjustment: replace
          ? normalizeColorAdjustment(changes)
          : normalizeColorAdjustment({
              ...normalizeColorAdjustment(clip.colorAdjustment),
              ...changes,
            }),
      };
    };
    return updateClip(clips, clipId, applyToClip);
  }

  function updateBlurClip(clips, clipId, changes) {
    return updateClip(clips, clipId, (clip) => {
      if (clip.type !== "blur") return clip;
      const duration =
        changes.duration === undefined
          ? clipDuration(clip)
          : Math.max(MIN_CLIP_DURATION, finiteNumber(Number(changes.duration), 5));
      return {
        ...clip,
        assetName: cleanBlurName(changes.assetName ?? clip.assetName),
        effect: normalizeBlurEffect({
          ...normalizeBlurEffect(clip.effect),
          ...(changes.effect || changes),
        }),
        keyframes: normalizeBlurKeyframes(
          changes.keyframes ?? clip.keyframes,
          clip.sourceIn + duration,
          clip.effect,
        ),
        sourceOut: roundTime(clip.sourceIn + duration),
        assetDuration: roundTime(clip.sourceIn + duration),
      };
    });
  }

  function updateBlurClipAtTime(clips, clipId, timelineTime, changes) {
    return updateClip(clips, clipId, (clip) => {
      if (clip.type !== "blur") return clip;
      const assetDuration = Math.max(
        clip.sourceOut || 0,
        clip.assetDuration || 0,
        MIN_CLIP_DURATION,
      );
      const sourceTime = roundTime(
        clampNumber(
          clip.sourceIn + finiteNumber(Number(timelineTime), clip.start) - clip.start,
          0,
          assetDuration,
        ),
      );
      const keyframes = normalizeBlurKeyframes(clip.keyframes, assetDuration, clip.effect);
      if (keyframes.length === 0) {
        keyframes.push({
          time: roundTime(clip.sourceIn),
          effect: blurEffectAt(clip, clip.start),
        });
      }
      const existing = keyframes.find((keyframe) => Math.abs(keyframe.time - sourceTime) <= 0.0334);
      const current = existing ? existing.effect : blurEffectAt(clip, timelineTime);
      const nextEffect = normalizeBlurEffect({
        ...current,
        ...(changes.effect || changes),
      });
      if (existing) existing.effect = nextEffect;
      else keyframes.push({ time: sourceTime, effect: nextEffect });
      const normalizedKeyframes = normalizeBlurKeyframes(keyframes, assetDuration, nextEffect);
      return {
        ...clip,
        effect: normalizedKeyframes[0]?.effect || nextEffect,
        keyframes: normalizedKeyframes,
      };
    });
  }

  function clearBlurKeyframes(clips, clipId, timelineTime) {
    return updateClip(clips, clipId, (clip) => {
      if (clip.type !== "blur") return clip;
      return {
        ...clip,
        effect: blurEffectAt(clip, finiteNumber(Number(timelineTime), clip.start)),
        keyframes: [],
      };
    });
  }

  function cleanBlurName(value) {
    const normalized = String(value || "").trim();
    return normalized || "Blur / Sensor";
  }

  function updateAudioClip(clips, clipId, changes) {
    return updateClip(clips, clipId, (clip) => {
      if (!["video", "audio", "compound"].includes(clip.type)) return clip;
      return {
        ...clip,
        volume:
          changes.volume === undefined
            ? clampNumber(clip.volume ?? 1, 0, 2)
            : roundTime(clampNumber(changes.volume, 0, 2)),
        muted: changes.muted === undefined ? Boolean(clip.muted) : Boolean(changes.muted),
      };
    });
  }

  function updateClipTransition(clips, clipId, transition) {
    return updateClip(clips, clipId, (clip) => {
      if (!["video", "image"].includes(clip.type)) return clip;
      const next = normalizeTransition(transition);
      return {
        ...clip,
        transition: next.type === "none" ? undefined : next,
      };
    });
  }

  function updateClipEffects(clips, clipId, changes) {
    return updateClip(clips, clipId, (clip) => {
      if (clip.type === "blur") return clip;
      const next = { ...clip };
      if (["video", "audio"].includes(clip.type)) {
        if (changes.speed !== undefined) {
          next.speed = roundTime(clampNumber(changes.speed, 0.1, 4));
        }
        if (changes.pitch !== undefined) {
          next.pitch = Math.round(clampNumber(changes.pitch, -12, 12));
        }
        if (changes.audioEq !== undefined) {
          next.audioEq = normalizeAudioEq({ ...normalizeAudioEq(clip.audioEq), ...changes.audioEq });
        }
      }
      if (changes.fadeIn !== undefined) {
        next.fadeIn = roundTime(clampNumber(changes.fadeIn, 0, 3));
      }
      if (changes.fadeOut !== undefined) {
        next.fadeOut = roundTime(clampNumber(changes.fadeOut, 0, 3));
      }
      return next;
    });
  }

  function updateClipMask(clips, clipId, changes) {
    return updateClip(clips, clipId, (clip) => {
      if (!["video", "image"].includes(clip.type)) return clip;
      return {
        ...clip,
        mask: normalizeMask({ ...normalizeMask(clip.mask), ...changes }),
      };
    });
  }

  function updateClipFaceBeauty(clips, clipId, changes) {
    return updateClip(clips, clipId, (clip) => {
      if (!["video", "image"].includes(clip.type)) return clip;
      return {
        ...clip,
        faceBeauty: normalizeFaceBeauty({
          ...normalizeFaceBeauty(clip.faceBeauty),
          ...changes,
        }),
      };
    });
  }

  function updateTrackTextStyle(clips, trackId, style) {
    return clips.map((clip) => {
      if (clip.type !== "text" || clip.trackId !== trackId) return clip;
      const typo = normalizeTextTypography({
        fontFamily: style.fontFamily ?? clip.fontFamily,
        fontWeight: style.fontWeight ?? clip.fontWeight,
        fontStyle: style.fontStyle ?? clip.fontStyle,
        outlineColor: style.outlineColor ?? clip.outlineColor,
        outlineWidth: style.outlineWidth ?? clip.outlineWidth,
        shadow: style.shadow ?? clip.shadow,
        align: style.align ?? clip.align,
        lineSpacing: style.lineSpacing ?? clip.lineSpacing,
      });
      return {
        ...clip,
        fontSize:
          style.fontSize === undefined
            ? clip.fontSize
            : Math.round(clampNumber(style.fontSize, 12, 160)),
        color:
          style.color === undefined || !/^#[0-9a-f]{6}$/i.test(style.color)
            ? clip.color
            : style.color,
        bgBox: style.bgBox === undefined ? Boolean(clip.bgBox) : Boolean(style.bgBox),
        ...typo,
        x: style.x === undefined ? clip.x : roundTime(clampNumber(style.x, 0, 100)),
        y: style.y === undefined ? clip.y : roundTime(clampNumber(style.y, 0, 100)),
      };
    });
  }

  return Object.freeze({
    FRAME_DURATION,
    FRAME_RATE,
    MIN_CLIP_DURATION,
    appendClip,
    clipDuration,
    clipEnd,
    clipSpeed,
    createAudioClip,
    createAudioAssetClip,
    createBlurClip,
    createClip,
    createCompoundClip,
    createTextClip,
    flattenClips,
    unpackCompoundClip,
    blurEffectAt,
    clearBlurKeyframes,
    clearTextKeyframes,
    deleteClip,
    deleteClips,
    enforceMagneticV1,
    findClipAt,
    findClipsAt,
    moveClip,
    normalizeColorAdjustment,
    hasColorAdjustment,
    hasColorToneOrMatrix,
    colorChannelTable,
    colorSaturationMatrix,
    evalColorRgb,
    buildColorCubeLut,
    normalizeMask,
    normalizeAudioEq,
    normalizeFaceBeauty,
    normalizeTransition,
    normalizeTextTypography,
    normalizeTransform,
    normalizeBlurEffect,
    normalizeBlurKeyframes,
    normalizeTextKeyframes,
    normalizeMediaKeyframes,
    mediaTransformAt,
    smartSnapTime,
    snapFrameTime,
    snapTime,
    splitClip,
    timelineEnd,
    textPositionAt,
    trackEnd,
    trimClipLeft,
    trimClipRight,
    updateClipTransform,
    updateMediaClipTransformAtTime,
    removeMediaKeyframeAtTime,
    clearMediaKeyframes,
    updateClipColorAdjustment,
    updateClipMask,
    updateClipFaceBeauty,
    updateClipTransition,
    updateAudioClip,
    updateClipEffects,
    updateTrackTextStyle,
    updateBlurClipAtTime,
    updateBlurClip,
    updateTextClip,
    updateTextClipAtTime,
  });
});
