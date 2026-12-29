"use strict";

const Timeline = window.TimelineModel;
const History = window.EditorHistory;
const BLUR_EXPORT_SAFE_PADDING_PX = 8;

const elements = {
  newProject: document.querySelector("#new-project"),
  openProject: document.querySelector("#open-project"),
  saveProject: document.querySelector("#save-project"),
  undo: document.querySelector("#undo"),
  redo: document.querySelector("#redo"),
  copyClip: document.querySelector("#copy-clip"),
  pasteClip: document.querySelector("#paste-clip"),
  compoundClips: document.querySelector("#compound-clips"),
  unpackCompound: document.querySelector("#unpack-compound"),
  compoundBreadcrumb: document.querySelector("#compound-breadcrumb"),
  exitCompound: document.querySelector("#exit-compound"),
  compoundBreadcrumbLabel: document.querySelector("#compound-breadcrumb-label"),
  exportVideo: document.querySelector("#export-video"),
  projectName: document.querySelector("#project-name"),
  appStatus: document.querySelector("#app-status"),
  contextMenu: document.querySelector("#context-menu"),
  exportDialog: document.querySelector("#export-dialog"),
  exportTitle: document.querySelector("#export-title"),
  exportProgress: document.querySelector("#export-progress"),
  exportStage: document.querySelector("#export-stage"),
  exportEngineNote: document.querySelector("#export-engine-note"),
  exportModeRow: document.querySelector("#export-mode-row"),
  exportMode: document.querySelector("#export-mode"),
  exportModeGpuOption: document.querySelector("#export-mode-gpu-option"),
  exportQualityRow: document.querySelector("#export-quality-row"),
  exportQuality: document.querySelector("#export-quality"),
  exportVerification: document.querySelector("#export-verification"),
  exportActions: document.querySelector("#export-actions"),
  exportRunningActions: document.querySelector("#export-running-actions"),
  startExport: document.querySelector("#start-export"),
  cancelExport: document.querySelector("#cancel-export"),
  abortExport: document.querySelector("#abort-export"),
  exportResultActions: document.querySelector("#export-result-actions"),
  showExportFolder: document.querySelector("#show-export-folder"),
  openExportFile: document.querySelector("#open-export-file"),
  closeExport: document.querySelector("#close-export"),
  canvasLandscape: document.querySelector("#canvas-landscape"),
  canvasPortrait: document.querySelector("#canvas-portrait"),
  res1080: document.querySelector("#res-1080"),
  res1440: document.querySelector("#res-1440"),
  fps30: document.querySelector("#fps-30"),
  fps60: document.querySelector("#fps-60"),
  transformFit: document.querySelector("#transform-fit"),
  transformFill: document.querySelector("#transform-fill"),
  transformCrop: document.querySelector("#transform-crop"),
  transformMask: document.querySelector("#transform-mask"),
  transformBeauty: document.querySelector("#transform-beauty"),
  transformColor: document.querySelector("#transform-color"),
  clipFx: document.querySelector("#clip-fx"),
  clipTransition: document.querySelector("#clip-transition"),
  transitionDialog: document.querySelector("#transition-dialog"),
  transitionForm: document.querySelector("#transition-form"),
  transitionPresets: document.querySelector("#transition-presets"),
  transitionDuration: document.querySelector("#transition-duration"),
  transitionDurationValue: document.querySelector("#transition-duration-value"),
  closeTransitionDialog: document.querySelector("#close-transition-dialog"),
  cancelTransition: document.querySelector("#cancel-transition"),
  transformReset: document.querySelector("#transform-reset"),
  transformBox: document.querySelector("#transform-box"),
  cropDialog: document.querySelector("#crop-dialog"),
  cropForm: document.querySelector("#crop-form"),
  cropEditor: document.querySelector("#crop-editor"),
  cropEditorBox: document.querySelector("#crop-editor-box"),
  cropLeft: document.querySelector("#crop-left"),
  cropRight: document.querySelector("#crop-right"),
  cropTop: document.querySelector("#crop-top"),
  cropBottom: document.querySelector("#crop-bottom"),
  closeCropDialog: document.querySelector("#close-crop-dialog"),
  cancelCrop: document.querySelector("#cancel-crop"),
  resetCrop: document.querySelector("#reset-crop"),
  colorDialog: document.querySelector("#color-dialog"),
  colorForm: document.querySelector("#color-form"),
  colorExposure: document.querySelector("#color-exposure"),
  colorExposureValue: document.querySelector("#color-exposure-value"),
  colorBrightness: document.querySelector("#color-brightness"),
  colorBrightnessValue: document.querySelector("#color-brightness-value"),
  colorContrast: document.querySelector("#color-contrast"),
  colorContrastValue: document.querySelector("#color-contrast-value"),
  colorHighlights: document.querySelector("#color-highlights"),
  colorHighlightsValue: document.querySelector("#color-highlights-value"),
  colorShadows: document.querySelector("#color-shadows"),
  colorShadowsValue: document.querySelector("#color-shadows-value"),
  colorSaturation: document.querySelector("#color-saturation"),
  colorSaturationValue: document.querySelector("#color-saturation-value"),
  colorVibrance: document.querySelector("#color-vibrance"),
  colorVibranceValue: document.querySelector("#color-vibrance-value"),
  colorWarmth: document.querySelector("#color-warmth"),
  colorWarmthValue: document.querySelector("#color-warmth-value"),
  colorSharpen: document.querySelector("#color-sharpen"),
  colorSharpenValue: document.querySelector("#color-sharpen-value"),
  colorVignette: document.querySelector("#color-vignette"),
  colorVignetteValue: document.querySelector("#color-vignette-value"),
  closeColorDialog: document.querySelector("#close-color-dialog"),
  cancelColor: document.querySelector("#cancel-color"),
  resetColor: document.querySelector("#reset-color"),
  maskDialog: document.querySelector("#mask-dialog"),
  maskForm: document.querySelector("#mask-form"),
  maskEditor: document.querySelector("#mask-editor"),
  maskEditorSvg: document.querySelector("#mask-editor-svg"),
  maskEditorHandles: document.querySelector("#mask-editor-handles"),
  maskModeButtons: document.querySelector("#mask-mode-buttons"),
  maskHelpText: document.querySelector("#mask-help-text"),
  maskPointActions: document.querySelector("#mask-point-actions"),
  maskUndoPoint: document.querySelector("#mask-undo-point"),
  maskClearPoints: document.querySelector("#mask-clear-points"),
  maskEllipseControls: document.querySelector("#mask-ellipse-controls"),
  maskEnabled: document.querySelector("#mask-enabled"),
  maskInvert: document.querySelector("#mask-invert"),
  maskFeather: document.querySelector("#mask-feather"),
  maskFeatherValue: document.querySelector("#mask-feather-value"),
  maskX: document.querySelector("#mask-x"),
  maskXValue: document.querySelector("#mask-x-value"),
  maskY: document.querySelector("#mask-y"),
  maskYValue: document.querySelector("#mask-y-value"),
  maskWidth: document.querySelector("#mask-width"),
  maskWidthValue: document.querySelector("#mask-width-value"),
  maskHeight: document.querySelector("#mask-height"),
  maskHeightValue: document.querySelector("#mask-height-value"),
  closeMaskDialog: document.querySelector("#close-mask-dialog"),
  cancelMask: document.querySelector("#cancel-mask"),
  resetMask: document.querySelector("#reset-mask"),
  beautyDialog: document.querySelector("#beauty-dialog"),
  beautyForm: document.querySelector("#beauty-form"),
  beautyEnabled: document.querySelector("#beauty-enabled"),
  beautySlim: document.querySelector("#beauty-slim"),
  beautySlimValue: document.querySelector("#beauty-slim-value"),
  beautyBrighten: document.querySelector("#beauty-brighten"),
  beautyBrightenValue: document.querySelector("#beauty-brighten-value"),
  beautySmooth: document.querySelector("#beauty-smooth"),
  beautySmoothValue: document.querySelector("#beauty-smooth-value"),
  beautyStatus: document.querySelector("#beauty-status"),
  closeBeautyDialog: document.querySelector("#close-beauty-dialog"),
  cancelBeauty: document.querySelector("#cancel-beauty"),
  resetBeauty: document.querySelector("#reset-beauty"),
  fxDialog: document.querySelector("#fx-dialog"),
  fxForm: document.querySelector("#fx-form"),
  fxSpeedRow: document.querySelector("#fx-speed-row"),
  fxSpeed: document.querySelector("#fx-speed"),
  fxSpeedValue: document.querySelector("#fx-speed-value"),
  fxSpeedPresets: document.querySelector("#fx-speed-presets"),
  fxPitchRow: document.querySelector("#fx-pitch-row"),
  fxPitch: document.querySelector("#fx-pitch"),
  fxPitchValue: document.querySelector("#fx-pitch-value"),
  fxPitchPresets: document.querySelector("#fx-pitch-presets"),
  fxEqSection: document.querySelector("#fx-eq-section"),
  fxEqPresets: document.querySelector("#fx-eq-presets"),
  fxEqBass: document.querySelector("#fx-eq-bass"),
  fxEqBassValue: document.querySelector("#fx-eq-bass-value"),
  fxEqMid: document.querySelector("#fx-eq-mid"),
  fxEqMidValue: document.querySelector("#fx-eq-mid-value"),
  fxEqTreble: document.querySelector("#fx-eq-treble"),
  fxEqTrebleValue: document.querySelector("#fx-eq-treble-value"),
  fxEqHighpass: document.querySelector("#fx-eq-highpass"),
  fxFadeIn: document.querySelector("#fx-fade-in"),
  fxFadeInValue: document.querySelector("#fx-fade-in-value"),
  fxFadeOut: document.querySelector("#fx-fade-out"),
  fxFadeOutValue: document.querySelector("#fx-fade-out-value"),
  closeFxDialog: document.querySelector("#close-fx-dialog"),
  cancelFx: document.querySelector("#cancel-fx"),
  resetFx: document.querySelector("#reset-fx"),
  addMedia: document.querySelector("#add-media"),
  mediaPanel: document.querySelector(".media-panel"),
  addToTimeline: document.querySelector("#add-to-timeline"),
  addText: document.querySelector("#add-text"),
  importSrt: document.querySelector("#import-srt"),
  editText: document.querySelector("#edit-text"),
  addTextKeyframe: document.querySelector("#add-text-keyframe"),
  clearTextKeyframes: document.querySelector("#clear-text-keyframes"),
  addMediaKeyframe: document.querySelector("#add-media-keyframe"),
  clearMediaKeyframes: document.querySelector("#clear-media-keyframes"),
  addBlur: document.querySelector("#add-blur"),
  editBlur: document.querySelector("#edit-blur"),
  addTrack: document.querySelector("#add-track"),
  assetCount: document.querySelector("#asset-count"),
  assetList: document.querySelector("#asset-list"),
  emptyAssets: document.querySelector("#empty-assets"),
  selectedName: document.querySelector("#selected-name"),
  viewport: document.querySelector("#preview-viewport"),
  previewFullscreen: document.querySelector("#preview-fullscreen"),
  previewStage: document.querySelector("#preview-stage"),
  compositionSurface: document.querySelector("#composition-surface"),
  overlayStage: document.querySelector("#overlay-stage"),
  previewEmpty: document.querySelector("#preview-empty"),
  transitionPrevCanvas: document.querySelector("#transition-prev-canvas"),
  video: document.querySelector("#video-preview"),
  audio: document.querySelector("#audio-preview"),
  image: document.querySelector("#image-preview"),
  beautyCanvas: document.querySelector("#beauty-canvas"),
  vignetteOverlay: document.querySelector("#vignette-overlay"),
  colorFilterDefs: document.querySelector("#color-filter-defs"),
  play: document.querySelector("#play-toggle"),
  seek: document.querySelector("#seek"),
  currentTime: document.querySelector("#current-time"),
  duration: document.querySelector("#duration"),
  detachAudio: document.querySelector("#detach-audio"),
  muteAudio: document.querySelector("#mute-audio"),
  audioVolume: document.querySelector("#audio-volume"),
  audioVolumeValue: document.querySelector("#audio-volume-value"),
  resetAudio: document.querySelector("#reset-audio"),
  zoomOut: document.querySelector("#zoom-out"),
  zoomFit: document.querySelector("#zoom-fit"),
  zoomIn: document.querySelector("#zoom-in"),
  zoomValue: document.querySelector("#zoom-value"),
  splitClip: document.querySelector("#split-clip"),
  deleteClip: document.querySelector("#delete-clip"),
  timelineZoom: document.querySelector("#timeline-zoom"),
  timelineTimecode: document.querySelector("#timeline-timecode"),
  editorArea: document.querySelector(".editor-area"),
  timelineResizer: document.querySelector("#timeline-resizer"),
  timelineScroll: document.querySelector("#timeline-scroll"),
  fullscreenControls: document.querySelector("#fullscreen-controls"),
  fullscreenPlay: document.querySelector("#fullscreen-play"),
  fullscreenTime: document.querySelector("#fullscreen-time"),
  fullscreenProgress: document.querySelector("#fullscreen-progress"),
  fullscreenDuration: document.querySelector("#fullscreen-duration"),
  timelineContent: document.querySelector("#timeline-content"),
  timelineRuler: document.querySelector("#timeline-ruler"),
  trackLabelList: document.querySelector("#track-label-list"),
  trackLanes: document.querySelector("#track-lanes"),
  playhead: document.querySelector("#playhead"),
  timelineDropIndicator: document.querySelector("#timeline-drop-indicator"),
  timelineMarquee: document.querySelector("#timeline-marquee"),
  textDialog: document.querySelector("#text-dialog"),
  textForm: document.querySelector("#text-form"),
  textDialogTitle: document.querySelector("#text-dialog-title"),
  textValue: document.querySelector("#text-value"),
  textDuration: document.querySelector("#text-duration"),
  textSize: document.querySelector("#text-size"),
  textColor: document.querySelector("#text-color"),
  textFont: document.querySelector("#text-font"),
  textAlign: document.querySelector("#text-align"),
  textLineSpacing: document.querySelector("#text-line-spacing"),
  textOutlineWidth: document.querySelector("#text-outline-width"),
  textOutlineColor: document.querySelector("#text-outline-color"),
  textBold: document.querySelector("#text-bold"),
  textItalic: document.querySelector("#text-italic"),
  textShadow: document.querySelector("#text-shadow"),
  textBgBox: document.querySelector("#text-bg-box"),
  textApplyTrackRow: document.querySelector("#text-apply-track-row"),
  textApplyTrack: document.querySelector("#text-apply-track"),
  textApplyTrackLabel: document.querySelector("#text-apply-track-label"),
  closeTextDialog: document.querySelector("#close-text-dialog"),
  cancelText: document.querySelector("#cancel-text"),
  blurDialog: document.querySelector("#blur-dialog"),
  blurForm: document.querySelector("#blur-form"),
  blurDialogTitle: document.querySelector("#blur-dialog-title"),
  blurDuration: document.querySelector("#blur-duration"),
  blurStrength: document.querySelector("#blur-strength"),
  blurStrengthValue: document.querySelector("#blur-strength-value"),
  blurWidth: document.querySelector("#blur-width"),
  blurHeight: document.querySelector("#blur-height"),
  blurKeyframesStatus: document.querySelector("#blur-keyframes-status"),
  clearBlurKeyframes: document.querySelector("#clear-blur-keyframes"),
  closeBlurDialog: document.querySelector("#close-blur-dialog"),
  cancelBlur: document.querySelector("#cancel-blur"),
  resetBlur: document.querySelector("#reset-blur"),
};

const state = {
  assets: [],
  selectedPath: null,
  loadedAssetPath: null,
  pendingVideoSeek: null,
  zoom: 1,
  panX: 0,
  panY: 0,
  draggingPreview: false,
  pointerX: 0,
  pointerY: 0,
  clips: [],
  tracks: [{ id: "v1", name: "V1", kind: "video" }],
  activeTrackId: "v1",
  selectedClipId: null,
  selectedClipIds: new Set(),
  playhead: 0,
  pixelsPerSecond: 90,
  timelineDrag: null,
  marqueeDrag: null,
  trackDrag: null,
  assetDragPath: null,
  suppressTrackClick: false,
  timelineResizeDrag: null,
  timelineSnapEnabled: true,
  timelinePreview: false,
  baseClipId: null,
  compositionSignature: "",
  textDialogMode: "add",
  textDrag: null,
  blurDialogMode: "add",
  blurOriginal: null,
  blurAddedTrackId: null,
  blurDrag: null,
  history: null,
  savedHistoryPresent: null,
  projectBaseName: "Untitled project",
  lastDirtyFlag: false,
  clipboard: null,
  statusTimer: null,
  exportInProgress: false,
  exportCanceled: false,
  exportStartTime: 0,
  lastExportPath: null,
  gpuEncoder: undefined,
  canvas: null,
  fps: null,
  mediaTransformDrag: null,
  cropOriginal: null,
  cropHandleDrag: null,
  textResizeDrag: null,
  colorOriginal: null,
  maskOriginal: null,
  maskShapeMode: "polygon",
  maskPointDrag: null,
  beautyOriginal: null,
  fxOriginal: null,
  beautyPreviewBusy: false,
  beautyPreviewFaces: null,
  beautyPreviewClipId: null,
  beautyPreviewFrameCount: 0,
  fxEqPreset: "flat",
  compoundStack: [],
  transitionOriginal: null,
  transitionSelectedType: "none",
};

function activeMediaElement() {
  if (elements.video.classList.contains("visible")) return elements.video;
  if (elements.image.classList.contains("visible")) return elements.image;
  return null;
}

function selectedAsset() {
  return (
    state.assets.find((asset) => asset.path === state.selectedPath) || null
  );
}

function selectedClip() {
  return state.clips.find((clip) => clip.id === state.selectedClipId) || null;
}

function selectedClipsList() {
  const ids = new Set(state.selectedClipIds);
  if (state.selectedClipId) ids.add(state.selectedClipId);
  if (ids.size === 0) return [];
  return state.clips.filter((clip) => ids.has(clip.id));
}

function selectedMediaClips() {
  return selectedClipsList().filter((clip) =>
    ["video", "image"].includes(clip.type),
  );
}

function selectedColorTargetClips() {
  return selectedClipsList().filter((clip) => {
    if (["video", "image"].includes(clip.type)) return true;
    if (clip.type === "compound") {
      return Timeline.flattenClips([clip]).some((c) =>
        ["video", "image"].includes(c.type),
      );
    }
    return false;
  });
}

function selectedFxClips() {
  return selectedClipsList().filter((clip) => clip.type !== "blur");
}

function isClipSelected(clipId) {
  return clipId === state.selectedClipId || state.selectedClipIds.has(clipId);
}

function setSingleSelectedClip(clipId) {
  state.selectedClipId = clipId || null;
  state.selectedClipIds = clipId ? new Set([clipId]) : new Set();
}

function clearSelectedClips() {
  state.selectedClipId = null;
  state.selectedClipIds = new Set();
}

function selectAllClips() {
  if (state.clips.length === 0) return;
  state.selectedClipIds = new Set(state.clips.map((clip) => clip.id));
  state.selectedClipId = state.clips[0].id;
  state.timelinePreview = true;
  renderTimeline();
  updateTimelineControls();
  showStatus(`Selected all ${state.clips.length} clips`);
}

function assetForClip(clip) {
  return state.assets.find((asset) => asset.path === clip?.assetPath) || null;
}

function trackOrder(trackId) {
  return state.tracks.findIndex((track) => track.id === trackId);
}

function trackKind(trackId) {
  const track = state.tracks.find((candidate) => candidate.id === trackId);
  return track?.kind === "audio" || trackId?.toLowerCase().startsWith("a")
    ? "audio"
    : "video";
}

function trackNumber(trackId) {
  const match = String(trackId || "").match(/\d+$/);
  return match ? Number(match[0]) : 0;
}

function hasClipsOnTrack(trackId) {
  return state.clips.some((clip) => clip.trackId === trackId);
}

function canDeleteTrack(track) {
  return Boolean(track) && track.id !== "v1" && !hasClipsOnTrack(track.id);
}

function isOverlayTrack(track) {
  return Boolean(track) && trackKind(track.id) === "video" && track.id !== "v1";
}

function ensureAudioTrack() {
  let track = state.tracks.find(
    (candidate) => trackKind(candidate.id) === "audio",
  );
  if (track) return track;
  const number =
    state.tracks.filter((candidate) => trackKind(candidate.id) === "audio")
      .length + 1;
  track = { id: `a${number}`, name: `A${number}`, kind: "audio" };
  state.tracks.push(track);
  return track;
}

function targetAudioTrackName() {
  return (
    state.tracks.find((candidate) => trackKind(candidate.id) === "audio")
      ?.name || "A1"
  );
}

function targetVideoTrack() {
  const active = state.tracks.find(
    (track) =>
      track.id === state.activeTrackId && trackKind(track.id) === "video",
  );
  return (
    active ||
    state.tracks.find((track) => trackKind(track.id) === "video") ||
    null
  );
}

function findFlattenedClipById(clipId) {
  if (!clipId) return null;
  const direct = state.clips.find((c) => c.id === clipId);
  if (direct && direct.type !== "compound") return direct;
  return Timeline.flattenClips(state.clips).find((c) => c.id === clipId) || null;
}

function clipsAtPlayhead() {
  return Timeline.findClipsAt(
    Timeline.flattenClips(state.clips),
    state.playhead,
  ).sort((a, b) => trackOrder(a.trackId) - trackOrder(b.trackId));
}

function topClipAtPlayhead() {
  return (
    clipsAtPlayhead()
      .filter((clip) => ["video", "image"].includes(clip.type))
      .at(-1) || null
  );
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function buildCanvas(orientation, resolution = 1080) {
  const portrait = orientation === "portrait";
  const res = Number(resolution) === 1440 ? 1440 : 1080;
  if (portrait) {
    return {
      orientation: "portrait",
      resolution: res,
      width: res,
      height: res === 1440 ? 2560 : 1920,
      aspectRatio: "9:16",
    };
  }
  return {
    orientation: "landscape",
    resolution: res,
    width: res === 1440 ? 2560 : 1920,
    height: res,
    aspectRatio: "16:9",
  };
}

function currentCanvas() {
  if (!state.canvas) return buildCanvas("landscape", 1080);
  const res =
    Number(state.canvas.resolution) === 1440 ||
    state.canvas.width === 2560 ||
    state.canvas.height === 2560
      ? 1440
      : 1080;
  return buildCanvas(state.canvas.orientation, res);
}

function updateCanvasSurface() {
  const canvas = currentCanvas();
  const isFullscreen = document.fullscreenElement === elements.viewport;
  const availableWidth = isFullscreen
    ? window.innerWidth
    : Math.max(1, elements.viewport.clientWidth - 48);
  const availableHeight = isFullscreen
    ? window.innerHeight
    : Math.max(1, elements.viewport.clientHeight - 38);
  const ratio = canvas.width / canvas.height;
  let width = availableWidth;
  let height = width / ratio;
  if (height > availableHeight) {
    height = availableHeight;
    width = height * ratio;
  }
  elements.previewStage.style.width = `${Math.round(width)}px`;
  elements.previewStage.style.height = `${Math.round(height)}px`;
  elements.canvasLandscape.classList.toggle(
    "active",
    canvas.orientation === "landscape",
  );
  elements.canvasPortrait.classList.toggle(
    "active",
    canvas.orientation === "portrait",
  );
  elements.res1080.classList.toggle("active", canvas.resolution === 1080);
  elements.res1440.classList.toggle("active", canvas.resolution === 1440);
  renderTransformBox();
}

function setCanvas(orientation, options = {}) {
  const res = currentCanvas().resolution;
  state.canvas = buildCanvas(orientation, res);
  updateCanvasSurface();
  updateFpsButtons();
  if (state.timelinePreview) renderComposition();
  if (options.record !== false) commitEdit();
  if (options.detected) {
    showStatus(
      `Canvas detected: ${orientation === "portrait" ? "Portrait 9:16" : "Landscape 16:9"}`,
    );
  }
}

function setResolution(resolution, options = {}) {
  const orientation = currentCanvas().orientation;
  state.canvas = buildCanvas(orientation, resolution);
  updateCanvasSurface();
  if (state.timelinePreview) renderComposition();
  if (options.record !== false) commitEdit();
}

function currentFps() {
  return state.fps === 60 ? 60 : 30;
}

function updateFpsButtons() {
  const fps = currentFps();
  elements.fps30.classList.toggle("active", fps === 30);
  elements.fps60.classList.toggle("active", fps === 60);
}

function setFps(nextFps, options = {}) {
  state.fps = Number(nextFps) === 60 ? 60 : 30;
  updateFpsButtons();
  if (options.record !== false) commitEdit();
  if (options.detected) {
    showStatus(`Frame rate detected: ${state.fps}fps`);
  }
}

function detectFpsFromAsset(asset, record = true) {
  if (state.fps || asset?.type !== "video" || !Number.isFinite(asset?.fps)) {
    return false;
  }
  setFps(asset.fps > 45 ? 60 : 30, { record, detected: true });
  return true;
}

function detectCanvasFromAsset(asset, record = true) {
  if (state.canvas || !asset?.width || !asset?.height) return false;
  setCanvas(asset.height > asset.width ? "portrait" : "landscape", {
    record,
    detected: true,
  });
  return true;
}

function captureEditingState() {
  return {
    assets: state.assets,
    tracks: state.tracks,
    clips: state.clips,
    activeTrackId: state.activeTrackId,
    selectedPath: state.selectedPath,
    selectedClipId: state.selectedClipId,
    playhead: state.playhead,
    pixelsPerSecond: state.pixelsPerSecond,
    timelinePreview: state.timelinePreview,
    canvas: state.canvas,
    fps: state.fps,
  };
}

function updateDirtyState() {
  const dirty = Boolean(
    state.history &&
      state.history.present !== state.savedHistoryPresent &&
      (state.assets.length > 0 || state.clips.length > 0),
  );
  elements.projectName.textContent = dirty
    ? `${state.projectBaseName} *`
    : state.projectBaseName;
  if (dirty !== state.lastDirtyFlag) {
    state.lastDirtyFlag = dirty;
    window.anonEditor.setDirty?.(dirty);
  }
}

function updateEditControls() {
  elements.undo.disabled = !state.history || !History.canUndo(state.history);
  elements.redo.disabled = !state.history || !History.canRedo(state.history);
  elements.copyClip.disabled = selectedClipsList().length === 0;
  elements.pasteClip.disabled = !state.clipboard;
  const selAll = selectedClipsList();
  elements.compoundClips.disabled = selAll.length < 2;
  const hasCompoundSelected = selAll.some((c) => c.type === "compound");
  elements.unpackCompound.hidden = !hasCompoundSelected;
  elements.unpackCompound.disabled = !hasCompoundSelected;
  elements.compoundBreadcrumb.hidden = state.compoundStack.length === 0;
  if (state.compoundStack.length > 0) {
    const top = state.compoundStack[state.compoundStack.length - 1];
    elements.compoundBreadcrumbLabel.textContent = `Isi Compound: ${top.compoundName}`;
  }
  elements.exportVideo.disabled =
    state.clips.length === 0 || state.exportInProgress;
  updateDirtyState();
}

function commitEdit() {
  if (!state.history) {
    state.history = History.create(captureEditingState());
  } else {
    state.history = History.commit(state.history, captureEditingState());
  }
  updateEditControls();
}

function restoreEditingState(snapshot) {
  elements.video.pause();
  pauseOverlayVideos();
  state.assets = structuredClone(snapshot.assets);
  state.tracks = structuredClone(snapshot.tracks);
  state.clips = structuredClone(snapshot.clips);
  state.activeTrackId = snapshot.activeTrackId;
  state.selectedPath = snapshot.selectedPath;
  state.selectedClipId = snapshot.selectedClipId;
  state.selectedClipIds = snapshot.selectedClipId
    ? new Set([snapshot.selectedClipId])
    : new Set();
  state.playhead = snapshot.playhead;
  state.pixelsPerSecond = snapshot.pixelsPerSecond;
  state.timelinePreview = snapshot.timelinePreview;
  state.canvas = structuredClone(snapshot.canvas);
  state.fps = snapshot.fps ?? null;
  state.loadedAssetPath = null;
  state.baseClipId = null;
  state.compositionSignature = "";
  state.pendingVideoSeek = null;
  state.blurOriginal = null;
  state.blurAddedTrackId = null;
  state.blurDrag = null;
  state.colorOriginal = null;
  elements.video.removeAttribute("src");
  elements.audio.removeAttribute("src");
  elements.image.removeAttribute("src");
  elements.video.classList.remove("visible");
  elements.audio.classList.remove("visible");
  elements.image.classList.remove("visible");
  elements.overlayStage.replaceChildren();
  elements.timelineZoom.value = String(state.pixelsPerSecond);
  updateCanvasSurface();
  updateFpsButtons();

  renderAssets();
  renderTimeline();
  if (state.timelinePreview) {
    renderComposition();
  } else {
    const asset = selectedAsset();
    if (asset && !asset.missing) selectAsset(asset, { keepView: true });
    else {
      elements.previewEmpty.classList.remove("hidden");
      elements.selectedName.textContent = "Nothing selected";
      elements.play.disabled = true;
      elements.seek.disabled = true;
    }
  }
  updateEditControls();
}

function undoEdit() {
  if (!state.history) return;
  const next = History.undo(state.history);
  if (next === state.history) return;
  state.history = next;
  restoreEditingState(state.history.present);
}

function redoEdit() {
  if (!state.history) return;
  const next = History.redo(state.history);
  if (next === state.history) return;
  state.history = next;
  restoreEditingState(state.history.present);
}

function showStatus(message, error = false) {
  clearTimeout(state.statusTimer);
  elements.appStatus.textContent = message;
  elements.appStatus.classList.toggle("error", error);
  elements.appStatus.classList.add("visible");
  state.statusTimer = setTimeout(() => {
    elements.appStatus.classList.remove("visible");
  }, 3200);
}

function projectPayload() {
  const canvas = currentCanvas();
  return {
    format: "anon-editor-project",
    version: 1,
    assets: state.assets.map(
      ({ path, name, type, duration, width, height, fps, hasAudio }) => ({
        path,
        name,
        type,
        duration,
        width,
        height,
        fps,
        hasAudio,
      }),
    ),
    tracks: structuredClone(state.tracks),
    clips: state.clips,
    activeTrackId: state.activeTrackId,
    playhead: state.playhead,
    pixelsPerSecond: state.pixelsPerSecond,
    fps: currentFps(),
    canvas,
  };
}

async function saveProject() {
  while (state.compoundStack.length > 0) exitCompoundClip(false);
  try {
    const result = await window.anonEditor.saveProject(projectPayload());
    if (!result) return;
    state.projectBaseName = result.name;
    state.savedHistoryPresent = state.history?.present ?? null;
    updateDirtyState();
    showStatus(`Project saved: ${result.name}`);
  } catch (error) {
    showStatus(`Could not save project: ${error.message}`, true);
  }
}

function applyOpenedProject(result) {
  if (!result) return;
  const project = result.project;
  state.assets = project.assets;
  state.tracks = project.tracks;
  state.clips = project.clips;
  state.activeTrackId = project.activeTrackId;
  state.playhead = project.playhead;
  state.pixelsPerSecond = project.pixelsPerSecond;
  state.canvas = project.canvas;
  state.fps = project.fps === 60 ? 60 : 30;
  state.selectedPath = project.assets[0]?.path || null;
  state.selectedClipId = null;
  state.timelinePreview = project.clips.length > 0;
  state.loadedAssetPath = null;
  state.baseClipId = null;
  state.compositionSignature = "";
  state.pendingVideoSeek = null;
  elements.timelineZoom.value = String(state.pixelsPerSecond);
  state.projectBaseName = result.name;
  state.history = History.create(captureEditingState());
  state.savedHistoryPresent = state.history.present;
  restoreEditingState(state.history.present);
  const missing = result.missingPaths.length;
  showStatus(
    missing
      ? `Project opened with ${missing} missing media file${missing === 1 ? "" : "s"}`
      : `Project opened: ${result.name}`,
    missing > 0,
  );
}

async function openProject() {
  try {
    const result = await window.anonEditor.openProject();
    applyOpenedProject(result);
  } catch (error) {
    showStatus(`Could not open project: ${error.message}`, true);
  }
}

async function newProject() {
  if (
    (state.assets.length > 0 || state.clips.length > 0) &&
    !confirm("Discard the current project and start a new one?")
  ) {
    return;
  }
  try {
    await window.anonEditor.newProject();
  } catch {
    // Local reset still works if the main process cannot clear its project path.
  }
  elements.video.pause();
  pauseOverlayVideos();
  state.assets = [];
  state.selectedPath = null;
  state.loadedAssetPath = null;
  state.pendingVideoSeek = null;
  state.zoom = 1;
  state.panX = 0;
  state.panY = 0;
  state.clips = [];
  state.tracks = [{ id: "v1", name: "V1", kind: "video" }];
  state.activeTrackId = "v1";
  state.selectedClipId = null;
  state.playhead = 0;
  state.pixelsPerSecond = 90;
  state.timelineSnapEnabled = true;
  state.timelinePreview = false;
  state.baseClipId = null;
  state.compositionSignature = "";
  state.blurOriginal = null;
  state.blurAddedTrackId = null;
  state.blurDrag = null;
  state.colorOriginal = null;
  state.clipboard = null;
  state.exportInProgress = false;
  state.lastExportPath = null;
  state.canvas = null;
  state.fps = null;
  state.projectBaseName = "Untitled project";
  elements.timelineZoom.value = String(state.pixelsPerSecond);
  elements.video.removeAttribute("src");
  elements.audio.removeAttribute("src");
  elements.image.removeAttribute("src");
  elements.video.classList.remove("visible");
  elements.audio.classList.remove("visible");
  elements.image.classList.remove("visible");
  elements.overlayStage.replaceChildren();
  elements.previewEmpty.classList.remove("hidden");
  elements.selectedName.textContent = "Nothing selected";
  elements.play.disabled = true;
  elements.seek.disabled = true;
  elements.seek.value = "0";
  elements.currentTime.textContent = "00:00";
  elements.duration.textContent = "00:00";
  resetView();
  updateCanvasSurface();
  updateFpsButtons();
  renderAssets();
  renderTimeline();
  state.history = History.create(captureEditingState());
  state.savedHistoryPresent = state.history.present;
  updateEditControls();
  showStatus("New project ready");
}

function updateExportEngineNote() {
  const mode = elements.exportMode.value;
  if (mode === "gpu" && state.gpuEncoder) {
    elements.exportEngineNote.textContent = `${state.gpuEncoder.label} Fast Export — metadata cleared, NOT full hardware-anonymous`;
    elements.exportEngineNote.classList.add("gpu-mode");
  } else {
    elements.exportEngineNote.textContent =
      "CPU render (libx264) — hardware-free full anonymity";
    elements.exportEngineNote.classList.remove("gpu-mode");
  }
}

async function ensureGpuDetection() {
  if (state.gpuEncoder !== undefined) return;
  try {
    state.gpuEncoder = await window.anonEditor.detectGpu();
  } catch {
    state.gpuEncoder = null;
  }
  if (state.gpuEncoder) {
    elements.exportModeGpuOption.disabled = false;
    elements.exportModeGpuOption.textContent = `${state.gpuEncoder.label} — Fast Export (Non-Full Anonymous)`;
  } else {
    elements.exportModeGpuOption.disabled = true;
    elements.exportModeGpuOption.textContent =
      "GPU — Fast Export (no supported GPU detected)";
    if (elements.exportMode.value === "gpu") elements.exportMode.value = "cpu";
  }
  updateExportEngineNote();
}

function prepareExportDialog() {
  while (state.compoundStack.length > 0) exitCompoundClip(false);
  if (state.exportInProgress || state.clips.length === 0) return;
  const canvas = currentCanvas();
  const fps = currentFps();
  state.lastExportPath = null;
  // Always default to CPU Full Anonymous so user never exports GPU by mistake
  elements.exportMode.value = "cpu";
  updateExportEngineNote();
  ensureGpuDetection();
  elements.exportTitle.textContent = `Export ${canvas.resolution}p ${fps}fps MP4`;
  elements.exportProgress.value = 0;
  elements.exportProgress.hidden = false;
  elements.exportStage.textContent =
    "Choose render engine & quality. Output stays MP4 with zero metadata.";
  elements.exportModeRow.hidden = false;
  elements.exportQualityRow.hidden = false;
  elements.exportVerification.textContent = "";
  elements.exportVerification.classList.remove("error", "verified");
  elements.exportActions.hidden = false;
  elements.exportRunningActions.hidden = true;
  elements.abortExport.disabled = false;
  elements.exportResultActions.hidden = true;
  elements.showExportFolder.hidden = false;
  elements.openExportFile.hidden = false;
  elements.startExport.disabled = false;
  elements.cancelExport.disabled = false;
  if (!elements.exportDialog.open) elements.exportDialog.showModal();
}

async function canvasToBytes(canvas, type, quality) {
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Frame encode failed"))),
      type,
      quality,
    );
  });
  return new Uint8Array(await blob.arrayBuffer());
}

