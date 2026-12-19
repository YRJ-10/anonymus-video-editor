"use strict";

const path = require("node:path");
const fs = require("node:fs");
const fsPromises = require("node:fs/promises");
const os = require("node:os");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  Menu,
  session,
  shell,
} = require("electron");
const {
  AUDIO_EXTENSIONS,
  IMAGE_EXTENSIONS,
  VIDEO_EXTENSIONS,
  classifyMediaFile,
  displayDimensions,
  shouldBlockRequest,
  streamFrameRate,
} = require("./media-policy");
const { probeFile } = require("../src/probe");
const {
  normalizeProject,
  parseProject,
  serializeProject,
} = require("./project-file");
const { exportProject } = require("../src/export-project");
const { bundledMediaTool } = require("../src/process");
const { listSystemFonts } = require("../src/fonts");
const { parseSubtitles } = require("./subtitle-parser");

const smokeTest = process.argv.includes("--smoke-test");

app.commandLine.appendSwitch("disable-background-networking");
app.commandLine.appendSwitch("disable-component-update");
app.commandLine.appendSwitch("disable-domain-reliability");
app.commandLine.appendSwitch("disable-sync");
if (smokeTest) {
  app.disableHardwareAcceleration();
  app.commandLine.appendSwitch("disable-gpu");
  const smokeUserData = path.join(process.cwd(), ".tmp-electron-smoke");
  fs.mkdirSync(smokeUserData, { recursive: true });
  app.setPath("userData", smokeUserData);
}
app.setName("Anon Editor");
if (process.platform === "win32") app.setAppUserModelId("com.yrj.anoneditor");

let mainWindow;
let projectDirty = false;
let activeExportController = null;
let activeBeautySession = null;
let currentProjectPath = null;
let pendingProjectPath = extractProjectArg(process.argv);

function extractProjectArg(argv) {
  for (const arg of argv || []) {
    if (typeof arg !== "string" || !arg.toLowerCase().endsWith(".anonproj")) continue;
    try {
      if (fs.statSync(arg).isFile()) return path.resolve(arg);
    } catch {
      // Ignore non-existent paths in argv.
    }
  }
  return null;
}

async function openProjectInRenderer(filePath) {
  if (!filePath || !mainWindow || mainWindow.isDestroyed()) return;
  try {
    const opened = await loadProjectFromPath(filePath);
    mainWindow.webContents.send("project:opened", opened);
  } catch (error) {
    dialog.showMessageBox(mainWindow, {
      type: "error",
      title: "Could not open project",
      message: error.message,
    });
  }
}

function extensionList(values) {
  return [...values].map((extension) => extension.slice(1));
}

