"use strict";

const fs = require("node:fs");
const path = require("node:path");

const CURATED_WIN_FONTS = [
  { name: "Arial", regular: "arial.ttf", bold: "arialbd.ttf", italic: "ariali.ttf", boldItalic: "arialbi.ttf" },
  { name: "Segoe UI", regular: "segoeui.ttf", bold: "segoeuib.ttf", italic: "segoeuii.ttf", boldItalic: "segoeuiz.ttf" },
  { name: "Calibri", regular: "calibri.ttf", bold: "calibrib.ttf", italic: "calibrii.ttf", boldItalic: "calibriz.ttf" },
  { name: "Verdana", regular: "verdana.ttf", bold: "verdanab.ttf", italic: "verdanai.ttf", boldItalic: "verdanaz.ttf" },
  { name: "Tahoma", regular: "tahoma.ttf", bold: "tahomabd.ttf" },
  { name: "Trebuchet MS", regular: "trebuc.ttf", bold: "trebucbd.ttf", italic: "trebucit.ttf", boldItalic: "trebucbi.ttf" },
  { name: "Georgia", regular: "georgia.ttf", bold: "georgiab.ttf", italic: "georgiai.ttf", boldItalic: "georgiaz.ttf" },
  { name: "Times New Roman", regular: "times.ttf", bold: "timesbd.ttf", italic: "timesi.ttf", boldItalic: "timesbi.ttf" },
  { name: "Cambria", regular: "cambria.ttc", bold: "cambriab.ttf", italic: "cambriai.ttf", boldItalic: "cambriaz.ttf" },
  { name: "Impact", regular: "impact.ttf" },
  { name: "Consolas", regular: "consola.ttf", bold: "consolab.ttf", italic: "consolai.ttf", boldItalic: "consolaz.ttf" },
  { name: "Courier New", regular: "cour.ttf", bold: "courbd.ttf", italic: "couri.ttf", boldItalic: "courbi.ttf" },
  { name: "Comic Sans MS", regular: "comic.ttf", bold: "comicbd.ttf", italic: "comici.ttf", boldItalic: "comicz.ttf" },
  { name: "Candara", regular: "candara.ttf", bold: "candarab.ttf", italic: "candarai.ttf", boldItalic: "candaraz.ttf" },
  { name: "Constantia", regular: "constan.ttf", bold: "constanb.ttf", italic: "constani.ttf", boldItalic: "constanz.ttf" },
  { name: "Corbel", regular: "corbel.ttf", bold: "corbelb.ttf", italic: "corbeli.ttf", boldItalic: "corbelz.ttf" },
  { name: "Palatino Linotype", regular: "pala.ttf", bold: "palab.ttf", italic: "palai.ttf", boldItalic: "palabi.ttf" },
  { name: "Garamond", regular: "gara.ttf", bold: "garabd.ttf", italic: "garait.ttf" },
  { name: "Franklin Gothic Medium", regular: "framd.ttf", italic: "framdit.ttf" },
  { name: "Lucida Console", regular: "lucon.ttf" },
  { name: "Bahnschrift", regular: "bahnschrift.ttf" },
  { name: "Ink Free", regular: "inkfree.ttf" },
];

let cachedFonts = null;

function fontDirectories() {
  return [
    process.env.WINDIR && path.join(process.env.WINDIR, "Fonts"),
    "C:\\Windows\\Fonts",
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Microsoft", "Windows", "Fonts"),
    "/System/Library/Fonts",
    "/Library/Fonts",
    "/usr/share/fonts/truetype",
  ].filter(Boolean);
}

function existingFontPath(fileName) {
  if (!fileName) return null;
  for (const dir of fontDirectories()) {
    const candidate = path.join(dir, fileName);
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function listSystemFonts() {
  if (cachedFonts) return cachedFonts;
  const list = [];
  const seen = new Set();

  for (const spec of CURATED_WIN_FONTS) {
    const regular = existingFontPath(spec.regular);
    if (!regular) continue;
    seen.add(spec.name.toLowerCase());
    list.push({
      name: spec.name,
      regular,
      bold: existingFontPath(spec.bold) || regular,
      italic: existingFontPath(spec.italic) || regular,
      boldItalic:
        existingFontPath(spec.boldItalic) ||
        existingFontPath(spec.bold) ||
        existingFontPath(spec.italic) ||
        regular,
    });
  }

  // Also pick up user-installed custom fonts (deduplicated & capped for snappy UI)
  const userFontDir =
    process.env.LOCALAPPDATA &&
    path.join(process.env.LOCALAPPDATA, "Microsoft", "Windows", "Fonts");
  if (userFontDir && fs.existsSync(userFontDir)) {
    try {
      const entries = fs.readdirSync(userFontDir).sort();
      const weightSuffix = /[-_\s]+(bold|italic|oblique|light|thin|black|medium|semibold|extrabold|regular|condensed|narrow|variable).*$/i;
      for (const entry of entries) {
        if (list.length >= 120) break;
        const ext = path.extname(entry).toLowerCase();
        if (ext !== ".ttf" && ext !== ".otf") continue;
        const rawBase = path.basename(entry, ext).replace(/[-_]+/g, " ").trim();
        const base = rawBase.replace(weightSuffix, "").trim() || rawBase;
        if (!base || seen.has(base.toLowerCase())) continue;
        seen.add(base.toLowerCase());
        const full = path.join(userFontDir, entry);
        list.push({
          name: base,
          regular: full,
          bold: full,
          italic: full,
          boldItalic: full,
        });
      }
    } catch {
      // Ignore unreadable font directory.
    }
  }

  cachedFonts = list;
  return list;
}

function resolveFontFile(fontFamily, fontWeight = "normal", fontStyle = "normal", fallbackPath = null) {
  const fonts = listSystemFonts();
  const target = String(fontFamily || "").trim().toLowerCase();
  const entry =
    (target && fonts.find((f) => f.name.toLowerCase() === target)) || fonts[0] || null;
  if (!entry) return fallbackPath;
  const isBold = fontWeight === "bold";
  const isItalic = fontStyle === "italic";
  if (isBold && isItalic) return entry.boldItalic || entry.bold || entry.regular;
  if (isBold) return entry.bold || entry.regular;
  if (isItalic) return entry.italic || entry.regular;
  return entry.regular;
}

module.exports = {
  listSystemFonts,
  resolveFontFile,
};