async function waitForSeek(video, targetTime) {
  if (Math.abs(video.currentTime - targetTime) < 0.001 && video.readyState >= 2) {
    return;
  }
  await new Promise((resolve, reject) => {
    const onSeeked = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("Could not seek video for Face Beauty pass"));
    };
    const cleanup = () => {
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onError);
    };
    video.addEventListener("seeked", onSeeked, { once: true });
    video.addEventListener("error", onError, { once: true });
    video.currentTime = targetTime;
  });
}

async function runFaceBeautyExportPass(payload, fps) {
  const beautyClips = Timeline.flattenClips(payload.clips).filter(
    (clip) =>
      ["video", "image"].includes(clip.type) &&
      window.FaceBeauty?.isActive(clip.faceBeauty),
  );
  if (beautyClips.length === 0) return null;

  await window.anonEditor.beautyBeginSession();
  const overrides = {};
  const workCanvas = document.createElement("canvas");

  for (let idx = 0; idx < beautyClips.length; idx += 1) {
    if (state.exportCanceled) return { canceled: true };
    const clip = beautyClips[idx];
    const asset = state.assets.find((a) => a.path === clip.assetPath);
    if (!asset?.url) continue;
    const beauty = Timeline.normalizeFaceBeauty(clip.faceBeauty);

    if (clip.type === "image") {
      elements.exportStage.textContent = `Applying Face Beauty (${idx + 1}/${beautyClips.length})…`;
      const img = new Image();
      img.src = asset.url;
      await img.decode();
      await window.FaceBeauty.processFrame(img, workCanvas, beauty);
      const png = await canvasToBytes(workCanvas, "image/png");
      overrides[clip.id] = await window.anonEditor.beautySaveImage(clip.id, png);
      continue;
    }

    const srcDur = Math.max(0.05, clip.sourceOut - clip.sourceIn);
    const canvas = currentCanvas();
    const info = await window.anonEditor.beautyStartVideo({
      clipId: clip.id,
      assetPath: asset.path,
      sourceIn: clip.sourceIn,
      srcLen: srcDur,
      fps,
      maxWidth: canvas.width,
      maxHeight: canvas.height,
      srcWidth: asset.width,
      srcHeight: asset.height,
      useHwDecode: elements.exportMode.value === "gpu",
    });

    const totalFrames = Math.max(1, info.totalFrames);
    // 15 Hz GPU face tracking (every 4 frames at 60fps, every 2 frames at 30fps)
    // while rendering every single frame at full 60fps/30fps lossless resolution!
    const detectInterval = fps === 60 ? 4 : 2;
    let lastFaces = null;
    let frameIndex = 0;
    const beautyStartMs = performance.now();
    let pendingRead = window.anonEditor.beautyReadFrame();

    while (true) {
      if (state.exportCanceled) {
        await window.anonEditor.beautyCleanupSession();
        return { canceled: true };
      }
      const frameBytes = await pendingRead;
      if (!frameBytes) break;

      // Overlap decoding next frame while GPU processes & pushes current frame
      pendingRead = window.anonEditor.beautyReadFrame();

      const reuse = lastFaces && frameIndex % detectInterval !== 0;
      const result = await window.FaceBeauty.processRgbaFrame(
        frameBytes,
        info.width,
        info.height,
        workCanvas,
        beauty,
        reuse ? lastFaces : null,
      );
      if (result.faces?.length > 0) lastFaces = result.faces;
      const ok = await window.anonEditor.beautyPushFrame(result.outBytes);
      if (!ok || state.exportCanceled) {
        await window.anonEditor.beautyCleanupSession();
        return { canceled: true };
      }

      frameIndex += 1;
      if (frameIndex % 4 === 0 || frameIndex >= totalFrames) {
        const pct = Math.min(100, Math.round((frameIndex / totalFrames) * 100));
        const elapsed = (performance.now() - beautyStartMs) / 1000;
        const eta =
          elapsed > 0.5 && frameIndex > 4
            ? ` · ETA ${formatEta((elapsed / frameIndex) * Math.max(0, totalFrames - frameIndex))}`
            : "";
        elements.exportProgress.value =
          ((idx + Math.min(1, frameIndex / totalFrames)) / beautyClips.length) *
          0.45;
        elements.exportStage.textContent = `Applying Face Beauty GPU (${idx + 1}/${beautyClips.length}) — ${pct}%${eta}`;
      }
    }
    overrides[clip.id] = await window.anonEditor.beautyEndVideo();
  }

  return { overrides };
}

async function exportTimeline() {
  if (state.exportInProgress || state.clips.length === 0) return;
  const canvas = currentCanvas();
  const fps = currentFps();
  state.exportInProgress = true;
  state.exportCanceled = false;
  state.exportStartTime = 0;
  updateEditControls();
  elements.exportTitle.textContent = `Rendering ${canvas.resolution}p ${fps}fps video`;
  elements.exportProgress.hidden = false;
  elements.exportProgress.value = 0;
  elements.exportStage.textContent = "Choose the output file…";
  elements.exportVerification.textContent = "";
  elements.exportVerification.classList.remove("error", "verified");
  elements.exportModeRow.hidden = true;
  elements.exportQualityRow.hidden = true;
  updateExportEngineNote();
  elements.exportActions.hidden = true;
  elements.exportRunningActions.hidden = false;
  elements.abortExport.disabled = false;
  elements.exportResultActions.hidden = true;
  if (!elements.exportDialog.open) elements.exportDialog.showModal();

  let usedBeautySession = false;
  try {
    const payload = projectPayload();
    const hasBeauty = Timeline.flattenClips(payload.clips).some(
      (clip) =>
        ["video", "image"].includes(clip.type) &&
        window.FaceBeauty?.isActive(clip.faceBeauty),
    );
    let outputPath = null;
    let beautyOverrides = null;
    if (hasBeauty) {
      outputPath = await window.anonEditor.pickExportOutput(payload);
      if (!outputPath) {
        elements.exportDialog.close();
        return;
      }
      usedBeautySession = true;
      const pass = await runFaceBeautyExportPass(payload, fps);
      if (pass?.canceled || state.exportCanceled) {
        elements.exportDialog.close();
        showStatus("Export canceled");
        return;
      }
      beautyOverrides = pass?.overrides || null;
      state.exportStartTime = 0;
    }

    const renderMode = elements.exportMode.value === "gpu" ? "gpu" : "cpu";
    const result = await window.anonEditor.exportVideo(payload, {
      quality: elements.exportQuality.value,
      renderMode,
      outputPath,
      beautyOverrides,
    });
    if (!result || result.canceled) {
      elements.exportDialog.close();
      if (result?.canceled) showStatus("Export canceled");
      return;
    }
    state.lastExportPath = result.output;
    elements.exportProgress.value = 1;
    const isGpu = result.renderMode === "gpu";
    elements.exportTitle.textContent = isGpu
      ? "Fast GPU export complete"
      : "Anonymous export complete";
    elements.exportStage.textContent = result.output;
    elements.exportVerification.classList.add("verified");
    const modePill = isGpu
      ? `<span class="verification-pill gpu-warn">${result.encoderLabel || "GPU"} · Fast mode (not hardware-anonymous)</span>`
      : `<span class="verification-pill privacy-pass">Full Anonymous (CPU verified)</span>`;
    elements.exportVerification.innerHTML = `
      <span class="verification-pill">Source metadata <strong>0</strong></span>
      <span class="verification-pill">Chapters <strong>0</strong></span>
      ${modePill}
      <span class="verification-preset">${canvas.resolution}p ${fps}fps · Preset: ${result.quality || elements.exportQuality.value}</span>
    `;
    elements.exportRunningActions.hidden = true;
    elements.exportResultActions.hidden = false;
    elements.showExportFolder.hidden = false;
    elements.openExportFile.hidden = false;
    showStatus(`${canvas.resolution}p ${fps}fps export completed and verified`);
  } catch (error) {
    if (state.exportCanceled || error?.canceled) {
      elements.exportDialog.close();
      showStatus("Export canceled");
      return;
    }
    elements.exportTitle.textContent = "Export blocked";
    elements.exportStage.textContent = "No output file was published.";
    elements.exportVerification.textContent = error.message;
    elements.exportVerification.classList.add("error");
    elements.exportVerification.classList.remove("verified");
    elements.exportRunningActions.hidden = true;
    elements.exportResultActions.hidden = false;
    elements.showExportFolder.hidden = true;
    elements.openExportFile.hidden = true;
  } finally {
    if (usedBeautySession) {
      window.anonEditor.beautyCleanupSession().catch(() => {});
    }
    state.exportInProgress = false;
    state.exportCanceled = false;
    elements.exportRunningActions.hidden = true;
    updateEditControls();
  }
}

function copySelectedClip() {
  const clips = selectedClipsList().sort((a, b) => a.start - b.start);
  if (clips.length === 0) return;
  state.clipboard = clips.map((clip) => structuredClone(clip));
  updateEditControls();
  showStatus(
    clips.length === 1 ? "Clip copied" : `${clips.length} clips copied`,
  );
}

function pasteClipboardClip() {
  if (!state.clipboard) return;
  const list = Array.isArray(state.clipboard)
    ? state.clipboard
    : [state.clipboard];
  if (list.length === 0) return;

  for (const item of list) {
    if (
      !["text", "blur"].includes(item.type) &&
      !state.assets.some((asset) => asset.path === item.assetPath)
    ) {
      showStatus("A copied clip's media is not available", true);
      return;
    }
  }

  const baseStart = Math.min(...list.map((c) => c.start));
  const newClips = [];
  for (const item of list) {
    const hasOriginalTrack = state.tracks.some((t) => t.id === item.trackId);
    const destination =
      list.length > 1 && hasOriginalTrack
        ? { id: item.trackId }
        : item.type === "audio"
          ? ensureAudioTrack()
          : targetVideoTrack();
    if (!destination) continue;
    newClips.push({
      ...structuredClone(item),
      id: crypto.randomUUID(),
      trackId: destination.id,
      start: Math.max(0, state.playhead + (item.start - baseStart)),
    });
  }
  if (newClips.length === 0) return;

  state.clips = [...state.clips, ...newClips];
  state.selectedClipId = newClips[0].id;
  state.selectedClipIds = new Set(newClips.map((c) => c.id));
  state.timelinePreview = true;
  renderTimeline();
  renderComposition();
  commitEdit();
  showStatus(
    newClips.length === 1
      ? `Clip pasted to ${newClips[0].trackId.toUpperCase()}`
      : `${newClips.length} clips pasted`,
  );
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const whole = Math.floor(seconds);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const remainder = whole % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function formatEta(seconds) {
  if (!Number.isFinite(seconds) || seconds < 1) return "< 1s";
  const rounded = Math.ceil(seconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  if (hours > 0) return `~${hours}h ${minutes}m`;
  if (minutes > 0) return `~${minutes}m ${secs}s`;
  return `~${secs}s`;
}

function formatTimelineTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00.00";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${remainder.toFixed(2).padStart(5, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${remainder.toFixed(2).padStart(5, "0")}`;
}

function applyTransform() {
  elements.previewStage.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
  elements.zoomValue.textContent = `${Math.round(state.zoom * 100)}%`;
}

function mediaFramePercent(clip) {
  const canvas = currentCanvas();
  const asset = assetForClip(clip);
  const transform = Timeline.normalizeTransform(clip.transform, clip.trackId);
  if (transform.fitMode === "fill" || !asset?.width || !asset?.height) {
    return { width: 100, height: 100 };
  }

  const assetRatio = asset.width / asset.height;
  const canvasRatio = canvas.width / canvas.height;
  if (assetRatio >= canvasRatio) {
    return { width: 100, height: (100 * canvasRatio) / assetRatio };
  }
  return { width: (100 * assetRatio) / canvasRatio, height: 100 };
}

const SVG_NS = "http://www.w3.org/2000/svg";
const colorFilterCache = new Map();
let colorFilterCounter = 0;

function ensureColorSvgFilter(color) {
  const key = JSON.stringify({
    e: color.exposure || 0,
    b: color.brightness,
    c: color.contrast,
    h: color.highlights || 0,
    sh: color.shadows || 0,
    s: color.saturation,
    v: color.vibrance || 0,
    w: color.warmth,
    sp: color.sharpen || 0,
  });
  const cachedId = colorFilterCache.get(key);
  if (cachedId) return cachedId;

  const defs = elements.colorFilterDefs;
  if (!defs) return null;

  if (colorFilterCache.size >= 64) {
    const oldestKey = colorFilterCache.keys().next().value;
    const oldestId = colorFilterCache.get(oldestKey);
    colorFilterCache.delete(oldestKey);
    const oldEl = defs.querySelector(`#${oldestId}`);
    if (oldEl) oldEl.remove();
  }

  colorFilterCounter += 1;
  const filterId = `anon-color-${colorFilterCounter}`;
  const filter = document.createElementNS(SVG_NS, "filter");
  filter.setAttribute("id", filterId);
  filter.setAttribute("color-interpolation-filters", "sRGB");
  filter.setAttribute("x", "0%");
  filter.setAttribute("y", "0%");
  filter.setAttribute("width", "100%");
  filter.setAttribute("height", "100%");

  const hasTone =
    Math.abs(color.exposure || 0) > 0.001 ||
    Math.abs(color.brightness) > 0.001 ||
    Math.abs(color.contrast - 100) > 0.001 ||
    Math.abs(color.highlights || 0) > 0.001 ||
    Math.abs(color.shadows || 0) > 0.001 ||
    Math.abs(color.warmth) > 0.001;

  if (hasTone) {
    const ct = document.createElementNS(SVG_NS, "feComponentTransfer");
    const tags = ["feFuncR", "feFuncG", "feFuncB"];
    for (let ch = 0; ch < 3; ch += 1) {
      const fn = document.createElementNS(SVG_NS, tags[ch]);
      fn.setAttribute("type", "table");
      const values = Timeline.colorChannelTable(color, ch, 65)
        .map((v) => v.toFixed(5))
        .join(" ");
      fn.setAttribute("tableValues", values);
      ct.append(fn);
    }
    filter.append(ct);
  }

  const m = Timeline.colorSaturationMatrix(color);
  if (m) {
    const cm = document.createElementNS(SVG_NS, "feColorMatrix");
    cm.setAttribute("type", "matrix");
    cm.setAttribute(
      "values",
      `${m[0].toFixed(5)} ${m[1].toFixed(5)} ${m[2].toFixed(5)} 0 0 ` +
        `${m[3].toFixed(5)} ${m[4].toFixed(5)} ${m[5].toFixed(5)} 0 0 ` +
        `${m[6].toFixed(5)} ${m[7].toFixed(5)} ${m[8].toFixed(5)} 0 0 ` +
        "0 0 0 1 0",
    );
    filter.append(cm);
  }

  const sharpen = color.sharpen || 0;
  if (sharpen > 0.001) {
    const k = (sharpen / 100) * 0.45;
    const center = 1 + 4 * k;
    const conv = document.createElementNS(SVG_NS, "feConvolveMatrix");
    conv.setAttribute("order", "3");
    conv.setAttribute("preserveAlpha", "true");
    conv.setAttribute("edgeMode", "duplicate");
    conv.setAttribute(
      "kernelMatrix",
      `0 ${(-k).toFixed(4)} 0 ${(-k).toFixed(4)} ${center.toFixed(4)} ${(-k).toFixed(4)} 0 ${(-k).toFixed(4)} 0`,
    );
    filter.append(conv);
  }

  defs.append(filter);
  colorFilterCache.set(key, filterId);
  return filterId;
}

function colorCssFilter(clip) {
  const color = Timeline.normalizeColorAdjustment(clip?.colorAdjustment);
  if (
    !Timeline.hasColorToneOrMatrix(color) &&
    (color.sharpen || 0) <= 0.001
  ) {
    return "none";
  }
  const filterId = ensureColorSvgFilter(color);
  return filterId ? `url(#${filterId})` : "none";
}

function maskCssUrl(clip) {
  if (!clip?.mask?.enabled) return "none";
  const mask = Timeline.normalizeMask(clip.mask);
  if (mask.shape === "polygon" && mask.points.length < 3) return "none";

  let filterDef = "";
  if (mask.feather > 0) {
    const canvas = currentCanvas();
    const frame = mediaFramePercent(clip);
    const clipW = Math.max(64, (frame.width / 100) * canvas.width);
    const clipH = Math.max(64, (frame.height / 100) * canvas.height);
    const sigmaPx = mask.feather * 0.58;
    const stdX = (sigmaPx * 100) / clipW;
    const stdY = (sigmaPx * 100) / clipH;
    filterDef = `<filter id="f" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="${stdX.toFixed(3)} ${stdY.toFixed(3)}"/></filter>`;
  }
  const filterAttr = mask.feather > 0 ? ' filter="url(#f)"' : "";

  const makeShape = (fill) => {
    if (mask.shape === "polygon") {
      const pts = mask.points.map((p) => `${p.x},${p.y}`).join(" ");
      return `<polygon points="${pts}" fill="${fill}"${filterAttr}/>`;
    }
    if (mask.shape === "ellipse") {
      return `<ellipse cx="${mask.x}" cy="${mask.y}" rx="${mask.width / 2}" ry="${mask.height / 2}" fill="${fill}"${filterAttr}/>`;
    }
    return `<rect x="${mask.x - mask.width / 2}" y="${mask.y - mask.height / 2}" width="${mask.width}" height="${mask.height}" fill="${fill}"${filterAttr}/>`;
  };

  let svg;
  if (mask.invert) {
    // Cut out inside: SVG <mask> uses luminance -> rendered rect has alpha=1 outside, alpha=0 inside
    svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">` +
      `<defs>${filterDef}<mask id="m"><rect width="100" height="100" fill="white"/>${makeShape("black")}</mask></defs>` +
      `<rect width="100" height="100" fill="white" mask="url(#m)"/></svg>`;
  } else {
    // Show inside: transparent canvas + white shape (alpha=1 inside, alpha=0 outside)
    svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">` +
      `${filterDef ? `<defs>${filterDef}</defs>` : ""}${makeShape("white")}</svg>`;
  }
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

function vignetteGradientForAmount(vig) {
  const angle = Math.PI / 5 + (vig / 100) * (Math.PI / 4);
  const alphaAt = (d) => {
    const a = Math.min(d * angle, Math.PI / 2);
    const cos = Math.cos(a);
    const keep = cos * cos * cos * cos;
    return Math.min(0.95, Math.max(0, 1 - keep));
  };
  const stops = [0, 0.25, 0.5, 0.72, 0.88, 1.0].map(
    (d) => `rgba(0,0,0,${alphaAt(d).toFixed(3)}) ${(d * 100).toFixed(0)}%`,
  );
  return `radial-gradient(ellipse farthest-corner at center, ${stops.join(", ")})`;
}

function syncClipVignetteElement(vigEl, clip) {
  const vig = Number(clip?.colorAdjustment?.vignette) || 0;
  if (!vigEl || vig <= 0.1) {
    if (vigEl) vigEl.style.opacity = "0";
    return;
  }
  applyMediaClipStyle(vigEl, clip, { skipFilter: true });
  setStyleIfChanged(vigEl, "background", vignetteGradientForAmount(vig));
}

function syncVignetteOverlay(baseClip) {
  syncClipVignetteElement(elements.vignetteOverlay, baseClip || null);
}

const overlayBeautyState = new Map();

function syncOverlayBeautyCanvas(sourceEl, canvasEl, clip, forceDetect = false) {
  if (!sourceEl || !canvasEl || !clip) return;
  const active = Boolean(
    state.timelinePreview && window.FaceBeauty?.isActive(clip.faceBeauty),
  );
  if (!active) {
    canvasEl.hidden = true;
    return;
  }
  const ready =
    clip.type === "video"
      ? sourceEl.readyState >= 2 && sourceEl.videoWidth > 0
      : sourceEl.complete && sourceEl.naturalWidth > 0;
  if (!ready) return;

  canvasEl.hidden = false;
  applyMediaClipStyle(canvasEl, clip);
  sourceEl.style.opacity = "0";

  let entry = overlayBeautyState.get(clip.id);
  if (!entry) {
    entry = { faces: null, busy: false, frameCount: 0 };
    overlayBeautyState.set(clip.id, entry);
  }
  if (entry.busy) return;
  const beauty = Timeline.normalizeFaceBeauty(clip.faceBeauty);
  entry.frameCount += 1;
  const reuseFaces =
    !forceDetect &&
    state.timelinePlaying &&
    entry.faces &&
    entry.frameCount % 3 !== 0;

  entry.busy = true;
  window.FaceBeauty.processFrame(
    sourceEl,
    canvasEl,
    beauty,
    reuseFaces ? entry.faces : null,
  )
    .then((res) => {
      if (res?.faces?.length > 0) entry.faces = res.faces;
    })
    .catch(() => {})
    .finally(() => {
      entry.busy = false;
    });
}

let transitionSnapshotInfo = {
  incomingClipId: null,
  prevClipId: null,
  hasFrame: false,
};

function findPreviousTrackClip(clip) {
  if (!clip) return null;
  const flat = Timeline.flattenClips(state.clips).filter(
    (c) => ["video", "image"].includes(c.type) && c.trackId === clip.trackId && c.id !== clip.id,
  );
  let best = null;
  for (const cand of flat) {
    if (Math.abs(Timeline.clipEnd(cand) - clip.start) <= 0.08) {
      best = cand;
      break;
    }
  }
  return best;
}

function captureTransitionSnapshotFromStage(incomingClip, prevClip) {
  const canvas = elements.transitionPrevCanvas;
  if (!canvas || !incomingClip || !prevClip) return;
  const cw = elements.compositionSurface.clientWidth || 640;
  const ch = elements.compositionSurface.clientHeight || 360;
  const w = Math.max(160, Math.min(960, Math.round(cw)));
  const h = Math.max(90, Math.min(540, Math.round(ch)));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);

  let src = null;
  if (!elements.beautyCanvas.hidden && elements.beautyCanvas.width > 0) {
    src = elements.beautyCanvas;
  } else if (elements.video.classList.contains("visible") && elements.video.readyState >= 2 && elements.video.videoWidth > 0) {
    src = elements.video;
  } else if (elements.image.classList.contains("visible") && elements.image.complete && elements.image.naturalWidth > 0) {
    src = elements.image;
  }
  if (!src) return;

  const sw = src.videoWidth || src.naturalWidth || src.width || w;
  const sh = src.videoHeight || src.naturalHeight || src.height || h;
  if (sw <= 0 || sh <= 0) return;
  const transform = Timeline.normalizeTransform(prevClip.transform, prevClip.trackId);
  const scaleToFit =
    transform.fitMode === "fill"
      ? Math.max(w / sw, h / sh)
      : Math.min(w / sw, h / sh);
  const dw = sw * scaleToFit * transform.scale;
  const dh = sh * scaleToFit * transform.scale;
  const dx = (transform.x / 100) * w - dw / 2;
  const dy = (transform.y / 100) * h - dh / 2;
  ctx.save();
  try {
    const f = colorCssFilter(prevClip);
    if (f && f !== "none") ctx.filter = f;
  } catch {
    // Ignore unsupported canvas filter.
  }
  ctx.drawImage(src, dx, dy, dw, dh);
  ctx.restore();
  transitionSnapshotInfo = {
    incomingClipId: incomingClip.id,
    prevClipId: prevClip.id,
    hasFrame: true,
  };
}

function captureTransitionSnapshotFromImageAsset(incomingClip, prevClip) {
  const asset = assetForClip(prevClip);
  if (!asset || asset.type !== "image" || !asset.url) return;
  const img = new Image();
  img.onload = () => {
    const canvas = elements.transitionPrevCanvas;
    if (!canvas) return;
    const cw = elements.compositionSurface.clientWidth || 640;
    const ch = elements.compositionSurface.clientHeight || 360;
    const w = Math.max(160, Math.min(960, Math.round(cw)));
    const h = Math.max(90, Math.min(540, Math.round(ch)));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    const transform = Timeline.normalizeTransform(prevClip.transform, prevClip.trackId);
    const scaleToFit =
      transform.fitMode === "fill"
        ? Math.max(w / img.naturalWidth, h / img.naturalHeight)
        : Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scaleToFit * transform.scale;
    const dh = img.naturalHeight * scaleToFit * transform.scale;
    const dx = (transform.x / 100) * w - dw / 2;
    const dy = (transform.y / 100) * h - dh / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
    transitionSnapshotInfo = {
      incomingClipId: incomingClip.id,
      prevClipId: prevClip.id,
      hasFrame: true,
    };
    syncTransitionPreview(incomingClip);
  };
  img.src = asset.url;
}

function syncTransitionPreview(baseClip) {
  const canvas = elements.transitionPrevCanvas;
  if (!canvas) return;
  if (!baseClip || !state.timelinePreview) {
    canvas.hidden = true;
    canvas.classList.remove("visible");
    return;
  }
  const tr = Timeline.normalizeTransition(baseClip.transition);
  const clipDur = Timeline.clipDuration(baseClip);
  const trDur =
    tr.type !== "none" ? Math.min(tr.duration, clipDur * 0.45) : 0;
  const localT = state.playhead - baseClip.start;
  const inTransition =
    tr.type !== "none" && trDur >= 0.05 && localT >= 0 && localT < trDur;

  if (!inTransition) {
    canvas.hidden = true;
    canvas.classList.remove("visible");
    return;
  }

  if (
    !transitionSnapshotInfo.hasFrame ||
    transitionSnapshotInfo.incomingClipId !== baseClip.id
  ) {
    const prevClip = findPreviousTrackClip(baseClip);
    if (prevClip && prevClip.type === "image") {
      captureTransitionSnapshotFromImageAsset(baseClip, prevClip);
    }
    canvas.hidden = true;
    canvas.classList.remove("visible");
    return;
  }

  const trProgress = clamp(localT / trDur, 0, 1);
  const cw = elements.compositionSurface.clientWidth || 960;
  canvas.hidden = false;
  canvas.classList.add("visible");
  if (tr.type === "fade") {
    canvas.style.opacity = "1";
    canvas.style.transform = "none";
  } else if (tr.type === "fadeblack") {
    canvas.style.opacity = String(trProgress < 0.5 ? 1 - trProgress * 2 : 0);
    canvas.style.transform = "none";
  } else if (tr.type === "slideleft") {
    canvas.style.opacity = "1";
    canvas.style.transform = `translate3d(${(-trProgress * cw).toFixed(2)}px, 0, 0)`;
  } else if (tr.type === "wipeleft") {
    canvas.style.opacity = "1";
    canvas.style.transform = "none";
  } else if (tr.type === "zoomin") {
    canvas.style.opacity = "1";
    canvas.style.transform = `scale(${(1 + trProgress * 0.14).toFixed(4)})`;
  }
}

function syncBeautyPreview(baseClip, forceDetect = false) {
  const active = Boolean(
    baseClip &&
      state.timelinePreview &&
      window.FaceBeauty?.isActive(baseClip.faceBeauty),
  );
  if (!active) {
    if (!elements.beautyCanvas.hidden) {
      elements.beautyCanvas.hidden = true;
      elements.beautyCanvas.classList.remove("visible");
      state.beautyPreviewFaces = null;
      state.beautyPreviewClipId = null;
    }
    return;
  }

  const source =
    baseClip.type === "video" ? elements.video : elements.image;
  const ready =
    baseClip.type === "video"
      ? source.readyState >= 2 && source.videoWidth > 0
      : source.complete && source.naturalWidth > 0;
  if (!ready) return;

  elements.beautyCanvas.hidden = false;
  elements.beautyCanvas.classList.add("visible");
  applyMediaClipStyle(elements.beautyCanvas, baseClip);
  // Keep raw source visually hidden underneath while preserving video audio/playback
  source.style.opacity = "0";

  if (state.beautyPreviewBusy) return;
  const beauty = Timeline.normalizeFaceBeauty(baseClip.faceBeauty);
  const clipChanged = state.beautyPreviewClipId !== baseClip.id;
  state.beautyPreviewClipId = baseClip.id;
  state.beautyPreviewFrameCount += 1;
  const reuseFaces =
    !forceDetect &&
    !clipChanged &&
    state.timelinePlaying &&
    state.beautyPreviewFaces &&
    state.beautyPreviewFrameCount % 3 !== 0;

  state.beautyPreviewBusy = true;
  window.FaceBeauty.processFrame(
    source,
    elements.beautyCanvas,
    beauty,
    reuseFaces ? state.beautyPreviewFaces : null,
  )
    .then((res) => {
      if (res?.faces?.length > 0) state.beautyPreviewFaces = res.faces;
      if (elements.beautyDialog.open) {
        elements.beautyStatus.textContent =
          res?.faces?.length > 0
            ? `Face detected (${res.faces.length}) — 100% offline local processing.`
            : "No face detected in current frame — move to a frame with a face.";
      }
    })
    .catch((err) => {
      if (elements.beautyDialog.open) {
        elements.beautyStatus.textContent = `Face Beauty warning: ${err.message}`;
      }
    })
    .finally(() => {
      state.beautyPreviewBusy = false;
    });
}

function clipFadeFactor(clip, time = state.playhead) {
  if (!clip) return 1;
  const dur = Timeline.clipDuration(clip);
  if (dur <= 0) return 1;
  const fIn = Math.min(dur / 2, Math.max(0, Number(clip.fadeIn) || 0));
  const fOut = Math.min(dur / 2, Math.max(0, Number(clip.fadeOut) || 0));
  if (fIn <= 0.001 && fOut <= 0.001) return 1;
  const local = time - clip.start;
  let factor = 1;
  if (fIn > 0.001 && local < fIn) {
    factor = Math.min(factor, clamp(local / fIn, 0, 1));
  }
  if (fOut > 0.001 && local > dur - fOut) {
    factor = Math.min(factor, clamp((dur - local) / fOut, 0, 1));
  }
  return factor;
}

function setStyleIfChanged(element, property, value) {
  if (element.style[property] !== value) {
    element.style[property] = value;
  }
}

function applyMediaClipStyle(element, clip, options = {}) {
  const skipFilter = Boolean(options?.skipFilter);
  const transform = Timeline.mediaTransformAt(clip, state.playhead);
  const frame = mediaFramePercent(clip);
  if (!element.classList.contains("timeline-layer")) {
    element.classList.add("timeline-layer");
  }
  setStyleIfChanged(element, "inset", "auto");
  setStyleIfChanged(element, "width", `${frame.width}%`);
  setStyleIfChanged(element, "height", `${frame.height}%`);
  setStyleIfChanged(element, "maxWidth", "none");
  setStyleIfChanged(element, "maxHeight", "none");
  setStyleIfChanged(
    element,
    "objectFit",
    transform.fitMode === "fill" ? "cover" : "fill",
  );
  setStyleIfChanged(
    element,
    "willChange",
    mediaHasKeyframes(clip) ? "transform" : "auto",
  );
  const cw = elements.compositionSurface.clientWidth;
  const ch = elements.compositionSurface.clientHeight;
  const tr = Timeline.normalizeTransition(clip.transition);
  const clipDur = Timeline.clipDuration(clip);
  const trDur =
    tr.type !== "none" ? Math.min(tr.duration, clipDur * 0.45) : 0;
  const localT = state.playhead - clip.start;
  const inTransition = tr.type !== "none" && trDur >= 0.05 && localT >= 0 && localT < trDur;
  const trProgress = inTransition ? clamp(localT / trDur, 0, 1) : 1;

  let slideOffsetPx = 0;
  let extraScale = 1;
  let trOpacity = 1;
  let trBrightness = 1;
  let wipeLeftPct = null;

  if (inTransition) {
    if (tr.type === "fade") {
      trOpacity = trProgress;
    } else if (tr.type === "fadeblack") {
      if (trProgress < 0.5) {
        trOpacity = 0;
      } else {
        trOpacity = (trProgress - 0.5) * 2;
      }
    } else if (tr.type === "slideleft") {
      slideOffsetPx = (1 - trProgress) * (cw || 960);
    } else if (tr.type === "wipeleft") {
      wipeLeftPct = (1 - trProgress) * 100;
    } else if (tr.type === "zoomin") {
      extraScale = 1 + (1 - trProgress) * 0.22;
      trOpacity = trProgress;
    }
  }

  const finalScale = transform.scale * extraScale;
  if (cw > 0 && ch > 0) {
    const elW = (frame.width / 100) * cw;
    const elH = (frame.height / 100) * ch;
    const tx = (transform.x / 100) * cw - elW / 2 + slideOffsetPx;
    const ty = (transform.y / 100) * ch - elH / 2;
    setStyleIfChanged(element, "left", "0px");
    setStyleIfChanged(element, "top", "0px");
    element.style.transform =
      `translate3d(${tx.toFixed(3)}px, ${ty.toFixed(3)}px, 0) ` +
      `scale3d(${finalScale}, ${finalScale}, 1)`;
  } else {
    setStyleIfChanged(element, "left", `${transform.x}%`);
    setStyleIfChanged(element, "top", `${transform.y}%`);
    element.style.transform = `translate(-50%, -50%) scale(${finalScale})`;
  }
  const hasCrop =
    transform.crop.top > 0.0001 ||
    transform.crop.right > 0.0001 ||
    transform.crop.bottom > 0.0001 ||
    transform.crop.left > 0.0001;
  if (wipeLeftPct !== null) {
    const leftPct = Math.max(transform.crop.left * 100, wipeLeftPct);
    setStyleIfChanged(
      element,
      "clipPath",
      `inset(${transform.crop.top * 100}% ${transform.crop.right * 100}% ` +
        `${transform.crop.bottom * 100}% ${leftPct.toFixed(2)}%)`,
    );
  } else {
    setStyleIfChanged(
      element,
      "clipPath",
      hasCrop
        ? `inset(${transform.crop.top * 100}% ${transform.crop.right * 100}% ` +
            `${transform.crop.bottom * 100}% ${transform.crop.left * 100}%)`
        : "none",
    );
  }
  const maskUrl = maskCssUrl(clip);
  setStyleIfChanged(element, "maskImage", maskUrl);
  setStyleIfChanged(element, "webkitMaskImage", maskUrl);
  setStyleIfChanged(element, "maskSize", maskUrl === "none" ? "" : "100% 100%");
  setStyleIfChanged(
    element,
    "webkitMaskSize",
    maskUrl === "none" ? "" : "100% 100%",
  );
  if (!skipFilter) {
    const baseFilter = colorCssFilter(clip);
    const finalFilter =
      trBrightness < 0.999
        ? `${baseFilter === "none" ? "" : `${baseFilter} `}brightness(${(trBrightness * 100).toFixed(1)}%)`
        : baseFilter;
    setStyleIfChanged(element, "filter", finalFilter);
  }
  setStyleIfChanged(
    element,
    "opacity",
    String(clipFadeFactor(clip, state.playhead) * trOpacity),
  );
}

function resetMediaClipStyle(element) {
  element.classList.remove("timeline-layer");
  for (const property of [
    "inset",
    "left",
    "top",
    "width",
    "height",
    "maxWidth",
    "maxHeight",
    "objectFit",
    "transform",
    "willChange",
    "clipPath",
    "maskImage",
    "webkitMaskImage",
    "maskSize",
    "webkitMaskSize",
    "filter",
    "opacity",
  ]) {
    element.style[property] = "";
  }
}

function selectedMediaClip() {
  const clip = selectedClip();
  return clip && ["video", "image"].includes(clip.type) ? clip : null;
}

function selectedBlurClip() {
  const clip = selectedClip();
  return clip?.type === "blur" ? clip : null;
}

function selectedTextClip() {
  const clip = selectedClip();
  return clip?.type === "text" ? clip : null;
}

function textHasKeyframes(clip) {
  return Array.isArray(clip?.keyframes) && clip.keyframes.length > 0;
}

function textKeyframeCount(clip) {
  return Array.isArray(clip?.keyframes) ? clip.keyframes.length : 0;
}

function textHasKeyframeAtPlayhead(clip) {
  if (!clip || clip.type !== "text" || !Array.isArray(clip.keyframes))
    return false;
  const sourceTime = clamp(
    clip.sourceIn + state.playhead - clip.start,
    0,
    clip.assetDuration || clip.sourceOut,
  );
  return clip.keyframes.some(
    (keyframe) => Math.abs(keyframe.time - sourceTime) <= 0.0334,
  );
}

function mediaHasKeyframes(clip) {
  return Array.isArray(clip?.keyframes) && clip.keyframes.length > 0;
}

function mediaKeyframeCount(clip) {
  return Array.isArray(clip?.keyframes) ? clip.keyframes.length : 0;
}

function mediaHasKeyframeAtPlayhead(clip) {
  if (
    !clip ||
    !["video", "image"].includes(clip.type) ||
    !Array.isArray(clip.keyframes)
  )
    return false;
  const sourceTime = clamp(
    clip.sourceIn + (state.playhead - clip.start) * Timeline.clipSpeed(clip),
    0,
    clip.assetDuration || clip.sourceOut,
  );
  return clip.keyframes.some(
    (keyframe) => Math.abs(keyframe.time - sourceTime) <= 0.0334,
  );
}

function blurTrackingCount(clip) {
  return Array.isArray(clip?.keyframes) ? clip.keyframes.length : 0;
}

function blurHasTracking(clip) {
  return blurTrackingCount(clip) > 0;
}

function updateTransformControls() {
  const clip = selectedMediaClip();
  const mediaList = selectedMediaClips();
  const singleAtPlayhead =
    Boolean(clip) &&
    state.timelinePreview &&
    state.playhead >= clip.start &&
    state.playhead < Timeline.clipEnd(clip);
  const batchMediaEnabled = mediaList.length > 0 && state.timelinePreview;
  const colorTargetsEnabled =
    selectedColorTargetClips().length > 0 && state.timelinePreview;
  elements.transformFit.disabled = !batchMediaEnabled;
  elements.transformFill.disabled = !batchMediaEnabled;
  elements.transformCrop.disabled = !singleAtPlayhead;
  elements.transformMask.disabled = !singleAtPlayhead;
  elements.transformBeauty.disabled = !batchMediaEnabled;
  elements.transformColor.disabled = !colorTargetsEnabled;
  elements.transformReset.disabled = !batchMediaEnabled;
  elements.transformMask.classList.toggle(
    "active",
    Boolean(singleAtPlayhead && clip?.mask?.enabled),
  );
  elements.transformBeauty.classList.toggle(
    "active",
    Boolean(
      batchMediaEnabled &&
        mediaList.some((c) => window.FaceBeauty?.isActive(c.faceBeauty)),
    ),
  );

  const primary = clip || mediaList[0] || null;
  const mode = primary
    ? Timeline.normalizeTransform(primary.transform, primary.trackId).fitMode
    : null;
  elements.transformFit.classList.toggle("active", batchMediaEnabled && mode === "fit");
  elements.transformFill.classList.toggle("active", batchMediaEnabled && mode === "fill");

  if (elements.addMediaKeyframe) {
    elements.addMediaKeyframe.disabled = !singleAtPlayhead;
    elements.addMediaKeyframe.textContent = mediaHasKeyframeAtPlayhead(clip)
      ? "Remove key"
      : "Keyframe";
  }
  if (elements.clearMediaKeyframes) {
    elements.clearMediaKeyframes.disabled =
      !singleAtPlayhead || !mediaHasKeyframes(clip);
  }
}

function renderMaskEditor() {
  const clip = selectedMediaClip();
  const open =
    Boolean(elements.maskDialog.open) &&
    Boolean(clip) &&
    state.timelinePreview &&
    state.playhead >= clip.start &&
    state.playhead < Timeline.clipEnd(clip);
  elements.maskEditor.hidden = !open;
  if (!open) return;

  const transform = Timeline.mediaTransformAt(clip, state.playhead);
  const frame = mediaFramePercent(clip);
  const mask = Timeline.normalizeMask(clip.mask);

  elements.maskEditor.style.left = `${transform.x}%`;
  elements.maskEditor.style.top = `${transform.y}%`;
  elements.maskEditor.style.width = `${frame.width * transform.scale}%`;
  elements.maskEditor.style.height = `${frame.height * transform.scale}%`;
  elements.maskEditor.style.transform = "translate(-50%, -50%)";
  elements.maskEditor.style.cursor =
    mask.shape === "polygon" ? "crosshair" : "default";

  elements.maskEditorHandles.replaceChildren();
  const ns = "http://www.w3.org/2000/svg";
  elements.maskEditorSvg.replaceChildren();

  if (mask.shape === "polygon") {
    const pts = mask.points;
    if (pts.length >= 2) {
      const shapeEl = document.createElementNS(
        ns,
        pts.length >= 3 ? "polygon" : "polyline",
      );
      shapeEl.setAttribute(
        "points",
        pts.map((p) => `${p.x},${p.y}`).join(" "),
      );
      shapeEl.setAttribute(
        "fill",
        pts.length >= 3 ? "rgba(78, 230, 255, 0.12)" : "none",
      );
      shapeEl.setAttribute("stroke", "#4ee6ff");
      shapeEl.setAttribute("stroke-width", "0.65");
      shapeEl.setAttribute("stroke-dasharray", "2 1.2");
      shapeEl.setAttribute("vector-effect", "non-scaling-stroke");
      elements.maskEditorSvg.append(shapeEl);
    }
    pts.forEach((pt, idx) => {
      const dot = document.createElement("div");
      dot.className = `mask-point-handle${idx === 0 ? " first" : ""}`;
      dot.style.left = `${pt.x}%`;
      dot.style.top = `${pt.y}%`;
      dot.title = `Titik ${idx + 1} — geser untuk pindah, klik kanan untuk hapus`;
      dot.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        state.maskPointDrag = { clipId: clip.id, mode: "point", index: idx };
      });
      dot.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const nextPts = pts.filter((_p, i) => i !== idx);
        state.clips = Timeline.updateClipMask(state.clips, clip.id, {
          shape: "polygon",
          points: nextPts,
          enabled: nextPts.length >= 3 ? elements.maskEnabled.checked : elements.maskEnabled.checked,
        });
        renderComposition();
      });
      elements.maskEditorHandles.append(dot);
    });
  } else {
    const ell = document.createElementNS(ns, "ellipse");
    ell.setAttribute("cx", String(mask.x));
    ell.setAttribute("cy", String(mask.y));
    ell.setAttribute("rx", String(mask.width / 2));
    ell.setAttribute("ry", String(mask.height / 2));
    ell.setAttribute("fill", "rgba(78, 230, 255, 0.12)");
    ell.setAttribute("stroke", "#4ee6ff");
    ell.setAttribute("stroke-width", "0.65");
    ell.setAttribute("stroke-dasharray", "2 1.2");
    ell.setAttribute("vector-effect", "non-scaling-stroke");
    elements.maskEditorSvg.append(ell);

    const centerDot = document.createElement("div");
    centerDot.className = "mask-point-handle first";
    centerDot.style.left = `${mask.x}%`;
    centerDot.style.top = `${mask.y}%`;
    centerDot.title = "Geser untuk pindah posisi elips";
    centerDot.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      state.maskPointDrag = { clipId: clip.id, mode: "ellipse-center" };
    });
    elements.maskEditorHandles.append(centerDot);

    const edgeDot = document.createElement("div");
    edgeDot.className = "mask-point-handle";
    edgeDot.style.left = `${clamp(mask.x + mask.width / 2, 0, 100)}%`;
    edgeDot.style.top = `${clamp(mask.y + mask.height / 2, 0, 100)}%`;
    edgeDot.title = "Geser untuk ubah ukuran elips";
    edgeDot.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      state.maskPointDrag = { clipId: clip.id, mode: "ellipse-size" };
    });
    elements.maskEditorHandles.append(edgeDot);
  }
}