function installOfflineBoundary() {
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    callback({ cancel: shouldBlockRequest(details.url) });
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 980,
    minHeight: 680,
    show: false,
    backgroundColor: "#101114",
    title: "Anon Editor",
    icon: path.join(__dirname, "..", "appicon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (url !== mainWindow.webContents.getURL()) event.preventDefault();
  });
  mainWindow.on("close", (event) => {
    if (smokeTest || !projectDirty) return;
    const choice = dialog.showMessageBoxSync(mainWindow, {
      type: "warning",
      buttons: ["Cancel", "Close without saving"],
      defaultId: 0,
      cancelId: 0,
      title: "Unsaved changes",
      message: "You have unsaved changes in this project.",
      detail: "Close Anon Editor without saving?",
    });
    if (choice === 0) event.preventDefault();
  });
  if (!smokeTest) mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.webContents.once("did-finish-load", async () => {
    if (!smokeTest && pendingProjectPath) {
      const target = pendingProjectPath;
      pendingProjectPath = null;
      await openProjectInRenderer(target);
      return;
    }
    if (smokeTest) {
      try {
        const result = await mainWindow.webContents.executeJavaScript(`
          ({
            hasDesktopApi: typeof window.anonEditor?.pickMedia === "function",
            hasTimelineModel: typeof window.TimelineModel?.splitClip === "function",
            hasTimelineUi: Boolean(
              document.querySelector("#track-lanes") &&
              document.querySelector("#playhead") &&
              document.querySelector("#timeline-zoom")
            ),
            hasPhase4Ui: Boolean(
              document.querySelector("#add-track") &&
              document.querySelector("#text-dialog") &&
              document.querySelector("#overlay-stage")
            ),
            hasPhase5Ui: Boolean(
              typeof window.anonEditor?.saveProject === "function" &&
              typeof window.EditorHistory?.undo === "function" &&
              document.querySelector("#undo") &&
              document.querySelector("#save-project")
            ),
            hasPhase6Ui: Boolean(
              typeof window.anonEditor?.exportVideo === "function" &&
              document.querySelector("#export-video") &&
              document.querySelector("#export-dialog")
            ),
            hasPhase7Ui: Boolean(
              document.querySelector("#canvas-landscape") &&
              document.querySelector("#canvas-portrait") &&
              document.querySelector("#transform-box") &&
              document.querySelector("#crop-dialog")
            ),
            hasPhase8Ui: Boolean(
              document.querySelector(".media-actions #add-media") &&
              document.querySelector(".media-actions #add-to-timeline") &&
              document.querySelector(".topbar > #export-video") &&
              document.querySelector(".timeline-title > .transform-controls") &&
              document.querySelector(".timeline-edit-actions #undo") &&
              document.querySelector("#timeline-resizer")
            ),
            hasPhase9Ui: Boolean(
              document.querySelector(".top-actions > .canvas-switch") &&
              document.querySelector(".text-controls #add-text") &&
              document.querySelector(".text-controls #edit-text") &&
              document.querySelector(".text-controls #add-text-keyframe") &&
              document.querySelector(".text-controls #clear-text-keyframes") &&
              document.querySelector("#preview-fullscreen") &&
              typeof window.TimelineModel?.snapTime === "function"
            ),
            hasPhase10Ui: Boolean(
              document.querySelector(".audio-controls > .text-controls") &&
              document.querySelector("#detach-audio") &&
              document.querySelector("#audio-volume") &&
              document.querySelector("#mute-audio") &&
              document.querySelector("#reset-audio") &&
              typeof window.TimelineModel?.createAudioClip === "function" &&
              typeof window.TimelineModel?.updateAudioClip === "function"
            ),
            hasAppIcon: Boolean(
              document.querySelector('img.brand-mark[src$="appicon.png"]') &&
              document.querySelector('img.preview-empty-mark[src$="appicon.png"]') &&
              document.querySelector('img.export-mark[src$="appicon.png"]')
            ),
            hasExportQualityUi: Boolean(
              document.querySelector("#new-project") &&
              document.querySelector("#export-quality") &&
              document.querySelector("#start-export") &&
              document.querySelector("#show-export-folder") &&
              document.querySelector("#open-export-file")
            ),
            hasBlurUi: Boolean(
              document.querySelector(".text-controls #add-blur") &&
              document.querySelector(".text-controls #edit-blur") &&
              document.querySelector(".text-controls #transform-color") &&
              document.querySelector("#blur-dialog") &&
              document.querySelector("#clear-blur-keyframes") &&
              typeof window.TimelineModel?.createBlurClip === "function" &&
              typeof window.TimelineModel?.updateBlurClip === "function" &&
              typeof window.TimelineModel?.blurEffectAt === "function" &&
              typeof window.TimelineModel?.snapFrameTime === "function"
            ),
          })
        `);
        const ready = Object.values(result).every(Boolean);
        console.log(
          ready ? "ANON_EDITOR_DESKTOP_READY" : `ANON_EDITOR_DESKTOP_INVALID ${JSON.stringify(result)}`,
        );
        app.exit(ready ? 0 : 1);
      } catch (error) {
        console.error(`ANON_EDITOR_DESKTOP_ERROR ${error.message}`);
        app.exit(1);
      }
    }
  });
  mainWindow.loadFile(path.join(__dirname, "renderer", "index.html"));
}

