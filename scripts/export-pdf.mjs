#!/usr/bin/env node
/**
 * vint-slides vector PDF exporter (zero npm deps; uses local headless Chrome @media print).
 *
 * Usage:
 *   node scripts/export-pdf.mjs <dist/index.html> [output.pdf]
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "google-chrome",
  "chromium",
].filter(Boolean);

function findChrome() {
  for (const c of CHROME_CANDIDATES) {
    if (c.startsWith("/")) {
      if (fs.existsSync(c)) return c;
    } else {
      try {
        execFileSync("which", [c], { stdio: "ignore" });
        return c;
      } catch {}
    }
  }
  return null;
}

const [inArg, outArg] = process.argv.slice(2);
if (!inArg) {
  console.error("Usage: node scripts/export-pdf.mjs <dist/index.html> [output.pdf]");
  process.exit(1);
}

const htmlPath = path.resolve(inArg);
if (!fs.existsSync(htmlPath)) {
  console.error(`Input HTML not found: ${htmlPath}`);
  process.exit(1);
}

const outPdf = outArg
  ? path.resolve(outArg)
  : path.join(path.dirname(htmlPath), `${path.basename(htmlPath, ".html")}.pdf`);

const chrome = findChrome();
if (!chrome) {
  console.error("Chrome/Chromium not found. Set CHROME_PATH or install Google Chrome.");
  process.exit(1);
}

execFileSync(
  chrome,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-pdf-header-footer",
    `--print-to-pdf=${outPdf}`,
    `file://${htmlPath}?capture=1`,
  ],
  { stdio: "inherit", timeout: 30000 }
);

const sizeKb = (fs.statSync(outPdf).size / 1024).toFixed(1);
console.log(`Exported vector PDF (${sizeKb} KB) -> ${outPdf}`);