function pointInMaskPolygon(px, py, pts) {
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

function findNearestMaskEdge(px, py, pts, maxDist = 3.2) {
  if (pts.length < 3) return -1;
  let bestIdx = -1;
  let bestDist = maxDist;
  for (let i = 0; i < pts.length; i += 1) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    if (len2 < 0.0001) continue;
    const t = clamp(((px - a.x) * dx + (py - a.y) * dy) / len2, 0.08, 0.92);
    const projX = a.x + t * dx;
    const projY = a.y + t * dy;
    const d = Math.hypot(px - projX, py - projY);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i + 1;
    }
  }
  return bestIdx;
}

function renderCropEditor() {
  const clip = selectedMediaClip();
  const open =
    Boolean(elements.cropDialog.open) &&
    Boolean(clip) &&
    state.timelinePreview &&
    state.playhead >= clip.start &&
    state.playhead < Timeline.clipEnd(clip);
  elements.cropEditor.hidden = !open;
  if (!open) return;

  const transform = Timeline.mediaTransformAt(clip, state.playhead);
  const frame = mediaFramePercent(clip);
  elements.cropEditor.style.left = `${transform.x}%`;
  elements.cropEditor.style.top = `${transform.y}%`;
  elements.cropEditor.style.width = `${frame.width * transform.scale}%`;
  elements.cropEditor.style.height = `${frame.height * transform.scale}%`;
  elements.cropEditor.style.transform = "translate(-50%, -50%)";

  elements.cropEditorBox.style.left = `${transform.crop.left * 100}%`;
  elements.cropEditorBox.style.right = `${transform.crop.right * 100}%`;
  elements.cropEditorBox.style.top = `${transform.crop.top * 100}%`;
  elements.cropEditorBox.style.bottom = `${transform.crop.bottom * 100}%`;
}

function updateCropHandleDrag(event) {
  const drag = state.cropHandleDrag;
  if (!drag) return;
  const rect = elements.cropEditor.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const clip = state.clips.find((c) => c.id === drag.clipId);
  if (!clip) return;
  const xRatio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
  const yRatio = clamp((event.clientY - rect.top) / rect.height, 0, 1);
  const next = { ...drag.crop };
  const handle = drag.handle;

  if (handle.includes("w")) {
    next.left = clamp(xRatio, 0, Math.max(0, 0.95 - next.right));
  }
  if (handle.includes("e")) {
    next.right = clamp(1 - xRatio, 0, Math.max(0, 0.95 - next.left));
  }
  if (handle.includes("n")) {
    next.top = clamp(yRatio, 0, Math.max(0, 0.95 - next.bottom));
  }
  if (handle.includes("s")) {
    next.bottom = clamp(1 - yRatio, 0, Math.max(0, 0.95 - next.top));
  }

  elements.cropLeft.value = String(Math.round(next.left * 100));
  elements.cropRight.value = String(Math.round(next.right * 100));
  elements.cropTop.value = String(Math.round(next.top * 100));
  elements.cropBottom.value = String(Math.round(next.bottom * 100));
  state.clips = Timeline.updateClipTransform(state.clips, clip.id, {
    crop: next,
  });
  renderComposition();
}

function endCropHandleDrag() {
  if (!state.cropHandleDrag) return;
  state.cropHandleDrag = null;
}

function updateTextResizeDrag(event) {
  const drag = state.textResizeDrag;
  if (!drag) return;
  const previewHeight = elements.compositionSurface.clientHeight || 540;
  const deltaPx = (event.clientX - drag.startX + (event.clientY - drag.startY)) * 0.5;
  const deltaFont = (deltaPx * currentCanvas().height) / previewHeight;
  const nextSize = Math.round(clamp(drag.startSize + deltaFont, 12, 160));
  state.clips = Timeline.updateTextClip(state.clips, drag.clipId, {
    fontSize: nextSize,
  });
  renderComposition();
}

function endTextResizeDrag() {
  if (!state.textResizeDrag) return;
  state.textResizeDrag = null;
  commitEdit();
}

function updateMaskPointDrag(event) {
  const drag = state.maskPointDrag;
  if (!drag) return;
  const rect = elements.maskEditor.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const clip = state.clips.find((c) => c.id === drag.clipId);
  if (!clip) return;
  const mask = Timeline.normalizeMask(clip.mask);
  const x = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
  const y = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);

  if (drag.mode === "point") {
    const nextPts = mask.points.map((p, idx) =>
      idx === drag.index ? { x, y } : p,
    );
    state.clips = Timeline.updateClipMask(state.clips, clip.id, {
      shape: "polygon",
      points: nextPts,
    });
  } else if (drag.mode === "polygon-move") {
    const dx = x - drag.startX;
    const dy = y - drag.startY;
    const nextPts = drag.startPoints.map((p) => ({
      x: clamp(p.x + dx, 0, 100),
      y: clamp(p.y + dy, 0, 100),
    }));
    state.clips = Timeline.updateClipMask(state.clips, clip.id, {
      shape: "polygon",
      points: nextPts,
    });
  } else if (drag.mode === "ellipse-center") {
    elements.maskX.value = String(x.toFixed(1));
    elements.maskY.value = String(y.toFixed(1));
    updateMaskDialogLabels();
    state.clips = Timeline.updateClipMask(state.clips, clip.id, {
      shape: "ellipse",
      x,
      y,
    });
  } else if (drag.mode === "ellipse-size") {
    const w = clamp(Math.abs(x - mask.x) * 2, 4, 100);
    const h = clamp(Math.abs(y - mask.y) * 2, 4, 100);
    elements.maskWidth.value = String(w.toFixed(1));
    elements.maskHeight.value = String(h.toFixed(1));
    updateMaskDialogLabels();
    state.clips = Timeline.updateClipMask(state.clips, clip.id, {
      shape: "ellipse",
      width: w,
      height: h,
    });
  }
  renderComposition();
}

function endMaskPointDrag() {
  if (!state.maskPointDrag) return;
  state.maskPointDrag = null;
}

function renderTransformBox() {
  const clip = selectedMediaClip();
  const maskOpen = Boolean(elements.maskDialog.open);
  const cropOpen = Boolean(elements.cropDialog.open);
  const active =
    clip &&
    !maskOpen &&
    !cropOpen &&
    state.timelinePreview &&
    state.playhead >= clip.start &&
    state.playhead < Timeline.clipEnd(clip);
  elements.transformBox.classList.toggle("visible", Boolean(active));
  updateTransformControls();
  renderMaskEditor();
  renderCropEditor();
  if (!active) return;

  const transform = Timeline.mediaTransformAt(clip, state.playhead);
  const frame = mediaFramePercent(clip);
  const visibleWidth =
    frame.width *
    transform.scale *
    (1 - transform.crop.left - transform.crop.right);
  const visibleHeight =
    frame.height *
    transform.scale *
    (1 - transform.crop.top - transform.crop.bottom);
  const centerX =
    transform.x +
    ((transform.crop.left - transform.crop.right) *
      frame.width *
      transform.scale) /
      2;
  const centerY =
    transform.y +
    ((transform.crop.top - transform.crop.bottom) *
      frame.height *
      transform.scale) /
      2;
  elements.transformBox.style.left = `${centerX}%`;
  elements.transformBox.style.top = `${centerY}%`;
  elements.transformBox.style.width = `${Math.max(0.5, visibleWidth)}%`;
  elements.transformBox.style.height = `${Math.max(0.5, visibleHeight)}%`;

  const count = mediaKeyframeCount(clip);
  elements.transformBox.classList.toggle("tracking", count > 0);
  elements.transformBox.classList.toggle(
    "keyframe-now",
    mediaHasKeyframeAtPlayhead(clip),
  );
  if (count > 0) {
    elements.transformBox.dataset.keyframes =
      `${count} key${count === 1 ? "" : "s"}` +
      `${mediaHasKeyframeAtPlayhead(clip) ? " • current" : ""}`;
  } else {
    delete elements.transformBox.dataset.keyframes;
  }
}

function resetView() {
  state.zoom = 1;
  state.panX = 0;
  state.panY = 0;
  applyTransform();
}

function setZoom(nextZoom, anchor) {
  const oldZoom = state.zoom;
  const zoom = clamp(nextZoom, 0.25, 4);
  if (zoom === oldZoom) return;

  if (anchor) {
    const rect = elements.viewport.getBoundingClientRect();
    const relativeX = anchor.x - rect.left - rect.width / 2;
    const relativeY = anchor.y - rect.top - rect.height / 2;
    const mediaX = (relativeX - state.panX) / oldZoom;
    const mediaY = (relativeY - state.panY) / oldZoom;
    state.panX = relativeX - mediaX * zoom;
    state.panY = relativeY - mediaY * zoom;
  }

  state.zoom = zoom;
  applyTransform();
}

function updateAddToTimelineButton() {
  const asset = selectedAsset();
  const track = targetVideoTrack();
  const destinationName =
    asset?.type === "audio" ? targetAudioTrackName() : track?.name;
  elements.addToTimeline.disabled =
    !asset ||
    !Number.isFinite(asset.duration) ||
    (asset.type !== "audio" && !track);
  elements.addToTimeline.textContent = `＋ Add to ${destinationName || "timeline"}`;
}

function audioEditableClips() {
  return selectedClipsList().filter((clip) => {
    if (clip.type === "audio" || clip.type === "compound") return true;
    const asset = assetForClip(clip);
    return clip.type === "video" && asset?.hasAudio && !clip.audioDetached;
  });
}

function audioEditableClip() {
  return audioEditableClips()[0] || null;
}

function updateAudioControls() {
  const clips = audioEditableClips();
  const clip = clips[0] || null;
  const detachable = clip?.type === "video" && clips.length === 1;
  const allMuted = clips.length > 0 && clips.every((c) => Boolean(c.muted));
  elements.detachAudio.disabled = !detachable;
  elements.audioVolume.disabled = clips.length === 0;
  elements.muteAudio.disabled = clips.length === 0;
  elements.resetAudio.disabled = clips.length === 0;
  const volume = clip ? Math.round((clip.volume ?? 1) * 100) : 100;
  elements.audioVolume.value = String(volume);
  elements.audioVolumeValue.textContent = `${volume}%`;
  elements.muteAudio.classList.toggle("active", allMuted);
  elements.muteAudio.textContent =
    clips.length > 1
      ? allMuted
        ? `Unmute (${clips.length})`
        : `Mute (${clips.length})`
      : allMuted
        ? "Unmute"
        : "Mute";
}

function detachSelectedAudio() {
  const clip = audioEditableClip();
  if (!clip || clip.type !== "video") return;
  const audioTrack = ensureAudioTrack();
  const audioClip = Timeline.createAudioClip({
    id: crypto.randomUUID(),
    videoClip: clip,
    trackId: audioTrack.id,
  });
  state.clips = state.clips.map((candidate) =>
    candidate.id === clip.id
      ? { ...candidate, audioDetached: true }
      : candidate,
  );
  state.clips.push(audioClip);
  setSingleSelectedClip(audioClip.id);
  state.activeTrackId = audioTrack.id;
  state.timelinePreview = true;
  renderTimeline();
  renderComposition();
  commitEdit();
  showStatus(`Audio detached to ${audioTrack.name}`);
}

function setSelectedAudio(changes, record = true) {
  const clips = audioEditableClips();
  if (clips.length === 0) return;
  for (const clip of clips) {
    state.clips = Timeline.updateAudioClip(state.clips, clip.id, changes);
  }
  updateAudioControls();
  applyAudioPreviewLevels();
  renderTimeline();
  if (record) {
    commitEdit();
    if (clips.length > 1 && changes.muted !== undefined) {
      showStatus(
        `${changes.muted ? "Muted" : "Unmuted"} ${clips.length} clips`,
      );
    }
  }
}

let previewAudioCtx = null;
let previewPitchWorkletPromise = null;
let previewPitchWorkletReady = false;
const previewAudioChains = new WeakMap();

function ensurePreviewAudioContext() {
  if (!previewAudioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    previewAudioCtx = new AudioCtx();
    if (previewAudioCtx.audioWorklet && !previewPitchWorkletPromise) {
      previewPitchWorkletPromise = previewAudioCtx.audioWorklet
        .addModule("./pitch-worklet.js")
        .then(() => {
          previewPitchWorkletReady = true;
        })
        .catch(() => {
          previewPitchWorkletReady = false;
        });
    }
  }
  return previewAudioCtx;
}

function resumePreviewAudioContext() {
  if (previewAudioCtx && previewAudioCtx.state === "suspended") {
    previewAudioCtx.resume().catch(() => {});
  }
}

function clipNeedsWebAudio(clip) {
  if (!clip) return false;
  const vol = clip.volume ?? 1;
  if (vol > 1.001) return true;
  if (Math.abs(Math.round(Number(clip.pitch) || 0)) > 0) return true;
  const eq = clip.audioEq ? Timeline.normalizeAudioEq(clip.audioEq) : null;
  if (
    eq &&
    (eq.highpass ||
      Math.abs(eq.bass) > 0.05 ||
      Math.abs(eq.mid) > 0.05 ||
      Math.abs(eq.treble) > 0.05)
  ) {
    return true;
  }
  return false;
}

function clipTransitionAudioFactor(clip, time = state.playhead) {
  if (!clip || (Number(clip.fadeIn) || 0) > 0.001) return 1;
  const tr = Timeline.normalizeTransition(clip.transition);
  if (tr.type === "none") return 1;
  const trDur = Math.min(tr.duration, Timeline.clipDuration(clip) * 0.45);
  if (trDur < 0.05) return 1;
  const fadeDur = trDur * 0.5;
  const local = time - clip.start;
  if (local >= 0 && local < fadeDur) return clamp(local / fadeDur, 0, 1);
  return 1;
}

function attachMediaAudioChain(mediaEl) {
  const existing = previewAudioChains.get(mediaEl);
  if (existing) {
    if (previewPitchWorkletReady && !existing.pitchNode && previewAudioCtx) {
      try {
        const pitchNode = new AudioWorkletNode(previewAudioCtx, "anon-pitch-shifter");
        existing.treble.disconnect();
        existing.treble.connect(pitchNode);
        pitchNode.connect(existing.gain);
        existing.pitchNode = pitchNode;
      } catch {
        // Keep direct chain if worklet node fails.
      }
    }
    return existing;
  }
  const ctx = ensurePreviewAudioContext();
  if (!ctx) return null;
  try {
    const source = ctx.createMediaElementSource(mediaEl);
    const highpass = ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.Q.value = 0.707;
    highpass.frequency.value = 1;

    const bass = ctx.createBiquadFilter();
    bass.type = "lowshelf";
    bass.frequency.value = 100;
    bass.gain.value = 0;

    const mid = ctx.createBiquadFilter();
    mid.type = "peaking";
    mid.frequency.value = 1000;
    mid.Q.value = 1.0;
    mid.gain.value = 0;

    const treble = ctx.createBiquadFilter();
    treble.type = "highshelf";
    treble.frequency.value = 8000;
    treble.gain.value = 0;

    const gain = ctx.createGain();
    gain.gain.value = 1;

    let pitchNode = null;
    if (previewPitchWorkletReady) {
      try {
        pitchNode = new AudioWorkletNode(ctx, "anon-pitch-shifter");
      } catch {
        pitchNode = null;
      }
    }

    source.connect(highpass);
    highpass.connect(bass);
    bass.connect(mid);
    mid.connect(treble);
    if (pitchNode) {
      treble.connect(pitchNode);
      pitchNode.connect(gain);
    } else {
      treble.connect(gain);
    }
    gain.connect(ctx.destination);

    const chain = { source, highpass, bass, mid, treble, pitchNode, gain };
    previewAudioChains.set(mediaEl, chain);
    if (!pitchNode && previewPitchWorkletPromise) {
      previewPitchWorkletPromise.then(() => {
        if (previewAudioChains.get(mediaEl) === chain && !chain.pitchNode && previewPitchWorkletReady) {
          attachMediaAudioChain(mediaEl);
          applyAudioPreviewLevels();
        }
      });
    }
    return chain;
  } catch {
    return null;
  }
}