async function inspectMediaPaths(filePaths) {
  const uniquePaths = [
    ...new Set(
      (Array.isArray(filePaths) ? filePaths : []).filter(
        (filePath) => typeof filePath === "string" && filePath.length > 0,
      ),
    ),
  ];
  const supportedPaths = uniquePaths.filter((filePath) => {
    if (!classifyMediaFile(filePath)) return false;
    try {
      return fs.statSync(filePath).isFile();
    } catch {
      return false;
    }
  });
  const skipped = uniquePaths.length - supportedPaths.length;

  const media = await Promise.all(
    supportedPaths.map(async (filePath) => {
      const type = classifyMediaFile(filePath);
      let dimensions = { width: 0, height: 0 };
      let hasAudio = false;
      let duration = null;
      let fps = null;
      if (type !== "image") {
        try {
          const probe = await probeFile(filePath);
          const visualStream = (probe.streams || []).find(
            (stream) => stream.codec_type === "video",
          );
          dimensions = displayDimensions(visualStream);
          hasAudio = (probe.streams || []).some((stream) => stream.codec_type === "audio");
          duration = Number(probe.format?.duration);
          const detectedFps = streamFrameRate(visualStream);
          if (detectedFps) fps = Math.round(detectedFps * 100) / 100;
        } catch {
          // The renderer can still load each selected file and inspect it locally.
        }
      }
      return Object.freeze({
        name: path.basename(filePath),
        path: filePath,
        type,
        url: pathToFileURL(filePath).href,
        duration: Number.isFinite(duration) && duration > 0 ? duration : null,
        width: dimensions.width || null,
        height: dimensions.height || null,
        fps,
        hasAudio,
      });
    }),
  );
  return { media: Object.freeze(media), skipped };
}

async function importMediaPaths(_event, filePaths) {
  return inspectMediaPaths(filePaths);
}

async function pickMedia() {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Add media",
    buttonLabel: "Add to project",
    properties: ["openFile", "multiSelections"],
    filters: [
      {
        name: "Video, photos, and audio",
        extensions: [
          ...extensionList(VIDEO_EXTENSIONS),
          ...extensionList(IMAGE_EXTENSIONS),
          ...extensionList(AUDIO_EXTENSIONS),
        ],
      },
      { name: "Video", extensions: extensionList(VIDEO_EXTENSIONS) },
      { name: "Photos", extensions: extensionList(IMAGE_EXTENSIONS) },
      { name: "Audio", extensions: extensionList(AUDIO_EXTENSIONS) },
    ],
  });

  if (result.canceled || result.filePaths.length === 0) return null;

  const { media } = await inspectMediaPaths(result.filePaths);
  if (media.length === 0) {
    await dialog.showMessageBox(mainWindow, {
      type: "error",
      title: "Unsupported file",
      message: "Anon Editor accepts video, photo, and audio files.",
    });
    return [];
  }

  return media;
}

const MAX_SUBTITLE_BYTES = 5 * 1024 * 1024;

async function pickSubtitle() {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Import subtitle",
    buttonLabel: "Import subtitle",
    properties: ["openFile"],
    filters: [{ name: "Subtitles (SRT, VTT)", extensions: ["srt", "vtt"] }],
  });

  if (result.canceled || result.filePaths.length === 0) return null;

  const filePath = result.filePaths[0];
  const stat = await fsPromises.stat(filePath);
  if (stat.size > MAX_SUBTITLE_BYTES) {
    throw new Error("Subtitle file exceeds the 5 MB limit");
  }

  const content = await fsPromises.readFile(filePath, "utf8");
  const entries = parseSubtitles(content);
  return {
    name: path.basename(filePath),
    entries,
  };
}

function newProject() {
  currentProjectPath = null;
  return true;
}

