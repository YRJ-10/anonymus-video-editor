"use strict";

const { contextBridge, ipcRenderer, webUtils } = require("electron");

function subscribe(channel, callback) {
  const listener = (_event, ...args) => callback(...args);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld(
  "anonEditor",
  Object.freeze({
    pickMedia: () => ipcRenderer.invoke("media:pick"),
    importMediaFiles: (files) => {
      const paths = Array.from(files || [])
        .map((file) => {
          try {
            return webUtils.getPathForFile(file);
          } catch {
            return "";
          }
        })
        .filter(Boolean);
      return ipcRenderer.invoke("media:import-paths", paths);
    },
    pickSubtitle: () => ipcRenderer.invoke("subtitle:pick"),
    listFonts: () => ipcRenderer.invoke("fonts:list"),
    newProject: () => ipcRenderer.invoke("project:new"),
    saveProject: (project) => ipcRenderer.invoke("project:save", project),
    openProject: () => ipcRenderer.invoke("project:open"),
    detectGpu: () => ipcRenderer.invoke("export:detect-gpu"),
    pickExportOutput: (project) => ipcRenderer.invoke("export:pick-output", project),
    exportVideo: (project, options) => ipcRenderer.invoke("export:video", project, options),
    cancelExport: () => ipcRenderer.invoke("export:cancel"),
    beautyBeginSession: () => ipcRenderer.invoke("beauty:begin-session"),
    beautyLoadAssets: () => ipcRenderer.invoke("beauty:load-assets"),
    beautySaveImage: (clipId, bytes) => ipcRenderer.invoke("beauty:save-image", clipId, bytes),
    beautyStartVideo: (params) => ipcRenderer.invoke("beauty:start-video", params),
    beautyReadFrame: () => ipcRenderer.invoke("beauty:read-frame"),
    beautyPushFrame: (bytes) => ipcRenderer.invoke("beauty:push-frame", bytes),
    beautyEndVideo: () => ipcRenderer.invoke("beauty:end-video"),
    beautyCleanupSession: () => ipcRenderer.invoke("beauty:cleanup-session"),
    setDirty: (dirty) => ipcRenderer.send("project:set-dirty", Boolean(dirty)),
    showInFolder: (filePath) => ipcRenderer.invoke("output:show-in-folder", filePath),
    openFile: (filePath) => ipcRenderer.invoke("output:open-file", filePath),
    onPickRequested: (callback) => {
      return subscribe("media:request-pick", callback);
    },
    onNewProjectRequested: (callback) => subscribe("project:request-new", callback),
    onOpenProjectRequested: (callback) => subscribe("project:request-open", callback),
    onProjectOpened: (callback) => subscribe("project:opened", callback),
    onSaveProjectRequested: (callback) => subscribe("project:request-save", callback),
    onExportRequested: (callback) => subscribe("export:request", callback),
    onExportProgress: (callback) => subscribe("export:progress", callback),
  }),
);