function applyMediaAudioFx(mediaEl, clip) {
  if (!mediaEl || !clip) return;
  const muted = Boolean(clip.audioDetached || clip.muted);
  const fadeMult =
    clipFadeFactor(clip, state.playhead) *
    clipTransitionAudioFactor(clip, state.playhead);
  const targetGain = muted ? 0 : clamp((clip.volume ?? 1) * fadeMult, 0, 2);
  const speed = Timeline.clipSpeed(clip);
  if (mediaEl.playbackRate !== speed) mediaEl.playbackRate = speed;

  if (clipNeedsWebAudio(clip) || previewAudioChains.has(mediaEl)) {
    const chain = attachMediaAudioChain(mediaEl);
    if (chain) {
      mediaEl.muted = muted;
      mediaEl.volume = 1;
      const eq = Timeline.normalizeAudioEq(clip.audioEq);
      const pitch = Math.round(clamp(Number(clip.pitch) || 0, -12, 12));
      chain.highpass.frequency.value = eq.highpass ? 80 : 1;
      chain.bass.gain.value = eq.bass;
      chain.mid.gain.value = eq.mid;
      chain.treble.gain.value = eq.treble;
      chain.gain.gain.value = targetGain;
      if (chain.pitchNode) {
        const param = chain.pitchNode.parameters.get("semitones");
        if (param) param.value = pitch;
      }
      if (state.timelinePlaying) resumePreviewAudioContext();
      return;
    }
  }

  mediaEl.muted = muted;
  mediaEl.volume = clamp(targetGain, 0, 1);
}

function applyAudioPreviewLevels() {
  const baseClip = findFlattenedClipById(state.baseClipId);
  if (baseClip?.type === "video") {
    applyMediaAudioFx(elements.video, baseClip);
  }
  for (const media of overlayVideos()) {
    const clip = findFlattenedClipById(media.dataset.clipId);
    if (!clip) continue;
    applyMediaAudioFx(media, clip);
  }
}

function renderAssets() {
  elements.assetCount.textContent = String(state.assets.length);
  elements.emptyAssets.classList.toggle("hidden", state.assets.length > 0);
  elements.assetList.replaceChildren();

  for (const asset of state.assets) {
    const card = document.createElement("div");
    card.className = "asset-card";
    card.classList.toggle("selected", asset.path === state.selectedPath);
    const canDragAsset = !asset.missing && Number.isFinite(asset.duration);
    card.draggable = canDragAsset;
    if (canDragAsset) {
      card.title = "Drag to timeline or click to preview";
      card.addEventListener("dragstart", (event) => {
        if (event.target.closest(".asset-menu-container")) {
          event.preventDefault();
          return;
        }
        closeAssetDropdowns();
        state.assetDragPath = asset.path;
        card.classList.add("dragging-asset");
        event.dataTransfer.effectAllowed = "copy";
        event.dataTransfer.setData("text/plain", asset.path);
      });
      card.addEventListener("dragend", () => {
        card.classList.remove("dragging-asset");
        state.assetDragPath = null;
        clearTimelineDropFeedback();
      });
    }

    const mainArea = document.createElement("div");
    mainArea.className = "asset-main-area";

    const icon = document.createElement("span");
    icon.className = "asset-type";
    icon.textContent =
      asset.type === "video" ? "VID" : asset.type === "audio" ? "AUD" : "IMG";

    const copy = document.createElement("span");
    copy.className = "asset-copy";
    const name = document.createElement("strong");
    name.textContent = asset.name;
    const type = document.createElement("span");
    type.textContent = asset.missing
      ? "Missing file"
      : asset.type === "video"
        ? Number.isFinite(asset.duration)
          ? `${formatTime(asset.duration)} video`
          : "Loading video…"
        : asset.type === "audio"
          ? Number.isFinite(asset.duration)
            ? `${formatTime(asset.duration)} audio`
            : "Loading audio…"
          : "5 second photo";
    copy.append(name, type);

    mainArea.append(icon, copy);
    mainArea.addEventListener("click", () => {
      if (asset.missing) {
        showStatus(`Missing media: ${asset.path}`, true);
        return;
      }
      state.selectedClipId = null;
      state.timelinePreview = false;
      state.baseClipId = null;
      state.compositionSignature = "";
      elements.overlayStage.replaceChildren();
      selectAsset(asset);
      renderTimeline();
    });

    const menuContainer = document.createElement("div");
    menuContainer.className = "asset-menu-container";

    const menuBtn = document.createElement("button");
    menuBtn.className = "asset-menu-btn";
    menuBtn.textContent = "⋮";
    menuBtn.title = "Options";

    const dropdown = document.createElement("div");
    dropdown.className = "asset-dropdown hidden";

    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const inUse = state.clips.some((c) => c.assetPath === asset.path);
      if (inUse) {
        showStatus("Cannot delete asset currently in use on timeline", true);
      } else {
        state.assets = state.assets.filter((a) => a.path !== asset.path);
        if (state.selectedPath === asset.path) {
          state.selectedPath = null;
          elements.video.src = "";
          elements.image.src = "";
          elements.audio.src = "";
        }
        renderAssets();
      }
    });

    const subMenu = document.createElement("div");
    subMenu.className = "asset-submenu";
    subMenu.style.display = "none";
    subMenu.style.flexDirection = "column";
    subMenu.style.background = "#15161a";
    subMenu.style.borderTop = "1px solid #2a2c33";
    subMenu.style.borderBottom = "1px solid #2a2c33";

    const addToBtn = document.createElement("button");
    addToBtn.textContent = "Add to ▼";

    addToBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      subMenu.style.display = subMenu.style.display === "none" ? "flex" : "none";
      positionAssetDropdown(dropdown, menuBtn);
    });

    const isAudio = asset.type === "audio";
    const tracks = state.tracks.filter((t) => (t.kind === "audio") === isAudio);

    for (const track of tracks) {
      const trackBtn = document.createElement("button");
      trackBtn.textContent = track.name;
      trackBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        insertAssetToTrack(asset, track.id);
        dropdown.classList.add("hidden");
        subMenu.style.display = "none";
      });
      subMenu.append(trackBtn);
    }

    dropdown.append(addToBtn, subMenu, delBtn);

    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = dropdown.classList.contains("hidden");
      closeAssetDropdowns();
      if (willOpen) {
        dropdown.classList.remove("hidden");
        positionAssetDropdown(dropdown, menuBtn);
      }
    });

    menuContainer.append(menuBtn, dropdown);
    card.append(mainArea, menuContainer);

    elements.assetList.append(card);
  }
}

function closeAssetDropdowns() {
  for (const dropdown of elements.assetList.querySelectorAll(
    ".asset-dropdown:not(.hidden)",
  )) {
    dropdown.classList.add("hidden");
    const subMenu = dropdown.querySelector(".asset-submenu");
    if (subMenu) subMenu.style.display = "none";
  }
}

function positionAssetDropdown(dropdown, anchor) {
  const rect = anchor.getBoundingClientRect();
  const menuRect = dropdown.getBoundingClientRect();
  const margin = 8;
  let left = rect.right - menuRect.width;
  if (left < margin) left = margin;
  if (left + menuRect.width > window.innerWidth - margin) {
    left = window.innerWidth - menuRect.width - margin;
  }
  let top = rect.bottom + 4;
  if (top + menuRect.height > window.innerHeight - margin) {
    top = Math.max(margin, rect.top - menuRect.height - 4);
  }
  dropdown.style.left = `${Math.round(left)}px`;
  dropdown.style.top = `${Math.round(top)}px`;
}

document.addEventListener("click", (e) => {
  for (const dropdown of elements.assetList.querySelectorAll(
    ".asset-dropdown:not(.hidden)",
  )) {
    if (!dropdown.parentElement?.contains(e.target)) {
      dropdown.classList.add("hidden");
      const subMenu = dropdown.querySelector(".asset-submenu");
      if (subMenu) subMenu.style.display = "none";
    }
  }
});

elements.assetList.addEventListener("scroll", closeAssetDropdowns);

function playbackElement() {
  if (elements.video.classList.contains("visible")) return elements.video;
  if (!state.timelinePreview && elements.audio.classList.contains("visible")) {
    return elements.audio;
  }
  return elements.overlayStage.querySelector("audio.composition-audio");
}

function playbackClip(media = playbackElement()) {
  if (!media) return null;
  if (media === elements.video) {
    return state.timelinePreview
      ? state.clips.find((candidate) => candidate.id === state.baseClipId)
      : selectedClip();
  }
  return (
    state.clips.find((candidate) => candidate.id === media.dataset.clipId) ||
    null
  );
}

function projectDuration() {
  return Math.max(0, Timeline.timelineEnd(state.clips));
}

function updatePlayback(media = playbackElement()) {
  if (!media) return;
  const current = state.timelinePreview
    ? state.playhead
    : media.currentTime || 0;
  const total = state.timelinePreview ? projectDuration() : media.duration || 0;

  elements.currentTime.textContent = formatTime(current);
  elements.duration.textContent = formatTime(total);
  elements.seek.value = String(current);
  elements.seek.max = String(total);
  elements.play.textContent = media.paused ? "▶" : "❚❚";
  if (elements.fullscreenPlay) {
    elements.fullscreenPlay.textContent = media.paused ? "▶" : "❚❚";
  }
}

for (const evtName of ["pointerdown", "mousedown", "wheel"]) {
  elements.fullscreenControls.addEventListener(evtName, (event) => {
    event.stopPropagation();
  });
}

elements.fullscreenPlay.addEventListener("click", (event) => {
  event.stopPropagation();
  togglePlayback();
});

elements.fullscreenProgress.addEventListener("input", (event) => {
  event.stopPropagation();
  const duration = projectDuration();
  const time = Number(elements.fullscreenProgress.value) * duration;
  seekTimelineTo(time);
});

function applyPendingVideoSeek() {
  if (!Number.isFinite(state.pendingVideoSeek) || elements.video.readyState < 1)
    return;
  const target = clamp(
    state.pendingVideoSeek,
    0,
    elements.video.duration || state.pendingVideoSeek,
  );
  if (Math.abs(elements.video.currentTime - target) > 0.05) {
    elements.video.currentTime = target;
  }
  state.pendingVideoSeek = null;
  updatePlayback();
}

function selectAsset(asset, options = {}) {
  const {
    keepView = false,
    fromComposition = false,
    preserveSelection = false,
  } = options;
  const alreadyLoaded = state.loadedAssetPath === asset.path;

  if (!preserveSelection) {
    state.selectedPath = asset.path;
    elements.selectedName.textContent = asset.name;
  }
  elements.previewEmpty.classList.add("hidden");

  if (!alreadyLoaded) {
    elements.video.pause();
    elements.audio.pause();
    elements.video.removeAttribute("src");
    elements.audio.removeAttribute("src");
    elements.image.removeAttribute("src");
    elements.video.classList.remove("visible");
    elements.audio.classList.remove("visible");
    elements.image.classList.remove("visible");

    if (asset.type === "video") {
      elements.video.src = asset.url;
      elements.video.classList.add("visible");
      elements.video.load();
      elements.play.disabled = false;
      elements.seek.disabled = false;
    } else if (asset.type === "audio") {
      elements.audio.src = asset.url;
      elements.audio.classList.add("visible");
      elements.audio.load();
      elements.play.disabled = false;
      elements.seek.disabled = false;
    } else {
      elements.image.src = asset.url;
      elements.image.classList.add("visible");
      elements.play.disabled = true;
      elements.seek.disabled = true;
      elements.seek.value = "0";
      elements.currentTime.textContent = "00:00";
      elements.duration.textContent = "PHOTO";
    }

    state.loadedAssetPath = asset.path;
  } else if (asset.type === "video") {
    elements.video.classList.add("visible");
    elements.audio.classList.remove("visible");
    elements.image.classList.remove("visible");
    elements.play.disabled = false;
    elements.seek.disabled = false;
  } else if (asset.type === "audio") {
    elements.audio.classList.add("visible");
    elements.video.classList.remove("visible");
    elements.image.classList.remove("visible");
    elements.play.disabled = false;
    elements.seek.disabled = false;
  } else {
    elements.image.classList.add("visible");
    elements.video.classList.remove("visible");
    elements.audio.classList.remove("visible");
    elements.play.disabled = true;
    elements.seek.disabled = true;
  }

  if (!keepView) resetView();
  if (!fromComposition) {
    resetMediaClipStyle(elements.video);
    resetMediaClipStyle(elements.image);
    state.baseClipId = null;
    state.compositionSignature = "";
    elements.overlayStage.replaceChildren();
    renderAssets();
  }
  updateAddToTimelineButton();
  applyPendingVideoSeek();
}

function ingestMediaItems(pickedItems, skippedCount = 0) {
  if (pickedItems.length === 0) {
    if (skippedCount > 0) {
      showStatus("Only video, photo, and audio files are supported", true);
    }
    return;
  }

  let selected = null;
  let changed = false;
  let addedCount = 0;
  for (const picked of pickedItems) {
    let asset = state.assets.find((item) => item.path === picked.path);
    if (!asset) {
      asset = {
        ...picked,
        duration:
          picked.type === "image"
            ? 5
            : Number.isFinite(picked.duration)
              ? picked.duration
              : null,
      };
      state.assets.push(asset);
      changed = true;
      addedCount += 1;
    } else {
      if (!asset.width && picked.width) {
        asset.width = picked.width;
        asset.height = picked.height;
        changed = true;
      }
      if (picked.hasAudio && !asset.hasAudio) {
        asset.hasAudio = true;
        changed = true;
      }
      if (
        !Number.isFinite(asset.duration) &&
        Number.isFinite(picked.duration)
      ) {
        asset.duration = picked.duration;
        changed = true;
      }
    }
    selected ||= asset;
  }

  const detectedCanvas = detectCanvasFromAsset(selected, false);
  const detectedFps = detectFpsFromAsset(selected, false);
  state.selectedClipId = null;
  state.timelinePreview = false;
  selectAsset(selected);
  renderTimeline();
  if (changed || detectedCanvas || detectedFps) commitEdit();

  if (addedCount > 0) {
    const skippedNote =
      skippedCount > 0 ? ` (${skippedCount} unsupported skipped)` : "";
    showStatus(
      `${addedCount} media file${addedCount === 1 ? "" : "s"} added${skippedNote}`,
    );
  } else {
    showStatus("Selected media already exists in this project");
  }
}

async function addMedia() {
  elements.addMedia.disabled = true;
  try {
    const result = await window.anonEditor.pickMedia();
    const pickedItems = Array.isArray(result) ? result : result ? [result] : [];
    ingestMediaItems(pickedItems);
  } finally {
    elements.addMedia.disabled = false;
  }
}

function isExternalFileDrag(event) {
  return (
    !state.assetDragPath &&
    Array.from(event.dataTransfer?.types || []).includes("Files")
  );
}

async function handleExternalMediaDrop(files) {
  const fileList = Array.from(files || []);
  if (fileList.length === 0) return;
  elements.addMedia.disabled = true;
  try {
    const result = await window.anonEditor.importMediaFiles(fileList);
    if (!result) return;
    ingestMediaItems(result.media || [], result.skipped || 0);
  } catch (error) {
    showStatus(`Could not import dropped files: ${error.message}`, true);
  } finally {
    elements.addMedia.disabled = false;
  }
}

function insertAssetToTrack(asset, trackId, startTime = null) {
  if (!asset || !Number.isFinite(asset.duration)) return;
  const track = state.tracks.find((candidate) => candidate.id === trackId);
  if (!track) return;

  const explicitStart = Number.isFinite(startTime)
    ? Math.max(0, startTime)
    : null;
  const clip =
    asset.type === "audio"
      ? Timeline.createAudioAssetClip({
          id: crypto.randomUUID(),
          asset,
          start: explicitStart ?? 0,
          trackId: track.id,
        })
      : Timeline.createClip({
          id: crypto.randomUUID(),
          asset,
          start: explicitStart ?? 0,
          trackId: track.id,
        });
  if (explicitStart === null) {
    state.clips = Timeline.appendClip(state.clips, clip);
  } else {
    state.clips = Timeline.enforceMagneticV1([...state.clips, clip]);
  }
  state.activeTrackId = track.id;
  state.selectedClipId = clip.id;
  state.timelinePreview = true;
  state.playhead = state.clips.find(
    (candidate) => candidate.id === clip.id,
  ).start;
  renderTimeline();
  renderComposition();
  ensurePlayheadVisible();
  commitEdit();
}

function nextVideoTrackName() {
  const number =
    Math.max(
      1,
      ...state.tracks
        .filter((candidate) => trackKind(candidate.id) === "video")
        .map((candidate) => trackNumber(candidate.id)),
    ) + 1;
  return `V${number}`;
}

function resolveAssetDropTarget(asset, event) {
  const rawTime = timelineTimeFromPointer(event);
  const dropTime = state.timelineSnapEnabled
    ? Timeline.smartSnapTime(
        rawTime,
        state.pixelsPerSecond,
        state.clips,
        state.playhead,
      )
    : rawTime;
  const lane = document
    .elementFromPoint(event.clientX, event.clientY)
    ?.closest(".track-lane");
  const laneTrackId = lane?.dataset.trackId || null;

  if (asset.type === "audio") {
    if (laneTrackId && trackKind(laneTrackId) === "audio") {
      const track = state.tracks.find((t) => t.id === laneTrackId);
      return {
        trackId: laneTrackId,
        create: null,
        label: track?.name || laneTrackId.toUpperCase(),
        time: dropTime,
      };
    }
    const existingAudio = state.tracks.find(
      (t) => trackKind(t.id) === "audio",
    );
    if (existingAudio) {
      return {
        trackId: existingAudio.id,
        create: null,
        label: existingAudio.name,
        time: dropTime,
      };
    }
    return {
      trackId: null,
      create: "audio",
      label: "+ A1",
      time: dropTime,
    };
  }

  if (laneTrackId && trackKind(laneTrackId) === "video") {
    const track = state.tracks.find((t) => t.id === laneTrackId);
    return {
      trackId: laneTrackId,
      create: null,
      label: track?.name || laneTrackId.toUpperCase(),
      time: dropTime,
    };
  }

  const v1 = state.tracks.find((t) => t.id === "v1");
  if (v1 && !hasClipsOnTrack("v1")) {
    return {
      trackId: "v1",
      create: null,
      label: "V1",
      time: dropTime,
    };
  }

  return {
    trackId: null,
    create: "video",
    label: `+ ${nextVideoTrackName()}`,
    time: dropTime,
  };
}

function clearTimelineDropFeedback() {
  for (const lane of elements.trackLanes.querySelectorAll(
    ".track-lane.drop-target",
  )) {
    lane.classList.remove("drop-target");
  }
  elements.timelineScroll.classList.remove("drop-new-track");
  elements.timelineDropIndicator.hidden = true;
}

function updateTimelineDropFeedback(target) {
  clearTimelineDropFeedback();
  if (target.trackId) {
    const lane = elements.trackLanes.querySelector(
      `[data-track-id="${target.trackId}"]`,
    );
    lane?.classList.add("drop-target");
  } else {
    elements.timelineScroll.classList.add("drop-new-track");
  }
  elements.timelineDropIndicator.hidden = false;
  elements.timelineDropIndicator.style.left = `${target.time * state.pixelsPerSecond}px`;
  elements.timelineDropIndicator.firstElementChild.textContent =
    `${target.label} · ${formatTimelineTime(target.time)}`;
}

function addSelectedAssetToTimeline() {
  const asset = selectedAsset();
  if (!asset || !Number.isFinite(asset.duration)) return;
  const track =
    asset.type === "audio" ? ensureAudioTrack() : targetVideoTrack();
  if (!track) return;
  insertAssetToTrack(asset, track.id);
}

const RULER_STEPS = [
  0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600,
];

function rulerStep() {
  const minLabelPixels = 76;
  for (const step of RULER_STEPS) {
    if (step * state.pixelsPerSecond >= minLabelPixels) return step;
  }
  return 3600;
}

function updateTimelineControls() {
  const clip = selectedClip();
  const canSplit =
    clip &&
    state.playhead > clip.start + Timeline.MIN_CLIP_DURATION &&
    state.playhead < Timeline.clipEnd(clip) - Timeline.MIN_CLIP_DURATION;
  elements.splitClip.disabled = !canSplit;
  elements.deleteClip.disabled = !clip && !selectedAsset();
  elements.editText.disabled = clip?.type !== "text";
  const textKeyframes = textKeyframeCount(clip);
  elements.addTextKeyframe.textContent =
    clip?.type === "text" && textHasKeyframeAtPlayhead(clip)
      ? `Update key (${textKeyframes})`
      : `Keyframe (${textKeyframes})`;
  elements.addTextKeyframe.disabled =
    clip?.type !== "text" ||
    state.playhead < clip.start ||
    state.playhead >= Timeline.clipEnd(clip);
  elements.clearTextKeyframes.textContent =
    textKeyframes > 0 ? `Clear keys (${textKeyframes})` : "Clear keys";
  elements.clearTextKeyframes.disabled =
    clip?.type !== "text" || !textHasKeyframes(clip);
  elements.editBlur.disabled = clip?.type !== "blur";
  elements.clipFx.disabled = selectedFxClips().length === 0;
  elements.clipTransition.disabled = selectedMediaClips().length === 0;
  elements.clipTransition.classList.toggle(
    "active",
    selectedMediaClips().some(
      (c) => c.transition?.type && c.transition.type !== "none",
    ),
  );
  elements.timelineTimecode.textContent = formatTimelineTime(state.playhead);
  updateAudioControls();
  updateAddToTimelineButton();
  updateEditControls();
}

function updatePlayheadVisual(lightweight = false) {
  elements.playhead.style.left = `${state.playhead * state.pixelsPerSecond}px`;
  if (lightweight) {
    elements.timelineTimecode.textContent = formatTimelineTime(state.playhead);
  } else {
    updateTimelineControls();
  }
  if (document.fullscreenElement) {
    const duration = projectDuration();
    elements.fullscreenTime.textContent = formatTimelineTime(state.playhead);
    elements.fullscreenDuration.textContent = formatTimelineTime(duration);
    elements.fullscreenProgress.value =
      duration > 0 ? state.playhead / duration : 0;
  }
}

function renderRuler(totalSeconds) {
  elements.timelineRuler.replaceChildren();
  const majorStep = rulerStep();
  const showMinor = majorStep * state.pixelsPerSecond >= 40;
  const step = showMinor ? majorStep / 2 : majorStep;
  const fragment = document.createDocumentFragment();

  for (let index = 0; ; index += 1) {
    const time = Math.round(index * step * 1000) / 1000;
    if (time > totalSeconds + step / 2) break;
    const major = !showMinor || index % 2 === 0;
    const tick = document.createElement("div");
    tick.className = `ruler-tick${major ? " major" : ""}`;
    tick.style.left = `${time * state.pixelsPerSecond}px`;

    if (major) {
      const label = document.createElement("span");
      label.textContent = formatTime(time);
      tick.append(label);
    }

    fragment.append(tick);
  }
  elements.timelineRuler.append(fragment);
}

function beginClipDrag(event, clipId, mode) {
  const clip = state.clips.find((candidate) => candidate.id === clipId);
  if (!clip || event.button !== 0) return;

  event.preventDefault();
  event.stopPropagation();

  if (mode === "move" && event.shiftKey) {
    if (isClipSelected(clipId)) {
      state.selectedClipIds.delete(clipId);
      state.selectedClipId = [...state.selectedClipIds][0] || null;
    } else {
      if (state.selectedClipId) state.selectedClipIds.add(state.selectedClipId);
      state.selectedClipIds.add(clipId);
      state.selectedClipId = clipId;
    }
    renderTimeline();
    updateTimelineControls();
    return;
  }

  if (mode !== "move" || !isClipSelected(clipId)) {
    setSingleSelectedClip(clipId);
  } else {
    state.selectedClipId = clipId;
    state.selectedClipIds.add(clipId);
  }

  state.activeTrackId = clip.trackId;
  state.timelinePreview = true;
  state.timelineDrag = {
    mode,
    startX: event.clientX,
    clipId,
    selectedIds: new Set(state.selectedClipIds),
    baseClip: { ...clip },
    baseClips: state.clips.map((candidate) => ({ ...candidate })),
  };
  selectClipAtTime(
    clip,
    clamp(state.playhead, clip.start, Timeline.clipEnd(clip)),
  );
  renderTimeline();
}

function addTrack(recordHistory = true) {
  const number =
    Math.max(
      1,
      ...state.tracks
        .filter((candidate) => trackKind(candidate.id) === "video")
        .map((candidate) => trackNumber(candidate.id)),
    ) + 1;
  const track = { id: `v${number}`, name: `V${number}`, kind: "video" };
  state.tracks.push(track);
  state.activeTrackId = track.id;
  renderTimeline();
  updateAddToTimelineButton();
  if (recordHistory) commitEdit();
  return track;
}

function deleteTrack(trackId) {
  const track = state.tracks.find((candidate) => candidate.id === trackId);
  if (!canDeleteTrack(track)) return;

  state.tracks = state.tracks.filter((candidate) => candidate.id !== trackId);
  if (state.activeTrackId === trackId) {
    state.activeTrackId =
      state.tracks.find((candidate) => trackKind(candidate.id) === "video")
        ?.id ||
      state.tracks[0]?.id ||
      "v1";
  }
  renderTimeline();
  updateAddToTimelineButton();
  commitEdit();
}

function reorderOverlayTrack(trackId, targetTrackId, place) {
  if (!trackId || !targetTrackId || trackId === targetTrackId) return false;
  const v1 = state.tracks.filter((track) => track.id === "v1");
  const overlays = state.tracks.filter((track) => isOverlayTrack(track));
  const audios = state.tracks.filter((track) => trackKind(track.id) === "audio");

  const visualOverlays = overlays.slice().reverse();
  const fromIndex = visualOverlays.findIndex((track) => track.id === trackId);
  if (fromIndex === -1) return false;

  const [moved] = visualOverlays.splice(fromIndex, 1);
  const targetIndex = visualOverlays.findIndex(
    (track) => track.id === targetTrackId,
  );
  if (targetIndex === -1) return false;

  const insertIndex = place === "after" ? targetIndex + 1 : targetIndex;
  visualOverlays.splice(insertIndex, 0, moved);

  const nextOverlays = visualOverlays.reverse();
  const changed = nextOverlays.some(
    (track, index) => track.id !== overlays[index]?.id,
  );
  if (!changed) return false;

  state.tracks = [...v1, ...nextOverlays, ...audios];
  return true;
}

function clearTrackDragIndicators() {
  for (const el of elements.trackLabelList.querySelectorAll(
    ".dragging-track, .drop-before, .drop-after",
  )) {
    el.classList.remove("dragging-track", "drop-before", "drop-after");
  }
  for (const el of elements.trackLanes.querySelectorAll(
    ".dragging-track, .drop-before, .drop-after",
  )) {
    el.classList.remove("dragging-track", "drop-before", "drop-after");
  }
}

function updateTrackDrag(event) {
  const drag = state.trackDrag;
  if (!drag) return;
  if (!drag.active) {
    if (Math.abs(event.clientY - drag.startY) < 4) return;
    drag.active = true;
  }

  const overlayLabels = [
    ...elements.trackLabelList.querySelectorAll(".track-label.overlay-track"),
  ];
  if (overlayLabels.length < 2) return;

  let targetLabel = overlayLabels[overlayLabels.length - 1];
  let place = "after";
  for (const label of overlayLabels) {
    const rect = label.getBoundingClientRect();
    const midpoint = rect.top + rect.height / 2;
    if (event.clientY < midpoint) {
      targetLabel = label;
      place = "before";
      break;
    }
    targetLabel = label;
    place = "after";
  }

  drag.targetTrackId = targetLabel.dataset.trackId;
  drag.place = place;

  clearTrackDragIndicators();
  const draggedLabel = elements.trackLabelList.querySelector(
    `[data-track-id="${drag.trackId}"]`,
  );
  const draggedLane = elements.trackLanes.querySelector(
    `[data-track-id="${drag.trackId}"]`,
  );
  draggedLabel?.classList.add("dragging-track");
  draggedLane?.classList.add("dragging-track");

  if (drag.targetTrackId && drag.targetTrackId !== drag.trackId) {
    const cls = place === "before" ? "drop-before" : "drop-after";
    targetLabel.classList.add(cls);
    const targetLane = elements.trackLanes.querySelector(
      `[data-track-id="${drag.targetTrackId}"]`,
    );
    targetLane?.classList.add(cls);
  }
}

function endTrackDrag() {
  const drag = state.trackDrag;
  if (!drag) return;
  state.trackDrag = null;
  clearTrackDragIndicators();
  if (!drag.active) return;

  state.suppressTrackClick = true;
  setTimeout(() => {
    state.suppressTrackClick = false;
  }, 0);

  if (
    drag.targetTrackId &&
    drag.targetTrackId !== drag.trackId &&
    reorderOverlayTrack(drag.trackId, drag.targetTrackId, drag.place)
  ) {
    state.activeTrackId = drag.trackId;
    renderTimeline();
    renderComposition();
    updateAddToTimelineButton();
    commitEdit();
  }
}

function renderTrackStructure() {
  elements.trackLabelList.replaceChildren();
  elements.trackLanes.replaceChildren();

  const visualTracks = [
    ...state.tracks
      .filter((track) => trackKind(track.id) === "video")
      .reverse(),
    ...state.tracks.filter((track) => trackKind(track.id) === "audio"),
  ];
  for (const track of visualTracks) {
    const overlay = isOverlayTrack(track);
    const label = document.createElement("div");
    label.className = "track-label";
    label.classList.toggle("overlay-track", overlay);
    label.classList.toggle("active", track.id === state.activeTrackId);
    label.dataset.trackId = track.id;
    if (overlay) {
      label.title = `Drag up/down to reorder ${track.name}`;
    }
    const emptyTrack = !hasClipsOnTrack(track.id);
    const name = document.createElement("strong");
    name.textContent = track.name;
    const type = document.createElement("span");
    type.textContent =
      trackKind(track.id) === "audio"
        ? "Audio"
        : track.id === "v1"
          ? "Base"
          : "Overlay";
    label.append(name, type);
    if (canDeleteTrack(track)) {
      const remove = document.createElement("button");
      remove.className = "track-delete";
      remove.type = "button";
      remove.title = `Delete empty ${track.name}`;
      remove.textContent = "×";
      remove.addEventListener("click", (event) => {
        event.stopPropagation();
        deleteTrack(track.id);
      });
      label.append(remove);
    }
    if (overlay) {
      label.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || event.target.closest(".track-delete")) return;
        event.preventDefault();
        state.trackDrag = {
          trackId: track.id,
          startY: event.clientY,
          active: false,
          targetTrackId: null,
          place: null,
        };
      });
    }
    label.addEventListener("click", () => {
      if (state.suppressTrackClick) return;
      state.selectedClipId = null;
      state.activeTrackId = track.id;
      renderTimeline();
      updateAddToTimelineButton();
    });
    elements.trackLabelList.append(label);

    const lane = document.createElement("div");
    lane.className = `track-lane ${trackKind(track.id)}`;
    lane.classList.toggle("active", track.id === state.activeTrackId);
    lane.dataset.trackId = track.id;
    lane.style.backgroundSize = `${state.pixelsPerSecond}px 100%`;
    lane.addEventListener("pointerdown", (event) => {
      if (event.target !== lane || event.button !== 0) return;
      event.preventDefault();
      clearSelectedClips();
      state.activeTrackId = track.id;
      state.timelinePreview = true;
      const contentRect = elements.timelineContent.getBoundingClientRect();
      state.marqueeDrag = {
        startClientX: event.clientX,
        startClientY: event.clientY,
        startX: event.clientX - contentRect.left,
        startY: event.clientY - contentRect.top,
        active: false,
      };
      setPlayhead(timelineTimeFromPointer(event));
      renderTimeline();
    });

    if (emptyTrack) {
      const empty = document.createElement("div");
      empty.className = "timeline-empty";
      empty.textContent =
        track.id === state.activeTrackId
          ? `Add media or text to ${track.name}`
          : `${track.name} is empty`;
      lane.append(empty);
    }
    elements.trackLanes.append(lane);
  }
}