async function saveProject(_event, project) {
  const serialized = serializeProject(project);
  let destination = currentProjectPath;

  if (!destination) {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: "Save Anon Editor project",
      buttonLabel: "Save project",
      defaultPath: "anon-project.anonproj",
      filters: [{ name: "Anon Editor Project", extensions: ["anonproj"] }],
    });
    if (result.canceled || !result.filePath) return null;
    destination = result.filePath.endsWith(".anonproj")
      ? result.filePath
      : `${result.filePath}.anonproj`;
  }

  await fsPromises.writeFile(destination, serialized, "utf8");
  currentProjectPath = destination;
  return {
    path: destination,
    name: path.basename(destination),
  };
}

async function openProject() {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Open Anon Editor project",
    buttonLabel: "Open project",
    properties: ["openFile"],
    filters: [{ name: "Anon Editor Project", extensions: ["anonproj"] }],
  });
  if (result.canceled || result.filePaths.length === 0) return null;

  return loadProjectFromPath(result.filePaths[0]);
}

async function loadProjectFromPath(source) {
  const project = parseProject(await fsPromises.readFile(source, "utf8"));
  const missingPaths = [];
  project.assets = await Promise.all(project.assets.map(async (asset) => {
    const missing = !fs.existsSync(asset.path);
    if (missing) missingPaths.push(asset.path);
    let hasAudio = asset.hasAudio;
    if (!missing && asset.type === "video" && !hasAudio) {
      try {
        const probe = await probeFile(asset.path);
        hasAudio = (probe.streams || []).some((stream) => stream.codec_type === "audio");
      } catch {
        // Preserve the saved value if the source cannot be probed.
      }
    }
    return {
      ...asset,
      hasAudio,
      missing,
      url: pathToFileURL(asset.path).href,
    };
  }));
  currentProjectPath = source;
  return {
    project,
    missingPaths,
    path: source,
    name: path.basename(source),
  };
}

function defaultExportPath(project) {
  const firstAssetPath = project.assets?.find((asset) => asset?.path)?.path;
  const directory = firstAssetPath ? path.dirname(firstAssetPath) : app.getPath("videos");
  return path.join(directory, "anonymous-video.mp4");
}

async function pickExportOutput(_event, projectInput) {
  const project = normalizeProject(projectInput);
  const result = await dialog.showSaveDialog(mainWindow, {
    title: "Export anonymous video",
    buttonLabel: `Export ${project.canvas.resolution || 1080}p`,
    defaultPath: defaultExportPath(project),
    filters: [{ name: "MP4 Video", extensions: ["mp4"] }],
  });
  if (result.canceled || !result.filePath) return null;
  return result.filePath.endsWith(".mp4")
    ? result.filePath
    : `${result.filePath}.mp4`;
}

function beautyBeginSession() {
  beautyCleanupSession();
  const dir = path.join(
    os.tmpdir(),
    `anon-beauty-${process.pid}-${crypto.randomBytes(6).toString("hex")}`,
  );
  fs.mkdirSync(dir, { recursive: true });
  activeBeautySession = { dir, child: null, canceled: false, exitPromise: null };
  return { ok: true };
}

function beautySaveImage(_event, clipId, pngBytes) {
  if (!activeBeautySession || activeBeautySession.canceled) {
    throw new Error("Beauty session is not active");
  }
  const safeId = String(clipId || "clip").replace(/[^a-zA-Z0-9_-]/g, "_");
  const outPath = path.join(activeBeautySession.dir, `beauty-${safeId}.png`);
  fs.writeFileSync(outPath, Buffer.from(pngBytes));
  return outPath;
}