function renderClips() {
  for (const clip of state.clips) {
    const lane = elements.trackLanes.querySelector(
      `[data-track-id="${clip.trackId}"]`,
    );
    if (!lane) continue;
    lane.querySelector(".timeline-empty")?.remove();

    const element = document.createElement("div");
    element.className = `timeline-clip ${clip.type}`;
    element.classList.toggle("selected", isClipSelected(clip.id));
    element.classList.toggle(
      "dragging",
      state.timelineDrag &&
        state.timelineDrag.mode !== "playhead" &&
        (state.timelineDrag.clipId === clip.id ||
          state.timelineDrag.selectedIds?.has(clip.id)),
    );
    element.style.left = `${clip.start * state.pixelsPerSecond}px`;
    element.style.width = `${Math.max(9, Timeline.clipDuration(clip) * state.pixelsPerSecond)}px`;
    element.dataset.clipId = clip.id;
    element.title = `${clip.assetName} — ${formatTimelineTime(Timeline.clipDuration(clip))}`;

    const leftHandle = document.createElement("span");
    leftHandle.className = "clip-handle left";
    leftHandle.addEventListener("pointerdown", (event) =>
      beginClipDrag(event, clip.id, "trim-left"),
    );

    const body = document.createElement("span");
    body.className = "clip-body";
    if (clip.transition?.type && clip.transition.type !== "none") {
      const trBadge = document.createElement("span");
      trBadge.className = "clip-transition-badge";
      trBadge.textContent = "⇄";
      trBadge.title = `Transition: ${clip.transition.type} (${clip.transition.duration}s)`;
      body.append(trBadge);
    }
    const label = document.createElement("strong");
    const fxTags = [];
    if (Timeline.clipSpeed(clip) !== 1) fxTags.push(`${Timeline.clipSpeed(clip)}x`);
    if (Number(clip.pitch) && clip.pitch !== 0) {
      fxTags.push(`${clip.pitch > 0 ? "+" : ""}${clip.pitch}st`);
    }
    const baseName =
      clip.type === "compound" ? `▣ ${clip.assetName}` : clip.assetName;
    label.textContent =
      fxTags.length > 0 ? `${baseName} (${fxTags.join(" · ")})` : baseName;
    body.append(label);

    const rightHandle = document.createElement("span");
    rightHandle.className = "clip-handle right";
    rightHandle.addEventListener("pointerdown", (event) =>
      beginClipDrag(event, clip.id, "trim-right"),
    );

    element.append(leftHandle, body, rightHandle);

    if (clip.keyframes && clip.keyframes.length > 0) {
      const markers = document.createElement("div");
      markers.className = "clip-keyframes";
      const clipDur = Timeline.clipDuration(clip);
      for (const kf of clip.keyframes) {
        const percent = ((kf.time - clip.sourceIn) / clipDur) * 100;
        if (percent >= 0 && percent <= 100) {
          const dot = document.createElement("div");
          dot.className = "keyframe-marker";
          dot.style.left = `${percent}%`;
          markers.appendChild(dot);
        }
      }
      element.append(markers);
    }
    element.addEventListener("pointerdown", (event) => {
      if (event.target.classList.contains("clip-handle")) return;
      beginClipDrag(event, clip.id, "move");
    });
    if (clip.type === "text") {
      element.addEventListener("dblclick", (event) => {
        event.stopPropagation();
        state.selectedClipId = clip.id;
        openTextDialog("edit");
      });
    } else if (clip.type === "blur") {
      element.addEventListener("dblclick", (event) => {
        event.stopPropagation();
        state.selectedClipId = clip.id;
        openBlurDialog("edit");
      });
    } else if (clip.type === "compound") {
      element.addEventListener("dblclick", (event) => {
        event.stopPropagation();
        enterCompoundClip(clip.id);
      });
    }
    lane.append(element);
  }
}

function renderTimeline() {
  const visibleWidth = elements.timelineScroll.clientWidth || 800;
  const end = Math.max(15, Timeline.timelineEnd(state.clips) + 5);
  const width = Math.max(visibleWidth, Math.ceil(end * state.pixelsPerSecond));
  const timelineHeight = 28 + state.tracks.length * 80;
  elements.timelineContent.style.width = `${width}px`;
  elements.timelineContent.style.height = `${timelineHeight}px`;
  elements.trackLanes.style.height = `${state.tracks.length * 80}px`;
  renderRuler(width / state.pixelsPerSecond);
  renderTrackStructure();
  renderClips();
  updatePlayheadVisual();
}

function ensurePlayheadVisible() {
  const x = state.playhead * state.pixelsPerSecond;
  const left = elements.timelineScroll.scrollLeft;
  const right = left + elements.timelineScroll.clientWidth;
  if (x < left + 25) elements.timelineScroll.scrollLeft = Math.max(0, x - 25);
  else if (x > right - 25) {
    elements.timelineScroll.scrollLeft =
      x - elements.timelineScroll.clientWidth + 25;
  }
}

function selectClipAtTime(clip, timelineTime) {
  state.selectedClipId = clip.id;
  state.activeTrackId = clip.trackId;
  state.timelinePreview = true;
  state.playhead = clamp(timelineTime, clip.start, Timeline.clipEnd(clip));
  const asset = assetForClip(clip);
  if (asset?.type === "video") {
    state.pendingVideoSeek =
      clip.sourceIn + (state.playhead - clip.start) * Timeline.clipSpeed(clip);
  }
  renderComposition();
}

function previewClipAtTime(clip, timelineTime) {
  state.timelinePreview = true;
  state.playhead = clamp(timelineTime, clip.start, Timeline.clipEnd(clip));
  const asset = assetForClip(clip);
  if (asset?.type === "video") {
    state.pendingVideoSeek =
      clip.sourceIn + (state.playhead - clip.start) * Timeline.clipSpeed(clip);
  }
  renderComposition();
}

function setPlayhead(time, syncPreview = true) {
  const maximum = Math.max(Timeline.timelineEnd(state.clips), 0);
  state.playhead = clamp(time, 0, maximum);
  const selected = selectedClip();
  const selectedIsActive =
    selected &&
    state.playhead >= selected.start &&
    state.playhead < Timeline.clipEnd(selected);
  const clip = selectedIsActive ? selected : topClipAtPlayhead();

  if (syncPreview && clip) previewClipAtTime(clip, state.playhead);
  else if (!clip) {
    state.selectedClipId = null;
    elements.video.pause();
    renderComposition();
  }

  updatePlayheadVisual();
}

function stepPlayheadFrames(frameDelta) {
  if (Timeline.timelineEnd(state.clips) <= 0) return;
  elements.video.pause();
  elements.audio.pause();
  pauseOverlayVideos();
  const fps = currentFps();
  const rawNext = Math.max(0, state.playhead + frameDelta / fps);
  const nextTime = Math.round((Math.round(rawNext * fps) / fps) * 10000) / 10000;
  setPlayhead(nextTime);
  ensurePlayheadVisible();
}

function seekTimelineTo(time) {
  setPlayhead(time);
  ensurePlayheadVisible();
}

function timelineTimeFromPointer(event) {
  const rect = elements.timelineContent.getBoundingClientRect();
  return Math.max(0, (event.clientX - rect.left) / state.pixelsPerSecond);
}

function splitAtPlayhead() {
  const clip =
    selectedClip() && Timeline.findClipAt([selectedClip()], state.playhead)
      ? selectedClip()
      : Timeline.findClipAt(state.clips, state.playhead);
  if (!clip) return;

  const result = Timeline.splitClip(
    state.clips,
    clip.id,
    state.playhead,
    crypto.randomUUID(),
  );
  if (!result.rightId) return;

  state.clips = result.clips;
  setSingleSelectedClip(result.rightId);
  renderTimeline();
  renderComposition();
  commitEdit();
}

function joinSelectedIntoCompound() {
  const selected = selectedClipsList();
  if (selected.length < 2) return;
  const selectedIds = new Set(selected.map((c) => c.id));
  const sortedByTrack = [...selected].sort(
    (a, b) => trackOrder(a.trackId) - trackOrder(b.trackId) || a.start - b.start,
  );
  const destTrackId = sortedByTrack.some((c) => c.trackId === "v1")
    ? "v1"
    : sortedByTrack[0].trackId;
  const compound = Timeline.createCompoundClip({
    id: crypto.randomUUID(),
    clips: selected,
    tracks: state.tracks,
    trackId: destTrackId,
  });
  const remaining = state.clips.filter((c) => !selectedIds.has(c.id));
  state.clips = Timeline.enforceMagneticV1([...remaining, compound]);
  setSingleSelectedClip(compound.id);
  renderTimeline();
  renderComposition();
  commitEdit();
  showStatus(`Joined ${selected.length} clips into Compound (klik 2x untuk buka)`);
}

function unpackSelectedCompound() {
  const compounds = selectedClipsList().filter((c) => c.type === "compound");
  if (compounds.length === 0) return;
  let nextClips = state.clips;
  const allUnpackedIds = [];
  for (const comp of compounds) {
    const res = Timeline.unpackCompoundClip(nextClips, comp.id);
    nextClips = res.clips;
    allUnpackedIds.push(...res.unpackedIds);
    for (const tr of res.tracks || []) {
      if (!state.tracks.some((existing) => existing.id === tr.id)) {
        state.tracks.push({ ...tr });
      }
    }
  }
  state.clips = nextClips;
  state.selectedClipIds = new Set(allUnpackedIds);
  state.selectedClipId = allUnpackedIds[0] || null;
  renderTimeline();
  renderComposition();
  commitEdit();
  showStatus(`Unpacked into ${allUnpackedIds.length} clips`);
}

function enterCompoundClip(compoundId) {
  const comp = state.clips.find(
    (c) => c.id === compoundId && c.type === "compound",
  );
  if (!comp) return;
  if (state.timelinePlaying) toggleTimelinePlayback();
  state.compoundStack.push({
    compoundId: comp.id,
    compoundName: comp.assetName,
    parentClips: structuredClone(state.clips),
    parentTracks: structuredClone(state.tracks),
    parentPlayhead: state.playhead,
  });
  state.tracks =
    Array.isArray(comp.tracks) && comp.tracks.length > 0
      ? structuredClone(comp.tracks)
      : [{ id: "v1", name: "V1", kind: "video" }];
  state.clips = structuredClone(comp.clips || []);
  state.playhead = 0;
  clearSelectedClips();
  renderTimeline();
  renderComposition();
  updateEditControls();
  showStatus(`Opened ${comp.assetName} — klik "Kembali ke Timeline Utama" jika selesai`);
}

function exitCompoundClip(record = true) {
  if (state.compoundStack.length === 0) return;
  if (state.timelinePlaying) toggleTimelinePlayback();
  const frame = state.compoundStack.pop();
  const editedInnerClips = structuredClone(state.clips);
  const editedInnerTracks = structuredClone(state.tracks);
  const maxEnd = Math.max(
    Timeline.MIN_CLIP_DURATION,
    ...editedInnerClips.map(Timeline.clipEnd),
  );
  const nextParentClips = frame.parentClips.map((c) => {
    if (c.id !== frame.compoundId) return c;
    return {
      ...c,
      assetName: `Compound (${editedInnerClips.length} clips)`,
      clips: editedInnerClips,
      tracks: editedInnerTracks,
      sourceOut: Math.max(Timeline.MIN_CLIP_DURATION, Math.round(maxEnd * 10000) / 10000),
      assetDuration: Math.max(Timeline.MIN_CLIP_DURATION, Math.round(maxEnd * 10000) / 10000),
    };
  });
  state.tracks = frame.parentTracks;
  state.clips = Timeline.enforceMagneticV1(nextParentClips);
  state.playhead = frame.parentPlayhead;
  setSingleSelectedClip(frame.compoundId);
  renderTimeline();
  renderComposition();
  updateEditControls();
  if (record) commitEdit();
}

function deleteSelectedClip() {
  if (state.selectedClipIds.size > 1) {
    state.clips = Timeline.deleteClips(state.clips, state.selectedClipIds);
    clearSelectedClips();
    state.playhead = Math.min(
      state.playhead,
      Timeline.timelineEnd(state.clips),
    );
    elements.video.pause();
    renderTimeline();
    renderComposition();
    commitEdit();
    return;
  }

  if (state.selectedClipId) {
    state.clips = Timeline.deleteClip(state.clips, state.selectedClipId);
    clearSelectedClips();
    state.playhead = Math.min(
      state.playhead,
      Timeline.timelineEnd(state.clips),
    );
    elements.video.pause();
    renderTimeline();
    renderComposition();
    commitEdit();
    return;
  }

  const asset = selectedAsset();
  if (!asset) return;
  const referencedClips = state.clips.filter(
    (clip) => clip.assetPath === asset.path,
  );
  if (
    referencedClips.length > 0 &&
    !window.confirm(
      `"${asset.name}" is used by ${referencedClips.length} timeline clip(s). Delete the media and those clips?`,
    )
  ) {
    return;
  }

  elements.video.pause();
  state.assets = state.assets.filter(
    (candidate) => candidate.path !== asset.path,
  );
  state.clips = state.clips.filter((clip) => clip.assetPath !== asset.path);
  state.selectedPath = null;
  state.loadedAssetPath = null;
  state.timelinePreview = state.clips.length > 0;
  state.baseClipId = null;
  state.compositionSignature = "";
  state.playhead = Math.min(state.playhead, Timeline.timelineEnd(state.clips));
  elements.video.removeAttribute("src");
  elements.image.removeAttribute("src");
  elements.video.classList.remove("visible");
  elements.image.classList.remove("visible");
  elements.overlayStage.replaceChildren();
  elements.previewEmpty.classList.remove("hidden");
  elements.selectedName.textContent = "Nothing selected";
  elements.play.disabled = true;
  elements.seek.disabled = true;
  updateAddToTimelineButton();
  renderAssets();
  renderTimeline();
  if (state.timelinePreview) renderComposition();
  else updateTimelineControls();
  commitEdit();
}

function setTimelineZoom(nextPixelsPerSecond, anchorClientX = null) {
  const oldPixelsPerSecond = state.pixelsPerSecond;
  const rect = elements.timelineScroll.getBoundingClientRect();
  const anchorX =
    anchorClientX === null
      ? elements.timelineScroll.clientWidth / 2
      : anchorClientX - rect.left;
  const anchorTime =
    (elements.timelineScroll.scrollLeft + anchorX) /
    Math.max(oldPixelsPerSecond, 0.01);
  state.pixelsPerSecond = clamp(nextPixelsPerSecond, 0.25, 240);
  elements.timelineZoom.value = String(state.pixelsPerSecond);
  renderTimeline();
  elements.timelineScroll.scrollLeft =
    anchorTime * state.pixelsPerSecond - anchorX;
}

function fitTimelineToArea() {
  const totalSeconds = Math.max(15, Timeline.timelineEnd(state.clips) + 5);
  const availableWidth = Math.max(1, elements.timelineScroll.clientWidth - 8);
  state.pixelsPerSecond = clamp(availableWidth / totalSeconds, 0.25, 240);
  elements.timelineZoom.value = String(state.pixelsPerSecond);
  renderTimeline();
  elements.timelineScroll.scrollLeft = 0;
}

function resizeTimeline(event) {
  const drag = state.timelineResizeDrag;
  if (!drag) return;
  const maximum = Math.max(150, window.innerHeight * 0.65);
  const height = clamp(
    drag.startHeight + drag.startY - event.clientY,
    150,
    maximum,
  );
  elements.editorArea.style.setProperty("--timeline-height", `${height}px`);
  updateCanvasSurface();
  updateFpsButtons();
}

function endTimelineResize() {
  if (!state.timelineResizeDrag) return;
  state.timelineResizeDrag = null;
  elements.timelineResizer.classList.remove("dragging");
}

function updateMarqueeSelection(event) {
  const drag = state.marqueeDrag;
  if (!drag) return;
  const dist = Math.hypot(
    event.clientX - drag.startClientX,
    event.clientY - drag.startClientY,
  );
  if (!drag.active && dist < 5) return;
  drag.active = true;

  const contentRect = elements.timelineContent.getBoundingClientRect();
  const curX = event.clientX - contentRect.left;
  const curY = event.clientY - contentRect.top;
  const left = Math.min(drag.startX, curX);
  const top = Math.min(drag.startY, curY);
  const width = Math.abs(curX - drag.startX);
  const height = Math.abs(curY - drag.startY);

  elements.timelineMarquee.hidden = false;
  elements.timelineMarquee.style.left = `${left}px`;
  elements.timelineMarquee.style.top = `${top}px`;
  elements.timelineMarquee.style.width = `${width}px`;
  elements.timelineMarquee.style.height = `${height}px`;

  const boxLeft = Math.min(drag.startClientX, event.clientX);
  const boxRight = Math.max(drag.startClientX, event.clientX);
  const boxTop = Math.min(drag.startClientY, event.clientY);
  const boxBottom = Math.max(drag.startClientY, event.clientY);

  const nextSelected = new Set();
  for (const clipEl of elements.trackLanes.querySelectorAll(".timeline-clip")) {
    const r = clipEl.getBoundingClientRect();
    const hits =
      r.right >= boxLeft &&
      r.left <= boxRight &&
      r.bottom >= boxTop &&
      r.top <= boxBottom;
    clipEl.classList.toggle("selected", hits);
    if (hits) nextSelected.add(clipEl.dataset.clipId);
  }
  state.selectedClipIds = nextSelected;
  state.selectedClipId = [...nextSelected][0] || null;
  updateTimelineControls();
}

function endMarqueeSelection() {
  if (!state.marqueeDrag) return;
  const wasActive = state.marqueeDrag.active;
  state.marqueeDrag = null;
  elements.timelineMarquee.hidden = true;
  if (wasActive) {
    renderTimeline();
    updateTimelineControls();
  }
}

function handleTimelinePointerMove(event) {
  const drag = state.timelineDrag;
  if (!drag) return;
  event.preventDefault();

  if (drag.mode === "playhead") {
    setPlayhead(timelineTimeFromPointer(event));
    return;
  }

  const delta = (event.clientX - drag.startX) / state.pixelsPerSecond;
  const otherClips = state.clips.filter((c) => c.id !== drag.clipId);
  if (drag.mode === "move" && drag.selectedIds && drag.selectedIds.size > 1) {
    const ids = drag.selectedIds;
    const minBaseStart = Math.min(
      ...drag.baseClips.filter((c) => ids.has(c.id)).map((c) => c.start),
    );
    const clampedDelta = Math.max(-minBaseStart, delta);
    state.clips = drag.baseClips.map((c) =>
      ids.has(c.id)
        ? { ...c, start: Math.round(Math.max(0, c.start + clampedDelta) * 10000) / 10000 }
        : c,
    );
  } else if (drag.mode === "move") {
    const lane = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest(".track-lane");
    const requestedTrackId = lane?.dataset.trackId;
    const clipKind = drag.baseClip.type === "audio" ? "audio" : "video";
    const targetTrackId =
      requestedTrackId && trackKind(requestedTrackId) === clipKind
        ? requestedTrackId
        : drag.baseClip.trackId;
    const rawStart = drag.baseClip.start + delta;
    let targetStart = state.timelineSnapEnabled
      ? Timeline.smartSnapTime(
          rawStart,
          state.pixelsPerSecond,
          otherClips,
          state.playhead,
        )
      : rawStart;
    if (
      state.timelineSnapEnabled &&
      Math.abs(targetStart - rawStart) < 0.00005
    ) {
      const rawEnd = rawStart + Timeline.clipDuration(drag.baseClip);
      const snappedEnd = Timeline.smartSnapTime(
        rawEnd,
        state.pixelsPerSecond,
        otherClips,
        state.playhead,
      );
      if (snappedEnd !== rawEnd)
        targetStart = snappedEnd - Timeline.clipDuration(drag.baseClip);
    }
    state.activeTrackId = targetTrackId;
    state.clips = Timeline.moveClip(
      drag.baseClips,
      drag.clipId,
      targetStart,
      targetTrackId,
      false,
    );
  } else if (drag.mode === "trim-left") {
    const targetTime = drag.baseClip.start + delta;
    const liveMagnetic = drag.baseClip.trackId === "v1";
    state.clips = Timeline.trimClipLeft(
      drag.baseClips,
      drag.clipId,
      state.timelineSnapEnabled && !liveMagnetic
        ? Timeline.smartSnapTime(
            targetTime,
            state.pixelsPerSecond,
            otherClips,
            state.playhead,
          )
        : targetTime,
      liveMagnetic,
    );
  } else if (drag.mode === "trim-right") {
    const targetTime = Timeline.clipEnd(drag.baseClip) + delta;
    const liveMagnetic = drag.baseClip.trackId === "v1";
    state.clips = Timeline.trimClipRight(
      drag.baseClips,
      drag.clipId,
      state.timelineSnapEnabled && !liveMagnetic
        ? Timeline.smartSnapTime(
            targetTime,
            state.pixelsPerSecond,
            otherClips,
            state.playhead,
          )
        : targetTime,
      liveMagnetic,
    );
  }

  renderTimeline();
  renderComposition();
}

function endTimelineDrag() {
  if (!state.timelineDrag) return;
  const completedDrag = state.timelineDrag;
  state.timelineDrag = null;
  const preserveOrder =
    completedDrag.mode === "trim-left" || completedDrag.mode === "trim-right";
  state.clips = Timeline.enforceMagneticV1(state.clips, preserveOrder);
  renderTimeline();
  renderComposition();
  if (completedDrag.mode !== "playhead") commitEdit();
}

function compositionKey(activeClips, baseClip) {
  return `${baseClip?.id || "none"}|${activeClips.map((clip) => clip.id).join(",")}`;
}

function overlayVideos() {
  return [
    ...elements.overlayStage.querySelectorAll(
      "video.composition-overlay, audio.composition-audio",
    ),
  ];
}

function pauseOverlayVideos() {
  for (const video of overlayVideos()) video.pause();
}

async function playOverlayVideos() {
  for (const video of overlayVideos()) {
    try {
      await video.play();
    } catch {
      // A layer may still be loading; loadedmetadata will start it when ready.
    }
  }
}

function beginTextPositionDrag(event, clipId) {
  if (event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  state.selectedClipId = clipId;
  const el = event.currentTarget;
  const elRect = el?.getBoundingClientRect?.();
  state.textDrag = {
    clipId,
    grabOffsetX: elRect ? event.clientX - elRect.left : 0,
    grabOffsetY: elRect ? event.clientY - elRect.top : 0,
    elWidth: elRect ? elRect.width : 0,
    elHeight: elRect ? elRect.height : 0,
  };
  renderTimeline();
  renderComposition();
}

function updateTextPosition(event) {
  if (!state.textDrag) return;
  const rect = elements.compositionSurface.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const availW = Math.max(1, rect.width - (state.textDrag.elWidth || 0));
  const availH = Math.max(1, rect.height - (state.textDrag.elHeight || 0));
  const desiredLeft = event.clientX - rect.left - (state.textDrag.grabOffsetX || 0);
  const desiredTop = event.clientY - rect.top - (state.textDrag.grabOffsetY || 0);
  const x = clamp((desiredLeft / availW) * 100, 0, 100);
  const y = clamp((desiredTop / availH) * 100, 0, 100);
  const clip = state.clips.find(
    (candidate) => candidate.id === state.textDrag.clipId,
  );
  state.clips = textHasKeyframes(clip)
    ? Timeline.updateTextClipAtTime(
        state.clips,
        state.textDrag.clipId,
        state.playhead,
        {
          x,
          y,
        },
      )
    : Timeline.updateTextClip(state.clips, state.textDrag.clipId, { x, y });
  renderComposition();
}

function addSelectedTextKeyframe() {
  const clip = selectedTextClip();
  if (
    !clip ||
    state.playhead < clip.start ||
    state.playhead >= Timeline.clipEnd(clip)
  )
    return;
  const position = Timeline.textPositionAt(clip, state.playhead);
  const updating = textHasKeyframeAtPlayhead(clip);
  state.clips = Timeline.updateTextClipAtTime(
    state.clips,
    clip.id,
    state.playhead,
    position,
  );
  const updated = state.clips.find((candidate) => candidate.id === clip.id);
  const count = textKeyframeCount(updated);
  renderTimeline();
  renderComposition();
  commitEdit();
  showStatus(
    `${updating ? "Text keyframe updated" : "Text keyframe added"} (${count})`,
  );
}

function clearSelectedTextKeyframes() {
  const clip = selectedTextClip();
  if (!clip || !textHasKeyframes(clip)) return;
  state.clips = Timeline.clearTextKeyframes(
    state.clips,
    clip.id,
    state.playhead,
  );
  renderTimeline();
  renderComposition();
  commitEdit();
  showStatus("Text keyframes cleared");
}

function evenSpan(value, maximum) {
  const span = Math.max(2, Math.min(maximum, Math.round(value)));
  if (span % 2 === 0) return span;
  return span < maximum ? span + 1 : span - 1;
}

function blurPixelRegion(effect, padding = 0) {
  const canvas = currentCanvas();
  const normalized = Timeline.normalizeBlurEffect(effect);
  const baseWidth = evenSpan(
    canvas.width * (normalized.width / 100),
    canvas.width,
  );
  const baseHeight = evenSpan(
    canvas.height * (normalized.height / 100),
    canvas.height,
  );
  const baseX = Math.min(
    canvas.width - baseWidth,
    Math.max(
      0,
      Math.round(canvas.width * (normalized.x / 100) - baseWidth / 2),
    ),
  );
  const baseY = Math.min(
    canvas.height - baseHeight,
    Math.max(
      0,
      Math.round(canvas.height * (normalized.y / 100) - baseHeight / 2),
    ),
  );
  const left = Math.max(0, baseX - padding);
  const top = Math.max(0, baseY - padding);
  const right = Math.min(canvas.width, baseX + baseWidth + padding);
  const bottom = Math.min(canvas.height, baseY + baseHeight + padding);
  return {
    x: left,
    y: top,
    width: evenSpan(right - left, canvas.width - left),
    height: evenSpan(bottom - top, canvas.height - top),
  };
}

function blurTrackingPoints(clip) {
  const duration = Math.max(
    clip.sourceOut || 0,
    clip.assetDuration || 0,
    Timeline.clipDuration(clip),
  );
  const sourceStart = Number(clip.sourceIn) || 0;
  const sourceEnd =
    Number(clip.sourceOut) || sourceStart + Timeline.clipDuration(clip);
  const keyframes = Timeline.normalizeBlurKeyframes(
    clip.keyframes,
    duration,
    clip.effect,
  );
  return [
    {
      time: Number(clip.start),
      effect: Timeline.blurEffectAt(clip, Number(clip.start)),
    },
    ...keyframes
      .filter(
        (keyframe) =>
          keyframe.time >= sourceStart && keyframe.time <= sourceEnd,
      )
      .map((keyframe) => ({
        time: Number(clip.start) + (keyframe.time - sourceStart),
        effect: keyframe.effect,
      })),
    {
      time: Timeline.clipEnd(clip),
      effect: Timeline.blurEffectAt(clip, Timeline.clipEnd(clip)),
    },
  ]
    .sort((left, right) => left.time - right.time)
    .filter(
      (point, index, list) =>
        index === 0 || Math.abs(point.time - list[index - 1].time) > 0.0001,
    );
}

function interpolateTrackingPosition(points, timelineTime) {
  if (points.length === 0) return { x: 0, y: 0 };
  const time = Number(timelineTime);
  if (time <= points[0].time) return points[0];
  const last = points[points.length - 1];
  if (time >= last.time) return last;
  for (let index = 0; index < points.length - 1; index += 1) {
    const left = points[index];
    const right = points[index + 1];
    if (time >= left.time && time <= right.time) {
      const span = Math.max(0.0001, right.time - left.time);
      const amount = (time - left.time) / span;
      return {
        x: left.x + (right.x - left.x) * amount,
        y: left.y + (right.y - left.y) * amount,
      };
    }
  }
  return last;
}

function exportSafeBlurRegion(clip) {
  const canvas = currentCanvas();
  if (!blurHasTracking(clip)) {
    return blurPixelRegion(Timeline.blurEffectAt(clip, state.playhead), 0);
  }

  const points = blurTrackingPoints(clip);
  const baseRegions = points.map((point) =>
    blurPixelRegion(point.effect, BLUR_EXPORT_SAFE_PADDING_PX),
  );
  const width = evenSpan(
    Math.max(...baseRegions.map((region) => region.width)),
    canvas.width,
  );
  const height = evenSpan(
    Math.max(...baseRegions.map((region) => region.height)),
    canvas.height,
  );
  const positioned = points.map((point) => {
    const effect = Timeline.normalizeBlurEffect(point.effect);
    return {
      time: point.time,
      x: Math.min(
        canvas.width - width,
        Math.max(0, Math.round(canvas.width * (effect.x / 100) - width / 2)),
      ),
      y: Math.min(
        canvas.height - height,
        Math.max(0, Math.round(canvas.height * (effect.y / 100) - height / 2)),
      ),
    };
  });
  const position = interpolateTrackingPosition(positioned, state.playhead);
  return { x: position.x, y: position.y, width, height };
}

function previewBlurPx(strength) {
  const previewHeight = elements.compositionSurface.clientHeight || 540;
  const scale = previewHeight / Math.max(1, currentCanvas().height);
  return Math.max(0.5, strength * 0.58 * scale);
}

function applyBlurRegionStyle(element, region, strength) {
  const canvas = currentCanvas();
  element.style.left = `${((region.x + region.width / 2) / canvas.width) * 100}%`;
  element.style.top = `${((region.y + region.height / 2) / canvas.height) * 100}%`;
  element.style.width = `${(region.width / canvas.width) * 100}%`;
  element.style.height = `${(region.height / canvas.height) * 100}%`;
  element.style.setProperty("--blur-preview", `${previewBlurPx(strength).toFixed(2)}px`);
}

function applyBlurOverlayStyle(element, effect) {
  element.style.left = `${effect.x}%`;
  element.style.top = `${effect.y}%`;
  element.style.width = `${effect.width}%`;
  element.style.height = `${effect.height}%`;
  element.style.setProperty(
    "--blur-preview",
    `${previewBlurPx(effect.strength).toFixed(2)}px`,
  );
}

function applyBlurExportSafeStyle(element, clip) {
  const effect = Timeline.blurEffectAt(clip, state.playhead);
  applyBlurRegionStyle(element, exportSafeBlurRegion(clip), effect.strength);
}

function beginBlurTransform(event, clipId) {
  const clip = state.clips.find((candidate) => candidate.id === clipId);
  if (!clip || clip.type !== "blur" || event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  state.selectedClipId = clipId;
  state.activeTrackId = clip.trackId;
  const effect = Timeline.blurEffectAt(clip, state.playhead);
  state.blurDrag = {
    clipId,
    mode: event.target.dataset.handle ? "resize" : "move",
    handle: event.target.dataset.handle || null,
    startX: event.clientX,
    startY: event.clientY,
    effect,
  };
  renderTimeline();
  renderComposition();
}

function updateBlurTransform(event) {
  const drag = state.blurDrag;
  if (!drag) return;
  const rect = elements.compositionSurface.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const deltaX = ((event.clientX - drag.startX) / rect.width) * 100;
  const deltaY = ((event.clientY - drag.startY) / rect.height) * 100;
  const next = { ...drag.effect };

  if (drag.mode === "move") {
    next.x += deltaX;
    next.y += deltaY;
  } else {
    const growsRight = drag.handle.includes("e") ? 1 : -1;
    const growsDown = drag.handle.includes("s") ? 1 : -1;
    next.width += deltaX * growsRight;
    next.height += deltaY * growsDown;
    next.x += deltaX / 2;
    next.y += deltaY / 2;
  }

  state.clips = Timeline.updateBlurClipAtTime(
    state.clips,
    drag.clipId,
    state.playhead,
    {
      effect: next,
    },
  );
  syncBlurDialogFromClip();
  renderComposition();
}

function endBlurTransform() {
  if (!state.blurDrag) return;
  state.blurDrag = null;
  commitEdit();
}

function renderComposition() {
  if (!state.timelinePreview) return;

  const activeClips = clipsAtPlayhead();
  const mediaClips = activeClips.filter((clip) =>
    ["video", "image"].includes(clip.type),
  );
  const baseClip = mediaClips[0] || null;
  const prevBaseId = state.baseClipId;
  if (
    baseClip &&
    prevBaseId &&
    prevBaseId !== baseClip.id &&
    Timeline.normalizeTransition(baseClip.transition).type !== "none"
  ) {
    const prevClip = findFlattenedClipById(prevBaseId);
    if (prevClip && prevClip.trackId === baseClip.trackId) {
      captureTransitionSnapshotFromStage(baseClip, prevClip);
    }
  }
  state.baseClipId = baseClip?.id || null;
  state.compositionSignature = compositionKey(activeClips, baseClip);
  elements.audio.pause();
  elements.audio.removeAttribute("src");
  elements.audio.classList.remove("visible");
  const oldOverlays = [...elements.overlayStage.children];
  elements.overlayStage.replaceChildren();

  if (baseClip) {
    const asset = assetForClip(baseClip);
    if (asset && !asset.missing) {
      if (asset.type === "video") {
        state.pendingVideoSeek =
          baseClip.sourceIn +
          (state.playhead - baseClip.start) * Timeline.clipSpeed(baseClip);
      }
      selectAsset(asset, {
        keepView: true,
        fromComposition: true,
        preserveSelection: true,
      });
      elements.selectedName.textContent = "Timeline composition";
      applyPendingVideoSeek();
      applyMediaClipStyle(
        asset.type === "video" ? elements.video : elements.image,
        baseClip,
      );
      syncTransitionPreview(baseClip);
      syncVignetteOverlay(baseClip);
      syncBeautyPreview(baseClip, !state.timelinePlaying);
      if (asset.type === "video") {
        applyMediaAudioFx(elements.video, baseClip);
      }
    } else {
      elements.video.pause();
      elements.video.classList.remove("visible");
      elements.image.classList.remove("visible");
      syncTransitionPreview(null);
      elements.play.disabled = true;
      elements.seek.disabled = true;
    }
  } else {
    elements.video.pause();
    elements.video.classList.remove("visible");
    elements.image.classList.remove("visible");
    syncTransitionPreview(null);
    syncVignetteOverlay(null);
    syncBeautyPreview(null, false);
    elements.play.disabled = true;
    elements.seek.disabled = true;
    elements.currentTime.textContent = "00:00";
    elements.duration.textContent = activeClips.some(
      (clip) => clip.type === "text",
    )
      ? "TEXT"
      : "00:00";
    elements.selectedName.textContent = "Timeline composition";
  }

  for (const clip of activeClips) {
    const zIndex = trackOrder(clip.trackId) + 2;

    if (clip.type === "blur") {
      const effect = Timeline.blurEffectAt(clip, state.playhead);
      if (blurHasTracking(clip)) {
        const exportSafe = document.createElement("div");
        exportSafe.className = "blur-export-safe";
        exportSafe.dataset.clipId = clip.id;
        exportSafe.style.zIndex = String(zIndex + 99);
        applyBlurExportSafeStyle(exportSafe, clip);
        elements.overlayStage.append(exportSafe);
      }
      const blur = document.createElement("div");
      blur.className = "blur-overlay";
      blur.classList.toggle("tracking", blurHasTracking(clip));
      blur.classList.toggle("selected", clip.id === state.selectedClipId);
      blur.dataset.clipId = clip.id;
      blur.style.zIndex = String(zIndex + 100);
      applyBlurOverlayStyle(blur, effect);
      blur.title = "Drag to move. Drag a corner to resize.";
      for (const handle of ["nw", "ne", "sw", "se"]) {
        const grip = document.createElement("span");
        grip.className = `blur-handle ${handle}`;
        grip.dataset.handle = handle;
        blur.append(grip);
      }
      blur.addEventListener("pointerdown", (event) =>
        beginBlurTransform(event, clip.id),
      );
      blur.addEventListener("dblclick", (event) => {
        event.stopPropagation();
        state.selectedClipId = clip.id;
        openBlurDialog("edit");
      });
      elements.overlayStage.append(blur);
      continue;
    }

    if (clip.type === "text") {
      const text = document.createElement("div");
      text.className = "text-overlay";
      text.classList.toggle("with-box", Boolean(clip.bgBox));
      text.classList.toggle("selected", clip.id === state.selectedClipId);
      text.dataset.clipId = clip.id;
      text.textContent = clip.text;
      text.style.opacity = String(clipFadeFactor(clip, state.playhead));
      const keyframeCount = textKeyframeCount(clip);
      text.classList.toggle("tracking", keyframeCount > 0);
      text.classList.toggle("keyframe-now", textHasKeyframeAtPlayhead(clip));
      if (keyframeCount > 0) {
        text.dataset.keyframes =
          `${keyframeCount} key${keyframeCount === 1 ? "" : "s"}` +
          `${textHasKeyframeAtPlayhead(clip) ? " • current" : ""}`;
        text.title = "Text has manual position keyframes";
      }
      const position = Timeline.textPositionAt(clip, state.playhead);
      const typo = Timeline.normalizeTextTypography(clip);
      text.style.left = `${position.x}%`;
      text.style.top = `${position.y}%`;
      text.style.transform = `translate(${-position.x}%, ${-position.y}%)`;
      text.style.color = clip.color;
      text.style.fontFamily = typo.fontFamily || "inherit";
      text.style.fontWeight = typo.fontWeight;
      text.style.fontStyle = typo.fontStyle;
      text.style.textAlign = typo.align;
      const previewHeight = elements.compositionSurface.clientHeight || 540;
      const textScale = previewHeight / Math.max(1, currentCanvas().height);
      const scaledFontPx = Math.max(8, clip.fontSize * textScale);
      text.style.fontSize = `${scaledFontPx}px`;
      text.style.lineHeight = `${scaledFontPx + typo.lineSpacing * textScale}px`;
      text.style.padding = clip.bgBox ? `${(10 * textScale).toFixed(1)}px` : "0px";
      if (typo.outlineWidth > 0) {
        const strokePx = Math.max(0.5, typo.outlineWidth * textScale);
        text.style.webkitTextStroke = `${(strokePx * 2).toFixed(2)}px ${typo.outlineColor}`;
      } else {
        text.style.webkitTextStroke = "";
      }
      text.style.textShadow = typo.shadow
        ? `${(2 * textScale).toFixed(2)}px ${(2 * textScale).toFixed(2)}px 0 rgba(0, 0, 0, 0.75)`
        : "none";
      text.style.zIndex = String(zIndex + 200);
      text.addEventListener("pointerdown", (event) => {
        if (event.target.classList.contains("text-resize-handle")) return;
        beginTextPositionDrag(event, clip.id);
      });
      if (clip.id === state.selectedClipId) {
        const resizeHandle = document.createElement("span");
        resizeHandle.className = "text-resize-handle";
        resizeHandle.title = "Tarik untuk ubah ukuran teks";
        resizeHandle.addEventListener("pointerdown", (event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          event.stopPropagation();
          state.textResizeDrag = {
            clipId: clip.id,
            startX: event.clientX,
            startY: event.clientY,
            startSize: Number(clip.fontSize) || 48,
          };
        });
        text.append(resizeHandle);
      }
      text.addEventListener("dblclick", (event) => {
        event.stopPropagation();
        state.selectedClipId = clip.id;
        openTextDialog("edit");
      });
      elements.overlayStage.append(text);
      continue;
    }

    if (clip.type === "audio") {
      const asset = assetForClip(clip);
      if (!asset) continue;
      let audioLayer = oldOverlays.find(
        (o) => o.dataset.clipId === clip.id && o.tagName === "AUDIO",
      );
      if (!audioLayer) {
        audioLayer = oldOverlays.find((o) => {
          if (o.tagName !== "AUDIO") return false;
          const oldClip = findFlattenedClipById(o.dataset.clipId);
          return (
            oldClip &&
            oldClip.assetPath === clip.assetPath &&
            Math.abs(Timeline.clipEnd(oldClip) - clip.start) < 0.05
          );
        });
        if (audioLayer) audioLayer.dataset.clipId = clip.id;
      }

      if (audioLayer) {
        applyMediaAudioFx(audioLayer, clip);
        elements.overlayStage.append(audioLayer);
        oldOverlays.splice(oldOverlays.indexOf(audioLayer), 1);
        continue;
      }

      const audio = document.createElement("audio");
      audio.className = "composition-audio";
      audio.dataset.clipId = clip.id;
      audio.src = asset.url;
      audio.preload = "auto";
      applyMediaAudioFx(audio, clip);
      const sourceTime =
        clip.sourceIn + (state.playhead - clip.start) * Timeline.clipSpeed(clip);
      audio.addEventListener("loadedmetadata", async () => {
        audio.currentTime = clamp(sourceTime, 0, audio.duration || sourceTime);
        if (baseClip?.type !== "video") {
          elements.play.disabled = false;
          elements.seek.disabled = false;
          elements.seek.max = String(audio.duration || clip.sourceOut);
          updatePlayback(audio);
        }
        if (!elements.video.paused) {
          try {
            await audio.play();
          } catch {
            // The base video remains authoritative if detached audio cannot autoplay.
          }
        }
      });
      audio.addEventListener("timeupdate", () => {
        if (
          state.timelinePlaying ||
          baseClip?.type === "video" ||
          audio !== playbackElement()
        )
          return;
        if (audio.currentTime >= clip.sourceOut - 0.02) {
          audio.pause();
          state.playhead = Timeline.clipEnd(clip);
        } else if (audio.currentTime >= clip.sourceIn) {
          state.playhead =
            clip.start +
            (audio.currentTime - clip.sourceIn) / Timeline.clipSpeed(clip);
        }
        updatePlayback(audio);
        updatePlayheadVisual();
        ensurePlayheadVisible();
        syncCompositionDuringPlayback();
      });
      audio.addEventListener("play", () => updatePlayback(audio));
      audio.addEventListener("pause", () => updatePlayback(audio));
      elements.overlayStage.append(audio);
      continue;
    }

    if (clip.id === baseClip?.id) continue;
    const asset = assetForClip(clip);
    if (!asset) continue;
    let layer = oldOverlays.find(
      (o) =>
        o.dataset.clipId === clip.id &&
        (o.tagName === "VIDEO" || o.tagName === "IMG"),
    );
    if (!layer) {
      layer = oldOverlays.find((o) => {
        if (o.tagName !== "VIDEO" && o.tagName !== "IMG") return false;
        const oldClip = findFlattenedClipById(o.dataset.clipId);
        return (
          oldClip &&
          oldClip.assetPath === clip.assetPath &&
          Math.abs(Timeline.clipEnd(oldClip) - clip.start) < 0.05
        );
      });
      if (layer) layer.dataset.clipId = clip.id;
    }

    let mediaEl = layer;
    if (layer) {
      layer.style.zIndex = String(zIndex);
      applyMediaClipStyle(layer, clip);
      if (asset.type === "video") {
        applyMediaAudioFx(layer, clip);
      }
      elements.overlayStage.append(layer);
      oldOverlays.splice(oldOverlays.indexOf(layer), 1);
    } else {
      const layerNew = document.createElement(
        asset.type === "video" ? "video" : "img",
      );
      layerNew.className = "composition-overlay";
      layerNew.dataset.clipId = clip.id;
      layerNew.style.zIndex = String(zIndex);
      layerNew.src = asset.url;
      applyMediaClipStyle(layerNew, clip);

      if (asset.type === "video") {
        applyMediaAudioFx(layerNew, clip);
        layerNew.preload = "auto";
        const sourceTime =
          clip.sourceIn + (state.playhead - clip.start) * Timeline.clipSpeed(clip);
        layerNew.addEventListener("loadedmetadata", async () => {
          layerNew.currentTime = clamp(
            sourceTime,
            0,
            layerNew.duration || sourceTime,
          );
          if (!elements.video.paused) {
            try {
              await layerNew.play();
            } catch {
              // The base video remains authoritative if an overlay cannot autoplay.
            }
          }
        });
      }

      elements.overlayStage.append(layerNew);
      mediaEl = layerNew;
    }

    if (window.FaceBeauty?.isActive(clip.faceBeauty)) {
      let beautyEl = oldOverlays.find(
        (o) => o.dataset.beautyFor === clip.id && o.tagName === "CANVAS",
      );
      if (beautyEl) {
        oldOverlays.splice(oldOverlays.indexOf(beautyEl), 1);
      } else {
        beautyEl = document.createElement("canvas");
        beautyEl.className = "composition-overlay beauty-overlay-canvas";
        beautyEl.dataset.beautyFor = clip.id;
      }
      beautyEl.style.zIndex = String(zIndex);
      elements.overlayStage.append(beautyEl);
      syncOverlayBeautyCanvas(mediaEl, beautyEl, clip, !state.timelinePlaying);
      if (asset.type === "image" && !mediaEl.complete) {
        mediaEl.addEventListener(
          "load",
          () => syncOverlayBeautyCanvas(mediaEl, beautyEl, clip, true),
          { once: true },
        );
      }
    }

    if ((Number(clip.colorAdjustment?.vignette) || 0) > 0.1) {
      const vigEl = document.createElement("div");
      vigEl.className = "clip-vignette-layer";
      vigEl.dataset.vignetteFor = clip.id;
      vigEl.style.zIndex = String(zIndex);
      syncClipVignetteElement(vigEl, clip);
      elements.overlayStage.append(vigEl);
    }
  }

  for (const old of oldOverlays) {
    if (old.pause) old.pause();
    if (old.removeAttribute) old.removeAttribute("src");
    if (old.load) old.load();
  }

  if (baseClip?.type === "video") updatePlayback();
  if (state.timelinePreview) {
    const hasDuration = projectDuration() > 0;
    elements.play.disabled = !hasDuration;
    elements.seek.disabled = !hasDuration;
    elements.seek.max = String(projectDuration());
    elements.seek.value = String(state.playhead);
    elements.currentTime.textContent = formatTime(state.playhead);
    elements.duration.textContent = formatTime(projectDuration());
    elements.play.textContent = state.timelinePlaying ? "❚❚" : "▶";
  }
  updateTimelineControls();
  renderTransformBox();
}

function syncCompositionDuringPlayback() {
  if (!state.timelinePreview) return;
  const activeClips = clipsAtPlayhead();
  const mediaClips = activeClips.filter((clip) =>
    ["video", "image"].includes(clip.type),
  );
  const baseClip = mediaClips[0] || null;
  const nextSignature = compositionKey(activeClips, baseClip);
  if (nextSignature !== state.compositionSignature) {
    renderComposition();
    if (state.timelinePlaying) {
      const media = playbackElement();
      if (media && media.paused) media.play().catch(() => {});
    }
    return;
  }

  if (baseClip) {
    applyMediaClipStyle(
      elements.video.classList.contains("visible")
        ? elements.video
        : elements.image,
      baseClip,
    );
    syncTransitionPreview(baseClip);
    syncVignetteOverlay(baseClip);
    syncBeautyPreview(baseClip, false);
  } else {
    syncTransitionPreview(null);
    syncVignetteOverlay(null);
    syncBeautyPreview(null, false);
  }

  for (const video of overlayVideos()) {
    const clip = findFlattenedClipById(video.dataset.clipId);
    if (!clip || video.readyState < 1) continue;
    const speed = Timeline.clipSpeed(clip);
    if (video.playbackRate !== speed) video.playbackRate = speed;
    const desired = clip.sourceIn + (state.playhead - clip.start) * speed;
    if (Math.abs(video.currentTime - desired) > 0.15)
      video.currentTime = desired;
  }
  applyAudioPreviewLevels();
  updateActiveMediaOverlays();
  updateActiveBlurOverlays();
  updateActiveTextOverlays();
}

function updateActiveMediaOverlays() {
  for (const overlay of elements.overlayStage.querySelectorAll(
    ".timeline-layer",
  )) {
    if (
      overlay.tagName !== "DIV" &&
      overlay.tagName !== "VIDEO" &&
      overlay.tagName !== "IMG"
    )
      continue;
    if (!overlay.dataset.clipId) continue;
    const clip = findFlattenedClipById(overlay.dataset.clipId);
    if (!clip) continue;
    const hasTr = Timeline.normalizeTransition(clip.transition).type !== "none";
    if (mediaHasKeyframes(clip) || hasTr || (Number(clip.fadeIn) || 0) > 0.001 || (Number(clip.fadeOut) || 0) > 0.001) {
      applyMediaClipStyle(overlay, clip);
    }
  }
  for (const beautyEl of elements.overlayStage.querySelectorAll(
    "canvas.beauty-overlay-canvas",
  )) {
    const clip = findFlattenedClipById(beautyEl.dataset.beautyFor);
    if (!clip) continue;
    const sourceEl = elements.overlayStage.querySelector(
      `video[data-clip-id="${clip.id}"], img[data-clip-id="${clip.id}"]`,
    );
    if (sourceEl) syncOverlayBeautyCanvas(sourceEl, beautyEl, clip, false);
  }
  for (const vigEl of elements.overlayStage.querySelectorAll(
    ".clip-vignette-layer",
  )) {
    const clip = findFlattenedClipById(vigEl.dataset.vignetteFor);
    if (clip) syncClipVignetteElement(vigEl, clip);
  }
}

function updateActiveBlurOverlays() {
  for (const overlay of elements.overlayStage.querySelectorAll(
    ".blur-export-safe",
  )) {
    const clip = findFlattenedClipById(overlay.dataset.clipId);
    if (!clip) continue;
    applyBlurExportSafeStyle(overlay, clip);
  }
  for (const overlay of elements.overlayStage.querySelectorAll(
    ".blur-overlay",
  )) {
    const clip = findFlattenedClipById(overlay.dataset.clipId);
    if (!clip) continue;
    applyBlurOverlayStyle(overlay, Timeline.blurEffectAt(clip, state.playhead));
  }
  syncBlurDialogFromClip();
}

function updateActiveTextOverlays() {
  for (const overlay of elements.overlayStage.querySelectorAll(
    ".text-overlay",
  )) {
    const clip = findFlattenedClipById(overlay.dataset.clipId);
    if (!clip) continue;
    const position = Timeline.textPositionAt(clip, state.playhead);
    const keyframeCount = textKeyframeCount(clip);
    overlay.style.left = `${position.x}%`;
    overlay.style.top = `${position.y}%`;
    overlay.style.transform = `translate(${-position.x}%, ${-position.y}%)`;
    overlay.style.opacity = String(clipFadeFactor(clip, state.playhead));
    overlay.classList.toggle("tracking", keyframeCount > 0);
    overlay.classList.toggle("keyframe-now", textHasKeyframeAtPlayhead(clip));
    if (keyframeCount > 0) {
      overlay.dataset.keyframes =
        `${keyframeCount} key${keyframeCount === 1 ? "" : "s"}` +
        `${textHasKeyframeAtPlayhead(clip) ? " • current" : ""}`;
    } else {
      delete overlay.dataset.keyframes;
    }
  }
}

function openTextDialog(mode) {
  state.textDialogMode = mode;
  const clip = mode === "edit" ? selectedClip() : null;
  if (mode === "edit" && clip?.type !== "text") return;

  elements.textDialogTitle.textContent =
    mode === "edit" ? "Edit text" : "Add text";
  elements.textValue.value = clip?.text || "";
  elements.textDuration.value = String(clip ? Timeline.clipDuration(clip) : 5);
  elements.textSize.value = String(clip?.fontSize || 48);
  elements.textColor.value = clip?.color || "#ffffff";
  const typo = Timeline.normalizeTextTypography(clip);
  elements.textFont.value = typo.fontFamily || "";
  elements.textAlign.value = typo.align;
  elements.textLineSpacing.value = String(typo.lineSpacing);
  elements.textOutlineWidth.value = String(typo.outlineWidth);
  elements.textOutlineColor.value = typo.outlineColor;
  elements.textBold.checked = typo.fontWeight === "bold";
  elements.textItalic.checked = typo.fontStyle === "italic";
  elements.textShadow.checked = typo.shadow;
  elements.textBgBox.checked = Boolean(clip?.bgBox);

  const trackTextCount =
    mode === "edit" && clip
      ? state.clips.filter(
          (candidate) =>
            candidate.type === "text" && candidate.trackId === clip.trackId,
        ).length
      : 0;
  if (trackTextCount > 1) {
    const trackName =
      state.tracks.find((t) => t.id === clip.trackId)?.name ||
      clip.trackId.toUpperCase();
    elements.textApplyTrackRow.hidden = false;
    elements.textApplyTrack.checked = true;
    elements.textApplyTrackLabel.textContent = `Apply style & position to all ${trackTextCount} text clips on ${trackName}`;
  } else {
    elements.textApplyTrackRow.hidden = true;
    elements.textApplyTrack.checked = false;
  }
  elements.textDialog.showModal();
  elements.textValue.focus();
}

function applyTextDialog() {
  const text = elements.textValue.value.trim();
  if (!text) return;
  const duration = Number(elements.textDuration.value);
  const fontSize = Number(elements.textSize.value);
  const color = elements.textColor.value;
  const bgBox = elements.textBgBox.checked;
  const typo = {
    fontFamily: elements.textFont.value || "",
    fontWeight: elements.textBold.checked ? "bold" : "normal",
    fontStyle: elements.textItalic.checked ? "italic" : "normal",
    outlineColor: elements.textOutlineColor.value || "#000000",
    outlineWidth: Number(elements.textOutlineWidth.value) || 0,
    shadow: elements.textShadow.checked,
    align: elements.textAlign.value || "center",
    lineSpacing: Number(elements.textLineSpacing.value) || 6,
  };

  if (state.textDialogMode === "edit") {
    state.clips = Timeline.updateTextClip(state.clips, state.selectedClipId, {
      text,
      duration,
      fontSize,
      color,
      bgBox,
      ...typo,
    });
    if (elements.textApplyTrack.checked) {
      const edited = state.clips.find(
        (candidate) => candidate.id === state.selectedClipId,
      );
      if (edited) {
        state.clips = Timeline.updateTrackTextStyle(
          state.clips,
          edited.trackId,
          { fontSize, color, bgBox, ...typo, x: edited.x, y: edited.y },
        );
      }
    }
  } else {
    const videoTrackCount = state.tracks.filter(
      (track) => trackKind(track.id) === "video",
    ).length;
    if (videoTrackCount === 1) addTrack(false);
    const textTrack = targetVideoTrack();
    if (!textTrack) return;
    const clip = Timeline.createTextClip({
      id: crypto.randomUUID(),
      text,
      trackId: textTrack.id,
      start: state.playhead,
      duration,
      fontSize,
      color,
      bgBox,
      ...typo,
    });
    state.clips = [...state.clips, clip];
    state.selectedClipId = clip.id;
    state.timelinePreview = true;
  }

  elements.textDialog.close();
  renderTimeline();
  renderComposition();
  commitEdit();
}

async function importSubtitleFile() {
  elements.importSrt.disabled = true;
  try {
    const result = await window.anonEditor.pickSubtitle();
    if (!result) return;
    const entries = Array.isArray(result.entries) ? result.entries : [];
    if (entries.length === 0) {
      showStatus("No valid subtitle entries found in file", true);
      return;
    }

    const emptyOverlayTrack = state.tracks.find(
      (track) =>
        track.id !== "v1" &&
        trackKind(track.id) === "video" &&
        !hasClipsOnTrack(track.id),
    );
    const subtitleTrack = emptyOverlayTrack || addTrack(false);
    const fontSize = currentCanvas().orientation === "portrait" ? 36 : 42;
    const newClips = entries.map((entry) =>
      Timeline.createTextClip({
        id: crypto.randomUUID(),
        text: entry.text,
        trackId: subtitleTrack.id,
        start: entry.start,
        duration: Math.max(Timeline.MIN_CLIP_DURATION, entry.end - entry.start),
        fontSize,
        color: "#ffffff",
        x: 50,
        y: 88,
      }),
    );

    state.clips = [...state.clips, ...newClips];
    state.activeTrackId = subtitleTrack.id;
    state.selectedClipId = newClips[0].id;
    state.timelinePreview = true;
    renderTimeline();
    renderComposition();
    commitEdit();
    showStatus(
      `Imported ${newClips.length} subtitle${newClips.length === 1 ? "" : "s"} to ${subtitleTrack.name}`,
    );
  } catch (error) {
    showStatus(`Could not import subtitle: ${error.message}`, true);
  } finally {
    elements.importSrt.disabled = false;
  }
}

function blurValues() {
  return {
    duration: Number(elements.blurDuration.value),
    effect: {
      strength: Number(elements.blurStrength.value),
      width: Number(elements.blurWidth.value),
      height: Number(elements.blurHeight.value),
    },
  };
}

function syncBlurDialogFromClip() {
  const clip = selectedBlurClip();
  if (!clip || !elements.blurDialog.open) return;
  const effect = Timeline.blurEffectAt(clip, state.playhead);
  const count = blurTrackingCount(clip);
  elements.blurDuration.value = String(Timeline.clipDuration(clip));
  elements.blurStrength.value = String(effect.strength);
  elements.blurStrengthValue.textContent = String(effect.strength);
  elements.blurWidth.value = String(Math.round(effect.width));
  elements.blurHeight.value = String(Math.round(effect.height));
  elements.blurKeyframesStatus.textContent =
    count > 0
      ? `${count} tracking keyframe${count === 1 ? "" : "s"} • export-safe preview`
      : "Static blur";
  elements.clearBlurKeyframes.disabled = count === 0;
}

function previewBlurDialog() {
  const clip = selectedBlurClip();
  if (!clip) return;
  const values = blurValues();
  if (blurHasTracking(clip)) {
    state.clips = Timeline.updateBlurClipAtTime(
      Timeline.updateBlurClip(state.clips, clip.id, {
        duration: values.duration,
      }),
      clip.id,
      state.playhead,
      values,
    );
  } else {
    state.clips = Timeline.updateBlurClip(state.clips, clip.id, values);
  }
  elements.blurStrengthValue.textContent = String(values.effect.strength);
  syncBlurDialogFromClip();
  renderTimeline();
  renderComposition();
}

function openBlurDialog(mode) {
  state.blurDialogMode = mode;
  const clip = mode === "edit" ? selectedBlurClip() : null;
  if (mode === "edit" && !clip) return;

  if (mode === "add") {
    const videoTrackCount = state.tracks.filter(
      (track) => trackKind(track.id) === "video",
    ).length;
    state.blurAddedTrackId = null;
    if (videoTrackCount === 1) {
      const addedTrack = addTrack(false);
      state.blurAddedTrackId = addedTrack.id;
    }
    const blurTrack = targetVideoTrack();
    if (!blurTrack) return;
    const blurClip = Timeline.createBlurClip({
      id: crypto.randomUUID(),
      trackId: blurTrack.id,
      start: state.playhead,
      duration: 5,
    });
    state.clips = [...state.clips, blurClip];
    state.selectedClipId = blurClip.id;
    state.activeTrackId = blurTrack.id;
    state.timelinePreview = true;
    state.blurOriginal = null;
  } else {
    state.blurOriginal = structuredClone(clip);
    state.blurAddedTrackId = null;
  }

  const selected = selectedBlurClip();
  elements.blurDialogTitle.textContent =
    mode === "edit" ? "Edit blur" : "Add blur";
  elements.blurDuration.value = String(
    selected ? Timeline.clipDuration(selected) : 5,
  );
  const effect = selected
    ? Timeline.blurEffectAt(selected, state.playhead)
    : Timeline.normalizeBlurEffect(null);
  elements.blurStrength.value = String(effect.strength);
  elements.blurStrengthValue.textContent = String(effect.strength);
  elements.blurWidth.value = String(Math.round(effect.width));
  elements.blurHeight.value = String(Math.round(effect.height));
  renderTimeline();
  renderComposition();
  if (!elements.blurDialog.open) elements.blurDialog.show();
  syncBlurDialogFromClip();
}

function cancelBlurDialog() {
  const clip = selectedBlurClip();
  if (state.blurDialogMode === "add" && clip) {
    state.clips = Timeline.deleteClip(state.clips, clip.id);
    state.selectedClipId = null;
    if (
      state.blurAddedTrackId &&
      !state.clips.some(
        (candidate) => candidate.trackId === state.blurAddedTrackId,
      )
    ) {
      state.tracks = state.tracks.filter(
        (track) => track.id !== state.blurAddedTrackId,
      );
      state.activeTrackId =
        state.tracks.find((track) => trackKind(track.id) === "video")?.id ||
        "v1";
    }
  } else if (clip && state.blurOriginal) {
    state.clips = state.clips.map((candidate) =>
      candidate.id === clip.id
        ? structuredClone(state.blurOriginal)
        : candidate,
    );
  }
  state.blurOriginal = null;
  state.blurAddedTrackId = null;
  elements.blurDialog.close();
  renderTimeline();
  renderComposition();
}

function resetBlurDialog() {
  elements.blurStrength.value = "18";
  elements.blurStrengthValue.textContent = "18";
  elements.blurWidth.value = "24";
  elements.blurHeight.value = "16";
  previewBlurDialog();
}

function clearSelectedBlurTracking() {
  const clip = selectedBlurClip();
  if (!clip) return;
  state.clips = Timeline.clearBlurKeyframes(
    state.clips,
    clip.id,
    state.playhead,
  );
  syncBlurDialogFromClip();
  renderTimeline();
  renderComposition();
  commitEdit();
}

function applyBlurDialog() {
  previewBlurDialog();
  state.blurOriginal = null;
  state.blurAddedTrackId = null;
  elements.blurDialog.close();
  commitEdit();
}

function beginMediaTransform(event) {
  const clip = selectedMediaClip();
  if (!clip || event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  const transform = Timeline.mediaTransformAt(clip, state.playhead);
  const rect = elements.compositionSurface.getBoundingClientRect();
  const centerX = rect.left + (transform.x / 100) * rect.width;
  const centerY = rect.top + (transform.y / 100) * rect.height;
  const resize = Boolean(event.target.dataset.handle);
  state.mediaTransformDrag = {
    clipId: clip.id,
    mode: resize ? "resize" : "move",
    startX: event.clientX,
    startY: event.clientY,
    centerX,
    centerY,
    startDistance: Math.max(
      1,
      Math.hypot(event.clientX - centerX, event.clientY - centerY),
    ),
    transform,
  };
}

function updateMediaTransform(event) {
  const drag = state.mediaTransformDrag;
  if (!drag) return;
  const rect = elements.compositionSurface.getBoundingClientRect();
  const clip = state.clips.find((candidate) => candidate.id === drag.clipId);
  const useKeyframes = mediaHasKeyframes(clip);

  if (drag.mode === "move") {
    const x =
      drag.transform.x + ((event.clientX - drag.startX) / rect.width) * 100;
    const y =
      drag.transform.y + ((event.clientY - drag.startY) / rect.height) * 100;
    state.clips = useKeyframes
      ? Timeline.updateMediaClipTransformAtTime(
          state.clips,
          drag.clipId,
          state.playhead,
          { x, y },
        )
      : Timeline.updateClipTransform(state.clips, drag.clipId, { x, y });
  } else {
    const distance = Math.hypot(
      event.clientX - drag.centerX,
      event.clientY - drag.centerY,
    );
    const scale = drag.transform.scale * (distance / drag.startDistance);
    state.clips = useKeyframes
      ? Timeline.updateMediaClipTransformAtTime(
          state.clips,
          drag.clipId,
          state.playhead,
          { scale },
        )
      : Timeline.updateClipTransform(state.clips, drag.clipId, { scale });
  }
  renderComposition();
}

function endMediaTransform() {
  if (!state.mediaTransformDrag) return;
  state.mediaTransformDrag = null;
  commitEdit();
}

function applyTransformMode(fitMode) {
  const clips = selectedMediaClips();
  if (clips.length === 0) return;
  for (const clip of clips) {
    const useKeyframes = mediaHasKeyframes(clip);
    state.clips = useKeyframes
      ? Timeline.updateMediaClipTransformAtTime(
          state.clips,
          clip.id,
          state.playhead,
          { fitMode },
        )
      : Timeline.updateClipTransform(state.clips, clip.id, { fitMode });
  }
  renderComposition();
  commitEdit();
  if (clips.length > 1) {
    showStatus(`Applied ${fitMode} to ${clips.length} clips`);
  }
}

function resetSelectedTransform() {
  const clips = selectedMediaClips();
  if (clips.length === 0) return;
  for (const clip of clips) {
    const reset = Timeline.normalizeTransform(null, clip.trackId);
    const useKeyframes = mediaHasKeyframes(clip);
    state.clips = useKeyframes
      ? Timeline.updateMediaClipTransformAtTime(
          state.clips,
          clip.id,
          state.playhead,
          reset,
        )
      : Timeline.updateClipTransform(state.clips, clip.id, reset);
  }
  renderComposition();
  commitEdit();
  if (clips.length > 1) {
    showStatus(`Reset transform on ${clips.length} clips`);
  }
}

function addSelectedMediaKeyframe() {
  const clip = selectedMediaClip();
  if (
    !clip ||
    state.playhead < clip.start ||
    state.playhead >= Timeline.clipEnd(clip)
  )
    return;
  const updating = mediaHasKeyframeAtPlayhead(clip);

  if (updating) {
    state.clips = Timeline.removeMediaKeyframeAtTime(
      state.clips,
      clip.id,
      state.playhead,
    );
  } else {
    const transform = Timeline.mediaTransformAt(clip, state.playhead);
    state.clips = Timeline.updateMediaClipTransformAtTime(
      state.clips,
      clip.id,
      state.playhead,
      transform,
    );
  }

  const updated = state.clips.find((candidate) => candidate.id === clip.id);
  const count = mediaKeyframeCount(updated);
  renderTimeline();
  renderComposition();
  commitEdit();
  showStatus(
    `${updating ? "Media keyframe removed" : "Media keyframe added"} (${count})`,
  );
}

function clearSelectedMediaKeyframes() {
  const clip = selectedMediaClip();
  if (!clip || !mediaHasKeyframes(clip)) return;
  state.clips = Timeline.clearMediaKeyframes(
    state.clips,
    clip.id,
    state.playhead,
  );
  renderTimeline();
  renderComposition();
  commitEdit();
  showStatus("Media keyframes cleared");
}

function cropValues() {
  return {
    left: Number(elements.cropLeft.value) / 100,
    right: Number(elements.cropRight.value) / 100,
    top: Number(elements.cropTop.value) / 100,
    bottom: Number(elements.cropBottom.value) / 100,
  };
}

function previewCrop() {
  const clip = selectedMediaClip();
  if (!clip) return;
  state.clips = Timeline.updateClipTransform(state.clips, clip.id, {
    crop: cropValues(),
  });
  renderComposition();
}

function openCropDialog() {
  const clip = selectedMediaClip();
  if (!clip) return;
  const crop = Timeline.normalizeTransform(clip.transform, clip.trackId).crop;
  state.cropOriginal = structuredClone(crop);
  elements.cropLeft.value = String(Math.round(crop.left * 100));
  elements.cropRight.value = String(Math.round(crop.right * 100));
  elements.cropTop.value = String(Math.round(crop.top * 100));
  elements.cropBottom.value = String(Math.round(crop.bottom * 100));
  if (!elements.cropDialog.open) elements.cropDialog.show();
  renderComposition();
}

function cancelCropDialog() {
  const clip = selectedMediaClip();
  if (clip && state.cropOriginal) {
    state.clips = Timeline.updateClipTransform(state.clips, clip.id, {
      crop: state.cropOriginal,
    });
  }
  state.cropOriginal = null;
  elements.cropDialog.close();
  renderComposition();
}

function resetCropDialog() {
  elements.cropLeft.value = "0";
  elements.cropRight.value = "0";
  elements.cropTop.value = "0";
  elements.cropBottom.value = "0";
  previewCrop();
}

function applyCropDialog() {
  previewCrop();
  state.cropOriginal = null;
  elements.cropDialog.close();
  renderComposition();
  commitEdit();
}

function colorValues() {
  return {
    exposure: Number(elements.colorExposure.value),
    brightness: Number(elements.colorBrightness.value),
    contrast: Number(elements.colorContrast.value),
    highlights: Number(elements.colorHighlights.value),
    shadows: Number(elements.colorShadows.value),
    saturation: Number(elements.colorSaturation.value),
    vibrance: Number(elements.colorVibrance.value),
    warmth: Number(elements.colorWarmth.value),
    sharpen: Number(elements.colorSharpen.value),
    vignette: Number(elements.colorVignette.value),
  };
}

function updateColorDialogLabels() {
  elements.colorExposureValue.textContent = `${Number(elements.colorExposure.value)}`;
  elements.colorBrightnessValue.textContent = `${Number(elements.colorBrightness.value)}`;
  elements.colorContrastValue.textContent = `${Number(elements.colorContrast.value)}%`;
  elements.colorHighlightsValue.textContent = `${Number(elements.colorHighlights.value)}`;
  elements.colorShadowsValue.textContent = `${Number(elements.colorShadows.value)}`;
  elements.colorSaturationValue.textContent = `${Number(elements.colorSaturation.value)}%`;
  elements.colorVibranceValue.textContent = `${Number(elements.colorVibrance.value)}`;
  elements.colorWarmthValue.textContent = `${Number(elements.colorWarmth.value)}`;
  elements.colorSharpenValue.textContent = `${Number(elements.colorSharpen.value)}`;
  elements.colorVignetteValue.textContent = `${Number(elements.colorVignette.value)}`;
}

function previewColor() {
  const clips = selectedColorTargetClips();
  if (clips.length === 0) return;
  updateColorDialogLabels();
  const vals = colorValues();
  for (const clip of clips) {
    state.clips = Timeline.updateClipColorAdjustment(state.clips, clip.id, vals, {
      replace: true,
    });
  }
  renderComposition();
}

function openColorDialog() {
  const clips = selectedColorTargetClips();
  if (clips.length === 0) return;
  const primaryCandidate = selectedMediaClip() || clips[0];
  const primaryVisual =
    primaryCandidate.type === "compound"
      ? Timeline.flattenClips([primaryCandidate]).find((c) =>
          ["video", "image"].includes(c.type),
        ) || primaryCandidate
      : primaryCandidate;
  const color = Timeline.normalizeColorAdjustment(primaryVisual.colorAdjustment);
  state.colorOriginal = new Map(
    clips.map((c) => [
      c.id,
      c.type === "compound"
        ? { type: "compound", clips: structuredClone(c.clips || []) }
        : {
            type: "media",
            color: structuredClone(Timeline.normalizeColorAdjustment(c.colorAdjustment)),
          },
    ]),
  );
  elements.colorExposure.value = String(color.exposure || 0);
  elements.colorBrightness.value = String(color.brightness);
  elements.colorContrast.value = String(color.contrast);
  elements.colorHighlights.value = String(color.highlights || 0);
  elements.colorShadows.value = String(color.shadows || 0);
  elements.colorSaturation.value = String(color.saturation);
  elements.colorVibrance.value = String(color.vibrance || 0);
  elements.colorWarmth.value = String(color.warmth);
  elements.colorSharpen.value = String(color.sharpen || 0);
  elements.colorVignette.value = String(color.vignette || 0);
  updateColorDialogLabels();
  if (!elements.colorDialog.open) elements.colorDialog.show();
}

function cancelColorDialog() {
  if (state.colorOriginal instanceof Map) {
    for (const [clipId, orig] of state.colorOriginal.entries()) {
      if (orig?.type === "compound") {
        state.clips = state.clips.map((c) =>
          c.id === clipId ? { ...c, clips: structuredClone(orig.clips) } : c,
        );
      } else {
        state.clips = Timeline.updateClipColorAdjustment(
          state.clips,
          clipId,
          orig?.color ?? orig,
          { replace: true },
        );
      }
    }
    renderComposition();
  }
  state.colorOriginal = null;
  elements.colorDialog.close();
}

function resetColorDialog() {
  elements.colorExposure.value = "0";
  elements.colorBrightness.value = "0";
  elements.colorContrast.value = "100";
  elements.colorHighlights.value = "0";
  elements.colorShadows.value = "0";
  elements.colorSaturation.value = "100";
  elements.colorVibrance.value = "0";
  elements.colorWarmth.value = "0";
  elements.colorSharpen.value = "0";
  elements.colorVignette.value = "0";
  previewColor();
}

function applyColorDialog() {
  const count = selectedColorTargetClips().length;
  previewColor();
  state.colorOriginal = null;
  elements.colorDialog.close();
  commitEdit();
  if (count > 1) showStatus(`Color applied to ${count} clips`);
}

function syncMaskModeUi(shape) {
  state.maskShapeMode = shape === "ellipse" ? "ellipse" : "polygon";
  for (const btn of elements.maskModeButtons.querySelectorAll("button")) {
    const isRectBtn = btn.dataset.shape === "rect";
    btn.classList.toggle(
      "active",
      !isRectBtn && btn.dataset.shape === state.maskShapeMode,
    );
  }
  const isPoly = state.maskShapeMode === "polygon";
  elements.maskPointActions.hidden = !isPoly;
  elements.maskEllipseControls.hidden = isPoly;
  elements.maskHelpText.textContent = isPoly
    ? "Klik langsung di preview untuk memasang titik mask. Geser titik untuk ubah bentuk, klik kanan titik untuk hapus."
    : "Geser titik hijau di preview untuk pindah posisi elips, titik ungu untuk ubah ukuran.";
}

function maskValues(clip) {
  const existing = clip ? Timeline.normalizeMask(clip.mask) : Timeline.normalizeMask(null);
  return {
    enabled: elements.maskEnabled.checked,
    invert: elements.maskInvert.checked,
    shape: state.maskShapeMode,
    feather: Number(elements.maskFeather.value),
    x: Number(elements.maskX.value),
    y: Number(elements.maskY.value),
    width: Number(elements.maskWidth.value),
    height: Number(elements.maskHeight.value),
    points: existing.points,
  };
}

function updateMaskDialogLabels() {
  elements.maskFeatherValue.textContent = `${Math.round(Number(elements.maskFeather.value))} px`;
  elements.maskXValue.textContent = `${Number(elements.maskX.value).toFixed(0)}%`;
  elements.maskYValue.textContent = `${Number(elements.maskY.value).toFixed(0)}%`;
  elements.maskWidthValue.textContent = `${Number(elements.maskWidth.value).toFixed(0)}%`;
  elements.maskHeightValue.textContent = `${Number(elements.maskHeight.value).toFixed(0)}%`;
}

function previewMask() {
  const clip = selectedMediaClip();
  if (!clip) return;
  updateMaskDialogLabels();
  state.clips = Timeline.updateClipMask(state.clips, clip.id, maskValues(clip));
  renderComposition();
}

function openMaskDialog() {
  const clip = selectedMediaClip();
  if (!clip) return;
  const mask = Timeline.normalizeMask(clip.mask);
  state.maskOriginal = structuredClone(mask);
  const initialShape = mask.shape === "ellipse" ? "ellipse" : "polygon";
  elements.maskEnabled.checked = mask.enabled;
  elements.maskInvert.checked = mask.invert;
  elements.maskFeather.value = String(mask.feather);
  elements.maskX.value = String(mask.x);
  elements.maskY.value = String(mask.y);
  elements.maskWidth.value = String(mask.width);
  elements.maskHeight.value = String(mask.height);
  syncMaskModeUi(initialShape);
  updateMaskDialogLabels();
  if (!elements.maskDialog.open) elements.maskDialog.show();
  renderComposition();
}

function cancelMaskDialog() {
  const clip = selectedMediaClip();
  if (clip && state.maskOriginal) {
    state.clips = Timeline.updateClipMask(
      state.clips,
      clip.id,
      state.maskOriginal,
    );
  }
  state.maskOriginal = null;
  elements.maskDialog.close();
  renderComposition();
}

function resetMaskDialog() {
  const clip = selectedMediaClip();
  elements.maskEnabled.checked = false;
  elements.maskInvert.checked = false;
  elements.maskFeather.value = "0";
  elements.maskX.value = "50";
  elements.maskY.value = "50";
  elements.maskWidth.value = "50";
  elements.maskHeight.value = "50";
  syncMaskModeUi("polygon");
  updateMaskDialogLabels();
  if (clip) {
    state.clips = Timeline.updateClipMask(state.clips, clip.id, {
      enabled: false,
      invert: false,
      shape: "polygon",
      points: [],
      feather: 0,
      x: 50,
      y: 50,
      width: 50,
      height: 50,
    });
    renderComposition();
  }
}

function applyMaskDialog() {
  previewMask();
  state.maskOriginal = null;
  elements.maskDialog.close();
  renderComposition();
  commitEdit();
}

function beautyValues() {
  return {
    enabled: elements.beautyEnabled.checked,
    slim: Number(elements.beautySlim.value),
    brighten: Number(elements.beautyBrighten.value),
    smooth: Number(elements.beautySmooth.value),
  };
}

function updateBeautyDialogLabels() {
  elements.beautySlimValue.textContent = `${Math.round(Number(elements.beautySlim.value))}%`;
  elements.beautyBrightenValue.textContent = `${Math.round(Number(elements.beautyBrighten.value))}%`;
  elements.beautySmoothValue.textContent = `${Math.round(Number(elements.beautySmooth.value))}%`;
}

function previewBeauty() {
  const clips = selectedMediaClips();
  if (clips.length === 0) return;
  const vals = beautyValues();
  if (
    !vals.enabled &&
    (vals.slim > 0 || vals.brighten > 0 || vals.smooth > 0)
  ) {
    elements.beautyEnabled.checked = true;
    vals.enabled = true;
  }
  updateBeautyDialogLabels();
  for (const clip of clips) {
    state.clips = Timeline.updateClipFaceBeauty(state.clips, clip.id, vals);
  }
  renderComposition();
}

function openBeautyDialog() {
  const clips = selectedMediaClips();
  if (clips.length === 0) return;
  const primary = selectedMediaClip() || clips[0];
  const beauty = Timeline.normalizeFaceBeauty(primary.faceBeauty);
  state.beautyOriginal = new Map(
    clips.map((c) => [
      c.id,
      structuredClone(Timeline.normalizeFaceBeauty(c.faceBeauty)),
    ]),
  );
  elements.beautyEnabled.checked = beauty.enabled;
  elements.beautySlim.value = String(beauty.slim);
  elements.beautyBrighten.value = String(beauty.brighten);
  elements.beautySmooth.value = String(beauty.smooth);
  elements.beautyStatus.textContent =
    clips.length > 1
      ? `Applying to ${clips.length} selected clips — 100% offline local processing.`
      : "100% offline local face tracking — no cloud upload.";
  updateBeautyDialogLabels();
  if (!elements.beautyDialog.open) elements.beautyDialog.show();
}

function cancelBeautyDialog() {
  if (state.beautyOriginal instanceof Map) {
    for (const [clipId, orig] of state.beautyOriginal.entries()) {
      state.clips = Timeline.updateClipFaceBeauty(state.clips, clipId, orig);
    }
    renderComposition();
  }
  state.beautyOriginal = null;
  elements.beautyDialog.close();
}

function resetBeautyDialog() {
  elements.beautyEnabled.checked = false;
  elements.beautySlim.value = "0";
  elements.beautyBrighten.value = "0";
  elements.beautySmooth.value = "0";
  updateBeautyDialogLabels();
  const clips = selectedMediaClips();
  for (const clip of clips) {
    state.clips = Timeline.updateClipFaceBeauty(state.clips, clip.id, {
      enabled: false,
      slim: 0,
      brighten: 0,
      smooth: 0,
    });
  }
  if (clips.length > 0) renderComposition();
}

function applyBeautyDialog() {
  const clips = selectedMediaClips();
  const vals = beautyValues();
  for (const clip of clips) {
    state.clips = Timeline.updateClipFaceBeauty(state.clips, clip.id, vals);
  }
  if (clips.length > 0) renderComposition();
  state.beautyOriginal = null;
  elements.beautyDialog.close();
  commitEdit();
  if (clips.length > 1) showStatus(`Face Beauty applied to ${clips.length} clips`);
}

const AUDIO_EQ_PRESETS = {
  flat: { bass: 0, mid: 0, treble: 0, highpass: false },
  "clear-voice": { bass: -2, mid: 4, treble: 2.5, highpass: true },
  podcast: { bass: 3, mid: 2.5, treble: 1.5, highpass: true },
  "de-hiss": { bass: 0, mid: 1, treble: -6, highpass: true },
};

function fxValues() {
  return {
    speed: Number(elements.fxSpeed.value),
    pitch: Number(elements.fxPitch.value),
    audioEq: {
      preset: state.fxEqPreset || "custom",
      bass: Number(elements.fxEqBass.value),
      mid: Number(elements.fxEqMid.value),
      treble: Number(elements.fxEqTreble.value),
      highpass: elements.fxEqHighpass.checked,
    },
    fadeIn: Number(elements.fxFadeIn.value),
    fadeOut: Number(elements.fxFadeOut.value),
  };
}

function updateFxDialogLabels() {
  const speed = Number(elements.fxSpeed.value);
  const pitch = Math.round(Number(elements.fxPitch.value));
  const bass = Number(elements.fxEqBass.value);
  const mid = Number(elements.fxEqMid.value);
  const treble = Number(elements.fxEqTreble.value);
  const fIn = Number(elements.fxFadeIn.value);
  const fOut = Number(elements.fxFadeOut.value);
  elements.fxSpeedValue.textContent = `${speed.toFixed(2)}x`;
  elements.fxPitchValue.textContent = `${pitch > 0 ? "+" : ""}${pitch} st`;
  elements.fxEqBassValue.textContent = `${bass > 0 ? "+" : ""}${bass} dB`;
  elements.fxEqMidValue.textContent = `${mid > 0 ? "+" : ""}${mid} dB`;
  elements.fxEqTrebleValue.textContent = `${treble > 0 ? "+" : ""}${treble} dB`;
  elements.fxFadeInValue.textContent = `${fIn.toFixed(1)}s`;
  elements.fxFadeOutValue.textContent = `${fOut.toFixed(1)}s`;
}

function previewFx() {
  const clips = selectedFxClips();
  if (clips.length === 0) return;
  updateFxDialogLabels();
  const vals = fxValues();
  for (const clip of clips) {
    state.clips = Timeline.updateClipEffects(state.clips, clip.id, vals);
  }
  renderTimeline();
  renderComposition();
}

function openFxDialog() {
  const clips = selectedFxClips();
  if (clips.length === 0) return;
  const primary = selectedClip() && selectedClip().type !== "blur" ? selectedClip() : clips[0];
  const hasTimeAudio = clips.some((c) => ["video", "audio"].includes(c.type));
  const eq = Timeline.normalizeAudioEq(primary.audioEq);
  state.fxEqPreset = eq.preset;
  state.fxOriginal = new Map(
    clips.map((c) => [
      c.id,
      {
        speed: Timeline.clipSpeed(c),
        pitch: Math.round(Number(c.pitch) || 0),
        audioEq: structuredClone(Timeline.normalizeAudioEq(c.audioEq)),
        fadeIn: Number(c.fadeIn) || 0,
        fadeOut: Number(c.fadeOut) || 0,
      },
    ]),
  );
  const origPrimary = state.fxOriginal.get(primary.id);
  elements.fxSpeedRow.hidden = !hasTimeAudio;
  elements.fxSpeedPresets.hidden = !hasTimeAudio;
  elements.fxPitchRow.hidden = !hasTimeAudio;
  elements.fxPitchPresets.hidden = !hasTimeAudio;
  elements.fxEqSection.hidden = !hasTimeAudio;
  elements.fxSpeed.value = String(origPrimary.speed);
  elements.fxPitch.value = String(origPrimary.pitch);
  elements.fxEqBass.value = String(eq.bass);
  elements.fxEqMid.value = String(eq.mid);
  elements.fxEqTreble.value = String(eq.treble);
  elements.fxEqHighpass.checked = eq.highpass;
  elements.fxFadeIn.value = String(origPrimary.fadeIn);
  elements.fxFadeOut.value = String(origPrimary.fadeOut);
  updateFxDialogLabels();
  if (!elements.fxDialog.open) elements.fxDialog.show();
}

function cancelFxDialog() {
  if (state.fxOriginal instanceof Map) {
    for (const [clipId, orig] of state.fxOriginal.entries()) {
      state.clips = Timeline.updateClipEffects(state.clips, clipId, orig);
    }
    renderTimeline();
    renderComposition();
  }
  state.fxOriginal = null;
  elements.fxDialog.close();
}

function resetFxDialog() {
  state.fxEqPreset = "flat";
  elements.fxSpeed.value = "1";
  elements.fxPitch.value = "0";
  elements.fxEqBass.value = "0";
  elements.fxEqMid.value = "0";
  elements.fxEqTreble.value = "0";
  elements.fxEqHighpass.checked = false;
  elements.fxFadeIn.value = "0";
  elements.fxFadeOut.value = "0";
  previewFx();
}

function applyFxDialog() {
  const count = selectedFxClips().length;
  previewFx();
  state.fxOriginal = null;
  elements.fxDialog.close();
  commitEdit();
  if (count > 1) showStatus(`FX applied to ${count} clips`);
}

function syncTransitionPresetButtons() {
  for (const btn of elements.transitionPresets.querySelectorAll("button")) {
    btn.classList.toggle(
      "active",
      btn.dataset.transition === state.transitionSelectedType,
    );
  }
  elements.transitionDurationValue.textContent = `${Number(elements.transitionDuration.value).toFixed(1)}s`;
}

function previewTransition() {
  const clips = selectedMediaClips();
  if (clips.length === 0) return;
  syncTransitionPresetButtons();
  const tr = {
    type: state.transitionSelectedType,
    duration: Number(elements.transitionDuration.value),
  };
  for (const clip of clips) {
    state.clips = Timeline.updateClipTransition(state.clips, clip.id, tr);
  }
  renderTimeline();
  renderComposition();
}

function openTransitionDialog() {
  const clips = selectedMediaClips();
  if (clips.length === 0) return;
  const primary = selectedMediaClip() || clips[0];
  const tr = Timeline.normalizeTransition(primary.transition);
  state.transitionOriginal = new Map(
    clips.map((c) => [c.id, Timeline.normalizeTransition(c.transition)]),
  );
  state.transitionSelectedType = tr.type;
  elements.transitionDuration.value = String(tr.duration);
  syncTransitionPresetButtons();
  if (!elements.transitionDialog.open) elements.transitionDialog.show();
}

function cancelTransitionDialog() {
  if (state.transitionOriginal instanceof Map) {
    for (const [clipId, orig] of state.transitionOriginal.entries()) {
      state.clips = Timeline.updateClipTransition(state.clips, clipId, orig);
    }
    renderTimeline();
    renderComposition();
  }
  state.transitionOriginal = null;
  elements.transitionDialog.close();
}

function applyTransitionDialog() {
  const count = selectedMediaClips().length;
  previewTransition();
  state.transitionOriginal = null;
  elements.transitionDialog.close();
  commitEdit();
  if (count > 1) showStatus(`Transition applied to ${count} clips`);
}

elements.addMedia.addEventListener("click", addMedia);
elements.addToTimeline.addEventListener("click", addSelectedAssetToTimeline);
elements.addTrack.addEventListener("click", addTrack);
elements.detachAudio.addEventListener("click", detachSelectedAudio);
elements.muteAudio.addEventListener("click", () => {
  const clips = audioEditableClips();
  if (clips.length === 0) return;
  const allMuted = clips.every((c) => Boolean(c.muted));
  setSelectedAudio({ muted: !allMuted });
});
elements.audioVolume.addEventListener("input", () => {
  setSelectedAudio({ volume: Number(elements.audioVolume.value) / 100 }, false);
});
elements.audioVolume.addEventListener("change", () => commitEdit());
elements.resetAudio.addEventListener("click", () =>
  setSelectedAudio({ volume: 1, muted: false }),
);
elements.canvasLandscape.addEventListener("click", () =>
  setCanvas("landscape"),
);
elements.canvasPortrait.addEventListener("click", () => setCanvas("portrait"));
elements.res1080.addEventListener("click", () => setResolution(1080));
elements.res1440.addEventListener("click", () => setResolution(1440));
elements.fps30.addEventListener("click", () => setFps(30));
elements.fps60.addEventListener("click", () => setFps(60));
elements.transformFit.addEventListener("click", () =>
  applyTransformMode("fit"),
);
elements.transformFill.addEventListener("click", () =>
  applyTransformMode("fill"),
);
elements.transformCrop.addEventListener("click", openCropDialog);
elements.transformMask.addEventListener("click", openMaskDialog);
elements.transformBeauty.addEventListener("click", openBeautyDialog);
elements.transformColor.addEventListener("click", openColorDialog);
elements.clipFx.addEventListener("click", openFxDialog);
elements.clipTransition.addEventListener("click", openTransitionDialog);
elements.compoundClips.addEventListener("click", joinSelectedIntoCompound);
elements.unpackCompound.addEventListener("click", unpackSelectedCompound);
elements.exitCompound.addEventListener("click", () => exitCompoundClip(true));
for (const btn of elements.transitionPresets.querySelectorAll("button")) {
  btn.addEventListener("click", () => {
    state.transitionSelectedType = btn.dataset.transition;
    previewTransition();
  });
}
elements.transitionDuration.addEventListener("input", previewTransition);
elements.transitionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  applyTransitionDialog();
});
elements.closeTransitionDialog.addEventListener("click", cancelTransitionDialog);
elements.cancelTransition.addEventListener("click", cancelTransitionDialog);
elements.transitionDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  cancelTransitionDialog();
});
elements.transformReset.addEventListener("click", resetSelectedTransform);
elements.addMediaKeyframe.addEventListener("click", addSelectedMediaKeyframe);
elements.clearMediaKeyframes.addEventListener(
  "click",
  clearSelectedMediaKeyframes,
);
elements.transformBox.addEventListener("pointerdown", beginMediaTransform);
for (const input of [
  elements.cropLeft,
  elements.cropRight,
  elements.cropTop,
  elements.cropBottom,
]) {
  input.addEventListener("input", previewCrop);
}
elements.cropForm.addEventListener("submit", (event) => {
  event.preventDefault();
  applyCropDialog();
});
elements.closeCropDialog.addEventListener("click", cancelCropDialog);
elements.cancelCrop.addEventListener("click", cancelCropDialog);
elements.resetCrop.addEventListener("click", resetCropDialog);
elements.cropDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  cancelCropDialog();
});
for (const input of [
  elements.colorExposure,
  elements.colorBrightness,
  elements.colorContrast,
  elements.colorHighlights,
  elements.colorShadows,
  elements.colorSaturation,
  elements.colorVibrance,
  elements.colorWarmth,
  elements.colorSharpen,
  elements.colorVignette,
]) {
  input.addEventListener("input", previewColor);
}
elements.colorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  applyColorDialog();
});
elements.closeColorDialog.addEventListener("click", cancelColorDialog);
elements.cancelColor.addEventListener("click", cancelColorDialog);
elements.resetColor.addEventListener("click", resetColorDialog);
elements.colorDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  cancelColorDialog();
});
for (const btn of elements.maskModeButtons.querySelectorAll("button")) {
  btn.addEventListener("click", () => {
    const clip = selectedMediaClip();
    if (!clip) return;
    const mode = btn.dataset.shape;
    if (mode === "rect") {
      syncMaskModeUi("polygon");
      elements.maskEnabled.checked = true;
      state.clips = Timeline.updateClipMask(state.clips, clip.id, {
        enabled: true,
        shape: "polygon",
        points: [
          { x: 25, y: 25 },
          { x: 75, y: 25 },
          { x: 75, y: 75 },
          { x: 25, y: 75 },
        ],
      });
      renderComposition();
      return;
    }
    syncMaskModeUi(mode);
    elements.maskEnabled.checked = true;
    state.clips = Timeline.updateClipMask(state.clips, clip.id, {
      enabled: true,
      shape: mode,
    });
    renderComposition();
  });
}
elements.maskUndoPoint.addEventListener("click", () => {
  const clip = selectedMediaClip();
  if (!clip) return;
  const mask = Timeline.normalizeMask(clip.mask);
  if (mask.points.length === 0) return;
  state.clips = Timeline.updateClipMask(state.clips, clip.id, {
    shape: "polygon",
    points: mask.points.slice(0, -1),
  });
  renderComposition();
});
elements.maskClearPoints.addEventListener("click", () => {
  const clip = selectedMediaClip();
  if (!clip) return;
  state.clips = Timeline.updateClipMask(state.clips, clip.id, {
    shape: "polygon",
    points: [],
  });
  renderComposition();
});
elements.cropEditor.addEventListener("pointerdown", (event) => {
  const handle = event.target?.dataset?.cropHandle;
  if (!handle || event.button !== 0) return;
  const clip = selectedMediaClip();
  if (!clip) return;
  event.preventDefault();
  event.stopPropagation();
  const crop = Timeline.normalizeTransform(clip.transform, clip.trackId).crop;
  state.cropHandleDrag = { clipId: clip.id, handle, crop: { ...crop } };
});
elements.maskEditor.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || state.maskShapeMode !== "polygon") return;
  if (event.target.classList.contains("mask-point-handle")) return;
  const clip = selectedMediaClip();
  if (!clip) return;
  event.preventDefault();
  event.stopPropagation();
  const rect = elements.maskEditor.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const x = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
  const y = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);
  const mask = Timeline.normalizeMask(clip.mask);

  // Clicking near an existing edge inserts a new vertex on that edge
  const edgeIdx = findNearestMaskEdge(x, y, mask.points);
  if (edgeIdx !== -1) {
    const nextPts = [...mask.points];
    nextPts.splice(edgeIdx, 0, { x, y });
    elements.maskEnabled.checked = true;
    state.clips = Timeline.updateClipMask(state.clips, clip.id, {
      enabled: true,
      shape: "polygon",
      points: nextPts,
    });
    state.maskPointDrag = { clipId: clip.id, mode: "point", index: edgeIdx };
    renderComposition();
    return;
  }

  // Clicking inside a closed polygon drags the entire mask shape
  if (mask.points.length >= 3 && pointInMaskPolygon(x, y, mask.points)) {
    state.maskPointDrag = {
      clipId: clip.id,
      mode: "polygon-move",
      startX: x,
      startY: y,
      startPoints: mask.points.map((p) => ({ ...p })),
    };
    return;
  }

  const nextPts = [...mask.points, { x, y }];
  elements.maskEnabled.checked = true;
  state.clips = Timeline.updateClipMask(state.clips, clip.id, {
    enabled: true,
    shape: "polygon",
    points: nextPts,
  });
  renderComposition();
});
for (const input of [
  elements.maskEnabled,
  elements.maskInvert,
  elements.maskFeather,
  elements.maskX,
  elements.maskY,
  elements.maskWidth,
  elements.maskHeight,
]) {
  input.addEventListener("input", previewMask);
  input.addEventListener("change", previewMask);
}
elements.maskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  applyMaskDialog();
});
elements.closeMaskDialog.addEventListener("click", cancelMaskDialog);
elements.cancelMask.addEventListener("click", cancelMaskDialog);
elements.resetMask.addEventListener("click", resetMaskDialog);
elements.maskDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  cancelMaskDialog();
});
elements.beautyEnabled.addEventListener("change", () => {
  const clips = selectedMediaClips();
  if (clips.length === 0) return;
  const vals = beautyValues();
  for (const clip of clips) {
    state.clips = Timeline.updateClipFaceBeauty(state.clips, clip.id, vals);
  }
  renderComposition();
});
for (const input of [
  elements.beautySlim,
  elements.beautyBrighten,
  elements.beautySmooth,
]) {
  input.addEventListener("input", previewBeauty);
}
elements.beautyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  applyBeautyDialog();
});
elements.closeBeautyDialog.addEventListener("click", cancelBeautyDialog);
elements.cancelBeauty.addEventListener("click", cancelBeautyDialog);
elements.resetBeauty.addEventListener("click", resetBeautyDialog);
elements.beautyDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  cancelBeautyDialog();
});
for (const input of [
  elements.fxSpeed,
  elements.fxPitch,
  elements.fxFadeIn,
  elements.fxFadeOut,
]) {
  input.addEventListener("input", previewFx);
}
for (const input of [
  elements.fxEqBass,
  elements.fxEqMid,
  elements.fxEqTreble,
  elements.fxEqHighpass,
]) {
  input.addEventListener("input", () => {
    state.fxEqPreset = "custom";
    previewFx();
  });
  input.addEventListener("change", () => {
    state.fxEqPreset = "custom";
    previewFx();
  });
}
for (const btn of elements.fxSpeedPresets.querySelectorAll("button")) {
  btn.addEventListener("click", () => {
    elements.fxSpeed.value = btn.dataset.speed;
    previewFx();
  });
}
for (const btn of elements.fxPitchPresets.querySelectorAll("button")) {
  btn.addEventListener("click", () => {
    elements.fxPitch.value = btn.dataset.pitch;
    previewFx();
  });
}
for (const btn of elements.fxEqPresets.querySelectorAll("button")) {
  btn.addEventListener("click", () => {
    const presetName = btn.dataset.eq;
    const preset = AUDIO_EQ_PRESETS[presetName] || AUDIO_EQ_PRESETS.flat;
    state.fxEqPreset = presetName;
    elements.fxEqBass.value = String(preset.bass);
    elements.fxEqMid.value = String(preset.mid);
    elements.fxEqTreble.value = String(preset.treble);
    elements.fxEqHighpass.checked = Boolean(preset.highpass);
    previewFx();
  });
}
elements.fxForm.addEventListener("submit", (event) => {
  event.preventDefault();
  applyFxDialog();
});
elements.closeFxDialog.addEventListener("click", cancelFxDialog);
elements.cancelFx.addEventListener("click", cancelFxDialog);
elements.resetFx.addEventListener("click", resetFxDialog);
elements.fxDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  cancelFxDialog();
});
elements.exportVideo.addEventListener("click", prepareExportDialog);
elements.exportMode.addEventListener("change", updateExportEngineNote);
elements.startExport.addEventListener("click", exportTimeline);
elements.abortExport.addEventListener("click", async () => {
  state.exportCanceled = true;
  elements.abortExport.disabled = true;
  elements.exportStage.textContent = "Canceling export…";
  await window.anonEditor.cancelExport();
});
elements.cancelExport.addEventListener("click", () =>
  elements.exportDialog.close(),
);
elements.closeExport.addEventListener("click", () =>
  elements.exportDialog.close(),
);
elements.showExportFolder.addEventListener("click", () => {
  if (state.lastExportPath)
    window.anonEditor.showInFolder(state.lastExportPath);
});
elements.openExportFile.addEventListener("click", async () => {
  if (!state.lastExportPath) return;
  const error = await window.anonEditor.openFile(state.lastExportPath);
  if (error) showStatus(`Could not open export: ${error}`, true);
});
elements.newProject.addEventListener("click", newProject);
elements.openProject.addEventListener("click", openProject);
elements.saveProject.addEventListener("click", saveProject);
elements.undo.addEventListener("click", undoEdit);
elements.redo.addEventListener("click", redoEdit);
elements.copyClip.addEventListener("click", copySelectedClip);
elements.pasteClip.addEventListener("click", pasteClipboardClip);
elements.addText.addEventListener("click", () => openTextDialog("add"));
elements.importSrt.addEventListener("click", importSubtitleFile);
elements.editText.addEventListener("click", () => openTextDialog("edit"));
elements.addTextKeyframe.addEventListener("click", addSelectedTextKeyframe);
elements.clearTextKeyframes.addEventListener(
  "click",
  clearSelectedTextKeyframes,
);
elements.closeTextDialog.addEventListener("click", () =>
  elements.textDialog.close(),
);
elements.cancelText.addEventListener("click", () =>
  elements.textDialog.close(),
);
elements.textForm.addEventListener("submit", (event) => {
  event.preventDefault();
  applyTextDialog();
});
elements.addBlur.addEventListener("click", () => openBlurDialog("add"));
elements.editBlur.addEventListener("click", () => openBlurDialog("edit"));
for (const input of [
  elements.blurDuration,
  elements.blurStrength,
  elements.blurWidth,
  elements.blurHeight,
]) {
  input.addEventListener("input", previewBlurDialog);
}
elements.blurForm.addEventListener("submit", (event) => {
  event.preventDefault();
  applyBlurDialog();
});
elements.closeBlurDialog.addEventListener("click", cancelBlurDialog);
elements.cancelBlur.addEventListener("click", cancelBlurDialog);
elements.resetBlur.addEventListener("click", resetBlurDialog);
elements.clearBlurKeyframes.addEventListener(
  "click",
  clearSelectedBlurTracking,
);
elements.blurDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  cancelBlurDialog();
});
window.anonEditor.onPickRequested(addMedia);
window.anonEditor.onNewProjectRequested(newProject);
window.anonEditor.onOpenProjectRequested(openProject);
window.anonEditor.onProjectOpened(applyOpenedProject);
window.anonEditor.onSaveProjectRequested(saveProject);
window.anonEditor.onExportRequested(prepareExportDialog);
window.anonEditor.onExportProgress(({ progress, stage }) => {
  if (!state.exportInProgress) return;
  const pct = clamp(Number(progress) || 0, 0, 1);
  elements.exportProgress.value = pct;
  if (pct > 0 && !state.exportStartTime) {
    state.exportStartTime = performance.now();
  }
  if (pct >= 1) {
    elements.exportTitle.textContent = "Verifying anonymous output";
    elements.exportStage.textContent = stage;
  } else if (pct >= 0.01 && state.exportStartTime > 0) {
    const elapsedSec = (performance.now() - state.exportStartTime) / 1000;
    const remainingSec = elapsedSec * ((1 - pct) / pct);
    elements.exportStage.textContent =
      `${stage} · ${Math.round(pct * 100)}% · Est. ${formatEta(remainingSec)} left`;
  } else {
    elements.exportStage.textContent = stage;
  }
});