function beautyStartVideo(_event, clipId, fps) {
  if (!activeBeautySession || activeBeautySession.canceled) {
    throw new Error("Beauty session is not active");
  }
  const safeId = String(clipId || "clip").replace(/[^a-zA-Z0-9_-]/g, "_");
  const outPath = path.join(activeBeautySession.dir, `beauty-${safeId}.mp4`);
  const safeFps = Number(fps) === 60 ? 60 : 30;
  const child = spawn(
    bundledMediaTool("ffmpeg"),
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-f",
      "image2pipe",
      "-vcodec",
      "mjpeg",
      "-framerate",
      String(safeFps),
      "-i",
      "-",
      "-c:v",
      "libx264",
      "-preset",
      "ultrafast",
      "-crf",
      "12",
      "-pix_fmt",
      "yuv420p",
      "-an",
      outPath,
    ],
    { windowsHide: true, stdio: ["pipe", "ignore", "pipe"] },
  );
  let stderr = "";
  child.stderr.on("data", (chunk) => {
    if (stderr.length < 65536) stderr += chunk.toString("utf8");
  });
  const exitPromise = new Promise((resolve, reject) => {
    child.on("error", reject);
    child.on("close", (code) => {
      if (activeBeautySession?.canceled) {
        const err = new Error("Export canceled by user");
        err.canceled = true;
        reject(err);
      } else if (code === 0) {
        resolve(outPath);
      } else {
        reject(new Error(`Face Beauty encoder failed: ${stderr.trim() || code}`));
      }
    });
  });
  activeBeautySession.child = child;
  activeBeautySession.exitPromise = exitPromise;
  return outPath;
}

function beautyPushFrame(_event, jpegBytes) {
  if (!activeBeautySession || activeBeautySession.canceled || !activeBeautySession.child) {
    return false;
  }
  const stdin = activeBeautySession.child.stdin;
  if (!stdin || stdin.destroyed) return false;
  const buf = Buffer.from(jpegBytes);
  if (stdin.write(buf)) return true;
  return new Promise((resolve) => {
    stdin.once("drain", () => resolve(true));
  });
}

async function beautyEndVideo() {
  if (!activeBeautySession || !activeBeautySession.child) return null;
  const child = activeBeautySession.child;
  const exitPromise = activeBeautySession.exitPromise;
  activeBeautySession.child = null;
  activeBeautySession.exitPromise = null;
  try {
    child.stdin.end();
  } catch {
    // Ignore if already closed.
  }
  return await exitPromise;
}

function beautyCleanupSession() {
  if (!activeBeautySession) return true;
  const sessionRef = activeBeautySession;
  activeBeautySession = null;
  sessionRef.canceled = true;
  if (sessionRef.child) {
    try {
      sessionRef.child.kill();
    } catch {
      // Ignore if already exited.
    }
  }
  try {
    fs.rmSync(sessionRef.dir, { recursive: true, force: true });
  } catch {
    // Ignore cleanup errors.
  }
  return true;
}

async function exportVideo(_event, projectInput, options = {}) {
  const project = normalizeProject(projectInput);
  let destination = options.outputPath || null;
  if (!destination) {
    destination = await pickExportOutput(_event, project);
    if (!destination) return null;
  }
  const beautyOverrides =
    options.beautyOverrides && typeof options.beautyOverrides === "object"
      ? new Map(Object.entries(options.beautyOverrides))
      : null;

  mainWindow.webContents.send("export:progress", {
    progress: 0,
    stage: "Rendering timeline",
  });
  activeExportController = new AbortController();
  let exported;
  try {
    exported = await exportProject(project, destination, {
      force: true,
      quality: options.quality,
      beautyOverrides,
      signal: activeExportController.signal,
      onProgress: (progress) => {
        if (!mainWindow || mainWindow.isDestroyed()) return;
        mainWindow.webContents.send("export:progress", {
          progress,
          stage: progress >= 1 ? "Verifying anonymous output" : "Rendering timeline",
        });
      },
    });
  } catch (error) {
    if (error?.canceled) return { canceled: true };
    throw error;
  } finally {
    activeExportController = null;
  }
  mainWindow.webContents.send("export:progress", {
    progress: 1,
    stage: "Export verified",
  });
  return {
    output: exported.output,
    duration: exported.duration,
    quality: exported.quality,
    verification: exported.verification.summary,
  };
}