elements.video.addEventListener("loadedmetadata", () => {
  const asset = state.assets.find(
    (candidate) => candidate.path === state.loadedAssetPath,
  );
  if (asset?.type === "video") {
    asset.duration = elements.video.duration;
    asset.width = elements.video.videoWidth;
    asset.height = elements.video.videoHeight;
    if (detectCanvasFromAsset(asset, false)) commitEdit();
  }
  elements.seek.max = String(elements.video.duration || 0);
  applyPendingVideoSeek();
  updatePlayback();
  updateAddToTimelineButton();
  renderAssets();
});

elements.audio.addEventListener("loadedmetadata", () => {
  const asset = state.assets.find(
    (candidate) => candidate.path === state.loadedAssetPath,
  );
  if (asset?.type === "audio") asset.duration = elements.audio.duration;
  elements.seek.max = String(elements.audio.duration || 0);
  updatePlayback(elements.audio);
  updateAddToTimelineButton();
  renderAssets();
});

elements.image.addEventListener("load", () => {
  const asset = state.assets.find(
    (candidate) => candidate.path === state.loadedAssetPath,
  );
  if (asset?.type !== "image") return;
  asset.width = elements.image.naturalWidth;
  asset.height = elements.image.naturalHeight;
  if (detectCanvasFromAsset(asset, false)) commitEdit();
});