function cancelExport() {
  let canceled = false;
  if (activeBeautySession) {
    activeBeautySession.canceled = true;
    if (activeBeautySession.child) {
      try {
        activeBeautySession.child.kill();
      } catch {
        // Ignore.
      }
    }
    canceled = true;
  }
  if (activeExportController) {
    activeExportController.abort();
    canceled = true;
  }
  return canceled;
}

function showOutputInFolder(_event, filePath) {
  if (typeof filePath === "string" && fs.existsSync(filePath)) {
    shell.showItemInFolder(filePath);
    return true;
  }
  return false;
}

async function openOutputFile(_event, filePath) {
  if (typeof filePath !== "string" || !fs.existsSync(filePath)) {
    return "Output file does not exist";
  }
  return shell.openPath(filePath);
}

function createMenu() {
  return Menu.buildFromTemplate([
    {
      label: "File",
      submenu: [
        {
          label: "New project",
          accelerator: "CmdOrCtrl+N",
          click: () => mainWindow?.webContents.send("project:request-new"),
        },
        {
          label: "Open project",
          accelerator: "CmdOrCtrl+Shift+O",
          click: () => mainWindow?.webContents.send("project:request-open"),
        },
        {
          label: "Save project",
          accelerator: "CmdOrCtrl+S",
          click: () => mainWindow?.webContents.send("project:request-save"),
        },
        {
          label: "Export 1080p",
          accelerator: "CmdOrCtrl+E",
          click: () => mainWindow?.webContents.send("export:request"),
        },
        { type: "separator" },
        {
          label: "Add video or photo",
          accelerator: "CmdOrCtrl+O",
          click: () => mainWindow?.webContents.send("media:request-pick"),
        },
        { type: "separator" },
        { role: "quit" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "resetZoom" },
        { role: "togglefullscreen" },
      ],
    },
  ]);
}

const hasSingleInstanceLock = smokeTest ? true : app.requestSingleInstanceLock();
if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.on("second-instance", (_event, commandLine) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
    const projectArg = extractProjectArg(commandLine);
    if (projectArg) {
      if (mainWindow && !mainWindow.webContents.isLoading()) {
        openProjectInRenderer(projectArg);
      } else {
        pendingProjectPath = projectArg;
      }
    }
  });
}

app.whenReady().then(() => {
  if (!hasSingleInstanceLock) return;
  installOfflineBoundary();
  ipcMain.handle("media:pick", pickMedia);
  ipcMain.handle("media:import-paths", importMediaPaths);
  ipcMain.handle("subtitle:pick", pickSubtitle);
  ipcMain.handle("project:new", newProject);
  ipcMain.handle("project:save", saveProject);
  ipcMain.handle("project:open", openProject);
  ipcMain.handle("fonts:list", () => listSystemFonts().map((f) => f.name));
  ipcMain.handle("beauty:load-assets", () => {
    const vendorDir = path.join(__dirname, "vendor", "mediapipe");
    return {
      wasmBinary: fs.readFileSync(
        path.join(vendorDir, "wasm", "vision_wasm_internal.wasm"),
      ),
      modelBuffer: fs.readFileSync(
        path.join(vendorDir, "face_landmarker.task"),
      ),
    };
  });
  ipcMain.handle("export:pick-output", pickExportOutput);
  ipcMain.handle("export:video", exportVideo);
  ipcMain.handle("export:cancel", cancelExport);
  ipcMain.handle("beauty:begin-session", beautyBeginSession);
  ipcMain.handle("beauty:save-image", beautySaveImage);
  ipcMain.handle("beauty:start-video", beautyStartVideo);
  ipcMain.handle("beauty:push-frame", beautyPushFrame);
  ipcMain.handle("beauty:end-video", beautyEndVideo);
  ipcMain.handle("beauty:cleanup-session", beautyCleanupSession);
  ipcMain.on("project:set-dirty", (_event, dirty) => {
    projectDirty = Boolean(dirty);
  });
  ipcMain.handle("output:show-in-folder", showOutputInFolder);
  ipcMain.handle("output:open-file", openOutputFile);
  Menu.setApplicationMenu(createMenu());
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