let timelinePlaybackFrame;
let lastTimelineTime;

function toggleTimelinePlayback() {
  if (state.timelinePlaying) {
    state.timelinePlaying = false;
    cancelAnimationFrame(timelinePlaybackFrame);
    elements.video.pause();
    elements.audio.pause();
    pauseOverlayVideos();
    elements.play.textContent = "▶";
    if (elements.fullscreenPlay) elements.fullscreenPlay.textContent = "▶";
    updatePlayback();
    updatePlayheadVisual(false);
    renderTransformBox();
  } else {
    const maxTime = projectDuration();
    if (maxTime <= 0) return;
    if (state.playhead >= maxTime - 0.01) {
      state.playhead = 0;
      renderComposition();
    }
    state.timelinePlaying = true;
    lastTimelineTime = performance.now();
    elements.play.textContent = "❚❚";
    if (elements.fullscreenPlay) elements.fullscreenPlay.textContent = "❚❚";

    const media = playbackElement();
    resumePreviewAudioContext();
    applyAudioPreviewLevels();
    if (media) media.play().catch(console.error);
    playOverlayVideos();

    timelinePlaybackFrame = requestAnimationFrame(timelinePlaybackLoop);
  }
}

function timelinePlaybackLoop(now) {
  if (!state.timelinePlaying) return;

  const delta = Math.min(0.1, Math.max(0, (now - lastTimelineTime) / 1000));
  lastTimelineTime = now;

  // Monotonic high-precision clock: never pull playhead backwards/forwards against
  // Chromium's coarse video.currentTime ticks (which causes visible keyframe jitter).
  state.playhead += delta;
  const media = playbackElement();
  if (media && !media.paused && media.readyState >= 2) {
    const clip = playbackClip(media);
    if (clip) {
      const speed = Timeline.clipSpeed(clip);
      const desired = clip.sourceIn + (state.playhead - clip.start) * speed;
      if (
        desired >= clip.sourceIn &&
        desired < clip.sourceOut - 0.02 &&
        Math.abs(media.currentTime - desired) > 0.35
      ) {
        media.currentTime = desired;
      }
    }
  }

  const maxTime = Math.max(0, ...state.clips.map(Timeline.clipEnd));
  if (state.playhead >= maxTime) {
    state.playhead = maxTime;
    toggleTimelinePlayback();
    updatePlayheadVisual(false);
    ensurePlayheadVisible();
    syncCompositionDuringPlayback();
    return;
  }

  syncCompositionDuringPlayback();
  updatePlayheadVisual(true);
  ensurePlayheadVisible();

  timelinePlaybackFrame = requestAnimationFrame(timelinePlaybackLoop);
}

elements.video.addEventListener("timeupdate", () => {
  if (!state.timelinePreview && !elements.video.paused) {
    updatePlayback();
  }
});

elements.video.addEventListener("play", () => {
  if (!state.timelinePreview) updatePlayback();
});
elements.video.addEventListener("pause", () => {
  if (!state.timelinePreview) updatePlayback();
});
elements.video.addEventListener("ended", updatePlayback);

elements.audio.addEventListener("timeupdate", () => {
  if (state.timelinePreview) return;
  updatePlayback(elements.audio);
});
elements.audio.addEventListener("play", () => updatePlayback(elements.audio));
elements.audio.addEventListener("pause", () => updatePlayback(elements.audio));
elements.audio.addEventListener("ended", () => updatePlayback(elements.audio));

async function togglePlayback() {
  if (state.timelinePreview) {
    if (!state.timelinePlaying && projectDuration() <= 0) return;
    toggleTimelinePlayback();
    return;
  }

  if (elements.play.disabled) return;

  const media = playbackElement();
  if (!media) return;

  const clip = playbackClip(media);
  if (clip && media.currentTime >= clip.sourceOut - 0.02) {
    media.currentTime = clip.sourceIn;
    state.playhead = clip.start;
  }

  if (media.paused) {
    try {
      await media.play();
    } catch (error) {
      showStatus(error.message || "Media cannot be played", true);
    }
  } else media.pause();
}

elements.play.addEventListener("click", () => {
  state.selectedClipId = null;
  renderTimeline();
  renderComposition();
  togglePlayback();
});

async function togglePreviewFullscreen() {
  try {
    if (document.fullscreenElement === elements.viewport)
      await document.exitFullscreen();
    else await elements.viewport.requestFullscreen();
  } catch (error) {
    showStatus(error.message || "Fullscreen preview is unavailable", true);
  }
}

elements.previewFullscreen.addEventListener("pointerdown", (event) =>
  event.stopPropagation(),
);
elements.previewFullscreen.addEventListener("click", togglePreviewFullscreen);
document.addEventListener("fullscreenchange", () => {
  const active = document.fullscreenElement === elements.viewport;
  elements.previewFullscreen.textContent = active ? "×" : "⛶";
  elements.previewFullscreen.title = active
    ? "Exit fullscreen preview"
    : "Fullscreen preview";
  elements.previewFullscreen.setAttribute(
    "aria-label",
    active ? "Exit fullscreen preview" : "Fullscreen preview",
  );
  elements.fullscreenControls.hidden = !active;
  requestAnimationFrame(() => {
    updateCanvasSurface();
  updateFpsButtons();
    applyTransform();
  });
});

elements.seek.addEventListener("input", () => {
  if (state.timelinePreview) {
    seekTimelineTo(Number(elements.seek.value));
  } else {
    const media = playbackElement();
    if (!media) return;
    const clip = playbackClip(media);
    let time = Number(elements.seek.value);
    if (clip) time = clamp(time, clip.sourceIn, clip.sourceOut);
    media.currentTime = time;
    updatePlayback(media);
  }
});

elements.zoomIn.addEventListener("click", () => setZoom(state.zoom * 1.2));
elements.zoomOut.addEventListener("click", () => setZoom(state.zoom / 1.2));
elements.zoomFit.addEventListener("click", resetView);

elements.viewport.addEventListener(
  "wheel",
  (event) => {
    if (!activeMediaElement()) return;
    event.preventDefault();
    setZoom(state.zoom * (event.deltaY < 0 ? 1.12 : 1 / 1.12), {
      x: event.clientX,
      y: event.clientY,
    });
  },
  { passive: false },
);

elements.viewport.addEventListener("pointerdown", (event) => {
  if (!activeMediaElement() || event.button !== 0) return;
  state.draggingPreview = true;
  state.pointerX = event.clientX;
  state.pointerY = event.clientY;
  elements.viewport.classList.add("dragging");
  elements.viewport.setPointerCapture(event.pointerId);
});

elements.viewport.addEventListener("pointermove", (event) => {
  if (!state.draggingPreview) return;
  state.panX += event.clientX - state.pointerX;
  state.panY += event.clientY - state.pointerY;
  state.pointerX = event.clientX;
  state.pointerY = event.clientY;
  applyTransform();
});

function endPreviewDrag(event) {
  if (!state.draggingPreview) return;
  state.draggingPreview = false;
  elements.viewport.classList.remove("dragging");
  if (elements.viewport.hasPointerCapture(event.pointerId)) {
    elements.viewport.releasePointerCapture(event.pointerId);
  }
}

elements.viewport.addEventListener("pointerup", endPreviewDrag);
elements.viewport.addEventListener("pointercancel", endPreviewDrag);

elements.timelineRuler.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  event.preventDefault();
  state.selectedClipId = null;
  state.timelinePreview = true;
  state.timelineDrag = { mode: "playhead" };
  setPlayhead(timelineTimeFromPointer(event));
});

elements.playhead.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  state.selectedClipId = null;
  state.timelinePreview = true;
  state.timelineDrag = { mode: "playhead" };
  renderTimeline();
});

let pointerMoveFrame = 0;
let pendingPointerEvent = null;

function flushPointerMove() {
  pointerMoveFrame = 0;
  const event = pendingPointerEvent;
  pendingPointerEvent = null;
  if (!event) return;
  handleTimelinePointerMove(event);
  updateMarqueeSelection(event);
  updateTrackDrag(event);
  updateTextPosition(event);
  updateBlurTransform(event);
  updateMediaTransform(event);
  updateMaskPointDrag(event);
  updateCropHandleDrag(event);
  updateTextResizeDrag(event);
  resizeTimeline(event);
}

function finishPointerInteractions() {
  if (pointerMoveFrame) {
    cancelAnimationFrame(pointerMoveFrame);
    pointerMoveFrame = 0;
  }
  pendingPointerEvent = null;
  endTimelineDrag();
  endMarqueeSelection();
  endTrackDrag();
  endBlurTransform();
  endMediaTransform();
  endMaskPointDrag();
  endCropHandleDrag();
  endTextResizeDrag();
  endTimelineResize();
  const movedText = Boolean(state.textDrag);
  state.textDrag = null;
  if (movedText) commitEdit();
}

document.addEventListener("pointermove", (event) => {
  if (
    !state.timelineDrag &&
    !state.marqueeDrag &&
    !state.trackDrag &&
    !state.textDrag &&
    !state.blurDrag &&
    !state.mediaTransformDrag &&
    !state.maskPointDrag &&
    !state.cropHandleDrag &&
    !state.textResizeDrag &&
    !state.timelineResizeDrag
  ) {
    return;
  }
  if (state.timelineDrag || state.marqueeDrag || state.trackDrag) {
    event.preventDefault();
  }
  pendingPointerEvent = event;
  if (!pointerMoveFrame) {
    pointerMoveFrame = requestAnimationFrame(flushPointerMove);
  }
});
document.addEventListener("pointerup", finishPointerInteractions);
document.addEventListener("pointercancel", finishPointerInteractions);

elements.splitClip.addEventListener("click", splitAtPlayhead);
elements.deleteClip.addEventListener("click", deleteSelectedClip);

elements.timelineZoom.addEventListener("input", () => {
  setTimelineZoom(Number(elements.timelineZoom.value));
});

elements.timelineScroll.addEventListener(
  "wheel",
  (event) => {
    if (!event.ctrlKey) return;
    event.preventDefault();
    const factor = event.deltaY < 0 ? 1.15 : 1 / 1.15;
    setTimelineZoom(state.pixelsPerSecond * factor, event.clientX);
  },
  { passive: false },
);

elements.timelineScroll.addEventListener("scroll", () => {
  elements.trackLabelList.style.transform = `translateY(${-elements.timelineScroll.scrollTop}px)`;
  elements.playhead.style.setProperty(
    "--scroll-top",
    `${elements.timelineScroll.scrollTop}px`,
  );
});

elements.timelineScroll.addEventListener("dragover", (event) => {
  if (!state.assetDragPath) return;
  const asset = state.assets.find((item) => item.path === state.assetDragPath);
  if (!asset || asset.missing || !Number.isFinite(asset.duration)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
  const target = resolveAssetDropTarget(asset, event);
  updateTimelineDropFeedback(target);
});

elements.timelineScroll.addEventListener("dragleave", (event) => {
  if (!state.assetDragPath) return;
  if (!elements.timelineScroll.contains(event.relatedTarget)) {
    clearTimelineDropFeedback();
  }
});

elements.timelineScroll.addEventListener("drop", (event) => {
  if (!state.assetDragPath) return;
  event.preventDefault();
  const assetPath = state.assetDragPath;
  state.assetDragPath = null;
  clearTimelineDropFeedback();

  const asset = state.assets.find((item) => item.path === assetPath);
  if (!asset || asset.missing || !Number.isFinite(asset.duration)) return;

  const target = resolveAssetDropTarget(asset, event);
  let destinationTrackId = target.trackId;
  if (!destinationTrackId) {
    const created =
      target.create === "audio" ? ensureAudioTrack() : addTrack(false);
    destinationTrackId = created.id;
  }

  insertAssetToTrack(asset, destinationTrackId, target.time);
  const trackName =
    state.tracks.find((t) => t.id === destinationTrackId)?.name ||
    destinationTrackId.toUpperCase();
  showStatus(
    `Added to ${trackName} at ${formatTimelineTime(state.playhead)}`,
  );
});

function closeContextMenu() {
  if (!elements.contextMenu.hidden) {
    elements.contextMenu.hidden = true;
    elements.contextMenu.replaceChildren();
  }
}

function showContextMenu(clientX, clientY, items) {
  const cleaned = [];
  for (const item of items) {
    if (!item) continue;
    if (item.type === "separator") {
      if (cleaned.length > 0 && cleaned[cleaned.length - 1].type !== "separator") {
        cleaned.push(item);
      }
      continue;
    }
    cleaned.push(item);
  }
  while (cleaned.length > 0 && cleaned[cleaned.length - 1].type === "separator") {
    cleaned.pop();
  }
  if (cleaned.length === 0) return;

  elements.contextMenu.replaceChildren();
  for (const item of cleaned) {
    if (item.type === "separator") {
      const hr = document.createElement("hr");
      hr.className = "context-menu-sep";
      elements.contextMenu.append(hr);
      continue;
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `context-menu-item${item.danger ? " danger" : ""}`;
    btn.disabled = Boolean(item.disabled);
    const labelSpan = document.createElement("span");
    labelSpan.textContent = item.label;
    btn.append(labelSpan);
    if (item.shortcut) {
      const kbd = document.createElement("kbd");
      kbd.textContent = item.shortcut;
      btn.append(kbd);
    }
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      closeContextMenu();
      item.action?.();
    });
    elements.contextMenu.append(btn);
  }

  elements.contextMenu.hidden = false;
  elements.contextMenu.style.left = "0px";
  elements.contextMenu.style.top = "0px";
  const rect = elements.contextMenu.getBoundingClientRect();
  const pad = 8;
  const x =
    clientX + rect.width + pad > window.innerWidth
      ? Math.max(pad, clientX - rect.width)
      : Math.max(pad, clientX);
  const y =
    clientY + rect.height + pad > window.innerHeight
      ? Math.max(pad, window.innerHeight - rect.height - pad)
      : Math.max(pad, clientY);
  elements.contextMenu.style.left = `${x}px`;
  elements.contextMenu.style.top = `${y}px`;
}

function ensurePlayheadOnClip(clip) {
  if (!clip) return;
  if (
    state.playhead < clip.start ||
    state.playhead >= Timeline.clipEnd(clip)
  ) {
    seekTimelineTo(clip.start);
  }
}

function openTimelineClipContextMenu(event, clipId) {
  const clip = state.clips.find((c) => c.id === clipId);
  if (!clip) return;
  if (!isClipSelected(clip.id)) {
    setSingleSelectedClip(clip.id);
    state.activeTrackId = clip.trackId;
    state.timelinePreview = true;
    renderTimeline();
    renderComposition();
  }

  const sel = selectedClipsList();
  const multi = sel.length > 1;
  const mediaList = selectedMediaClips();
  const audioList = audioEditableClips();
  const allMuted = audioList.length > 0 && audioList.every((c) => Boolean(c.muted));
  const canSlice =
    !multi &&
    state.playhead > clip.start + Timeline.MIN_CLIP_DURATION &&
    state.playhead < Timeline.clipEnd(clip) - Timeline.MIN_CLIP_DURATION;

  const items = [
    !multi
      ? {
          label: "Slice di Playhead",
          shortcut: "S",
          disabled: !canSlice,
          action: splitAtPlayhead,
        }
      : null,
    {
      label: multi ? `Copy (${sel.length} clips)` : "Copy",
      shortcut: "Ctrl+C",
      action: copySelectedClip,
    },
    {
      label: "Paste di Playhead",
      shortcut: "Ctrl+V",
      disabled: !state.clipboard,
      action: pasteClipboardClip,
    },
    multi
      ? {
          label: `Join jadi Compound (${sel.length} clips)`,
          shortcut: "Ctrl+G",
          action: joinSelectedIntoCompound,
        }
      : null,
    clip.type === "compound" && !multi
      ? {
          label: "Buka Isi Compound",
          shortcut: "2x Klik",
          action: () => enterCompoundClip(clip.id),
        }
      : null,
    sel.some((c) => c.type === "compound")
      ? {
          label: "Unpack Compound",
          shortcut: "Ctrl+Shift+G",
          action: unpackSelectedCompound,
        }
      : null,
    { type: "separator" },
  ];

  if (audioList.length > 0) {
    items.push({
      label:
        audioList.length > 1
          ? allMuted
            ? `Unmute (${audioList.length} clips)`
            : `Mute (${audioList.length} clips)`
          : allMuted
            ? "Unmute Audio"
            : "Mute Audio",
      action: () => setSelectedAudio({ muted: !allMuted }),
    });
    if (!multi && clip.type === "video") {
      items.push({
        label: "Detach Audio",
        action: detachSelectedAudio,
      });
    }
  }

  if (selectedFxClips().length > 0) {
    items.push({
      label: multi
        ? `FX — Speed / Pitch / EQ (${selectedFxClips().length})`
        : "FX — Speed / Pitch / EQ / Fade",
      action: openFxDialog,
    });
  }

  const colorTargets = selectedColorTargetClips();
  if (mediaList.length > 0) {
    items.push(
      {
        label: multi ? `Transisi (${mediaList.length})` : "Transisi",
        action: openTransitionDialog,
      },
      {
        label:
          colorTargets.length > 1
            ? `Color Adjustment (${colorTargets.length})`
            : "Color Adjustment",
        action: openColorDialog,
      },
      {
        label: multi ? `Face Beauty (${mediaList.length})` : "Face Beauty",
        action: openBeautyDialog,
      },
    );
  } else if (colorTargets.length > 0) {
    items.push({
      label:
        colorTargets.length > 1
          ? `Color Adjustment (${colorTargets.length})`
          : "Color Adjustment",
      action: openColorDialog,
    });
  }

  if (mediaList.length > 0) {
    if (!multi) {
      items.push(
        {
          label: "Crop di Preview",
          action: () => {
            ensurePlayheadOnClip(clip);
            openCropDialog();
          },
        },
        {
          label: "Mask di Preview",
          action: () => {
            ensurePlayheadOnClip(clip);
            openMaskDialog();
          },
        },
      );
    }
    items.push(
      { type: "separator" },
      { label: "Fit to Frame", action: () => applyTransformMode("fit") },
      { label: "Fill Frame", action: () => applyTransformMode("fill") },
      { label: "Reset Transform", action: resetSelectedTransform },
    );
  }

  if (!multi && clip.type === "text") {
    items.push({
      label: "Edit Text & Typography",
      action: () => openTextDialog("edit"),
    });
  }
  if (!multi && clip.type === "blur") {
    items.push({
      label: "Edit Blur / Sensor",
      action: () => openBlurDialog("edit"),
    });
  }

  items.push(
    { type: "separator" },
    {
      label: multi ? `Delete (${sel.length} clips)` : "Delete Clip",
      shortcut: "Del",
      danger: true,
      action: deleteSelectedClip,
    },
  );

  showContextMenu(event.clientX, event.clientY, items);
}

function openTimelineEmptyContextMenu(event) {
  showContextMenu(event.clientX, event.clientY, [
    {
      label: "Paste di Playhead",
      shortcut: "Ctrl+V",
      disabled: !state.clipboard,
      action: pasteClipboardClip,
    },
    { type: "separator" },
    { label: "＋ Add Text", action: () => openTextDialog("add") },
    { label: "＋ Add Blur / Sensor", action: () => openBlurDialog("add") },
    { label: "＋ Add Track", action: () => addTrack(true) },
    { type: "separator" },
    {
      label: "Select All Clips",
      shortcut: "Ctrl+A",
      disabled: state.clips.length === 0,
      action: selectAllClips,
    },
    {
      label: "Fit Timeline",
      shortcut: "\\",
      action: fitTimelineToArea,
    },
  ]);
}

elements.trackLanes.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  event.stopPropagation();
  const clipEl = event.target.closest(".timeline-clip");
  if (clipEl?.dataset?.clipId) {
    openTimelineClipContextMenu(event, clipEl.dataset.clipId);
  } else {
    openTimelineEmptyContextMenu(event);
  }
});

document.addEventListener("pointerdown", (event) => {
  if (
    !elements.contextMenu.hidden &&
    !elements.contextMenu.contains(event.target)
  ) {
    closeContextMenu();
  }
});
window.addEventListener("blur", closeContextMenu);
window.addEventListener("resize", closeContextMenu);
elements.timelineScroll.addEventListener("scroll", closeContextMenu);

elements.timelineResizer.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  event.preventDefault();
  state.timelineResizeDrag = {
    startY: event.clientY,
    startHeight: document
      .querySelector(".timeline-panel")
      .getBoundingClientRect().height,
  };
  elements.timelineResizer.classList.add("dragging");
});

document.addEventListener("keydown", (event) => {
  const tag = event.target.tagName;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;

  const command = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();
  if (command && key === "s") {
    event.preventDefault();
    saveProject();
  } else if (command && key === "e") {
    event.preventDefault();
    prepareExportDialog();
  } else if (command && key === "n") {
    event.preventDefault();
    newProject();
  } else if (command && key === "z" && event.shiftKey) {
    event.preventDefault();
    redoEdit();
  } else if (command && key === "z") {
    event.preventDefault();
    undoEdit();
  } else if (command && key === "y") {
    event.preventDefault();
    redoEdit();
  } else if (command && key === "a") {
    event.preventDefault();
    selectAllClips();
  } else if (command && key === "k") {
    event.preventDefault();
    splitAtPlayhead();
  } else if (command && event.shiftKey && key === "g") {
    event.preventDefault();
    unpackSelectedCompound();
  } else if (command && key === "g") {
    event.preventDefault();
    joinSelectedIntoCompound();
  } else if (command && key === "c") {
    event.preventDefault();
    copySelectedClip();
  } else if (command && key === "v") {
    event.preventDefault();
    pasteClipboardClip();
  } else if (command && event.shiftKey && key === "o") {
    event.preventDefault();
    openProject();
  } else if (!command && (key === "\\" || (event.shiftKey && key === "z"))) {
    event.preventDefault();
    fitTimelineToArea();
  } else if (!command && (key === "=" || key === "+")) {
    event.preventDefault();
    setTimelineZoom(state.pixelsPerSecond * 1.25);
  } else if (!command && key === "-") {
    event.preventDefault();
    setTimelineZoom(state.pixelsPerSecond / 1.25);
  } else if (!command && event.code === "Space") {
    event.preventDefault();
    if (!state.timelinePlaying) {
      clearSelectedClips();
      renderTimeline();
      renderComposition();
    }
    togglePlayback();
  } else if (!command && key === "k") {
    event.preventDefault();
    if (state.timelinePlaying) toggleTimelinePlayback();
    else {
      elements.video.pause();
      elements.audio.pause();
      pauseOverlayVideos();
    }
  } else if (!command && key === "l") {
    event.preventDefault();
    if (!state.timelinePlaying) togglePlayback();
  } else if (!command && key === "j") {
    event.preventDefault();
    stepPlayheadFrames(-Math.round(currentFps()));
  } else if (!command && event.key === "Home") {
    event.preventDefault();
    seekTimelineTo(0);
  } else if (!command && event.key === "End") {
    event.preventDefault();
    seekTimelineTo(projectDuration());
  } else if (!command && event.key === "Escape") {
    event.preventDefault();
    closeContextMenu();
    clearSelectedClips();
    renderTimeline();
    updateTimelineControls();
  } else if (!command && event.key === "ArrowRight") {
    event.preventDefault();
    stepPlayheadFrames(event.shiftKey ? 10 : 1);
  } else if (!command && event.key === "ArrowLeft") {
    event.preventDefault();
    stepPlayheadFrames(event.shiftKey ? -10 : -1);
  } else if (!command && key === "q") {
    event.preventDefault();
    state.timelineSnapEnabled = !state.timelineSnapEnabled;
    showStatus(`Timeline magnet: ${state.timelineSnapEnabled ? "on" : "off"}`);
  } else if (!command && (key === "s" || key === "c")) {
    event.preventDefault();
    splitAtPlayhead();
  } else if (!command && key === "v") {
    event.preventDefault();
    showStatus("Selection tool (V)");
  } else if (event.key === "Delete" || event.key === "Backspace") {
    event.preventDefault();
    deleteSelectedClip();
  }
});

window.addEventListener("dragover", (event) => {
  if (isExternalFileDrag(event)) event.preventDefault();
});

window.addEventListener("drop", (event) => {
  if (isExternalFileDrag(event)) {
    event.preventDefault();
    elements.mediaPanel.classList.remove("drop-files-active");
  }
});

elements.mediaPanel.addEventListener("dragover", (event) => {
  if (!isExternalFileDrag(event)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
  elements.mediaPanel.classList.add("drop-files-active");
});

elements.mediaPanel.addEventListener("dragleave", (event) => {
  if (!elements.mediaPanel.contains(event.relatedTarget)) {
    elements.mediaPanel.classList.remove("drop-files-active");
  }
});

elements.mediaPanel.addEventListener("drop", (event) => {
  if (!isExternalFileDrag(event)) return;
  event.preventDefault();
  event.stopPropagation();
  elements.mediaPanel.classList.remove("drop-files-active");
  handleExternalMediaDrop(event.dataTransfer?.files);
});

window.addEventListener("resize", () => {
  renderTimeline();
  updateCanvasSurface();
  updateFpsButtons();
});
elements.video.addEventListener("seeked", () => {
  if (!state.timelinePreview) return;
  const baseClip = state.clips.find((c) => c.id === state.baseClipId);
  if (baseClip && window.FaceBeauty?.isActive(baseClip.faceBeauty)) {
    syncBeautyPreview(baseClip, true);
  }
});

elements.image.addEventListener("load", () => {
  if (!state.timelinePreview) return;
  const baseClip = state.clips.find((c) => c.id === state.baseClipId);
  if (baseClip && window.FaceBeauty?.isActive(baseClip.faceBeauty)) {
    syncBeautyPreview(baseClip, true);
  }
});

async function loadSystemFontOptions() {
  try {
    const fonts = await window.anonEditor.listFonts();
    if (!Array.isArray(fonts)) return;
    elements.textFont.replaceChildren();
    const defOpt = document.createElement("option");
    defOpt.value = "";
    defOpt.textContent = "Default";
    elements.textFont.append(defOpt);
    for (const name of fonts) {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      elements.textFont.append(opt);
    }
  } catch {
    // Keep Default option if font listing fails.
  }
}

state.history = History.create(captureEditingState());
state.savedHistoryPresent = state.history.present;
updateEditControls();
loadSystemFontOptions();
requestAnimationFrame(() => {
  renderTimeline();
  updateCanvasSurface();
  updateFpsButtons();
});
