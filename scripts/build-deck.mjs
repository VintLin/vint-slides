#!/usr/bin/env node
/**
 * vint-slides deterministic single-file HTML deck assembler (zero npm deps).
 *
 * Usage:
 *   node scripts/build-deck.mjs <deck-dir> [--out <output.html>]
 *
 * Expects:
 *   <deck-dir>/deck.json
 *   <deck-dir>/slides/s01.html, s02.html, ...
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOKENS_PATH = path.resolve(__dirname, "../references/design-tokens.json");

function parseArgs(argv) {
  let deckDir = null;
  let outFile = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--out" && argv[i + 1]) {
      outFile = path.resolve(argv[++i]);
    } else if (!argv[i].startsWith("--")) {
      deckDir = path.resolve(argv[i]);
    }
  }
  if (!deckDir) {
    console.error("Usage: node scripts/build-deck.mjs <deck-dir> [--out <output.html>]");
    process.exit(1);
  }
  return { deckDir, outFile: outFile || path.join(deckDir, "dist", "index.html") };
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function themeCssVars(t) {
  const lines = [
    `--bg: ${t.bg};`,
    `--surface: ${t.surface};`,
    `--surface-subtle: ${t.surfaceSubtle};`,
    `--surface-muted: ${t.surfaceMuted};`,
    `--panel: ${t.panel};`,
    `--panel-strong: ${t.panelStrong};`,
    `--ink: ${t.ink};`,
    `--body: ${t.body};`,
    `--muted: ${t.muted};`,
    `--subtle: ${t.subtle};`,
    `--line: ${t.line};`,
    `--line-strong: ${t.lineStrong};`,
    `--grid-dot: ${t.gridDot};`,
    `--code-block: ${t.codeBlock};`,
    `--marker: ${t.marker};`,
    `--marker-ink: ${t.markerInk};`,
    `--hl-plate: ${t.hairline.plate};`,
    `--hl-hi: ${t.hairline.hi};`,
    `--hl-edge: ${t.hairline.edge};`,
    `--hl-mid: ${t.hairline.mid};`,
    `--hl-lo: ${t.hairline.lo};`,
  ];
  for (const [name, c] of Object.entries(t.accents)) {
    lines.push(`--${name}-fill: ${c.fill};`);
    lines.push(`--${name}-fill-strong: ${c.fillStrong};`);
    lines.push(`--${name}-stroke: ${c.stroke};`);
    lines.push(`--${name}-solid: ${c.solid};`);
    lines.push(`--${name}-text: ${c.text};`);
    lines.push(`--${name}-on-solid: ${c.onSolid};`);
  }
  return lines.join("\n  ");
}

function scopeCss(css, slideIndex) {
  const prefix = `.slide[data-slide="${slideIndex}"]`;
  return css.replace(/(^|\})\s*([^{}@]+)\{/g, (match, brace, selectors) => {
    const trimmed = selectors.trim();
    if (!trimmed || trimmed.startsWith("@") || trimmed.startsWith("from") || trimmed.startsWith("to") || /^\d+%/.test(trimmed)) {
      return match;
    }
    const scoped = trimmed
      .split(",")
      .map((s) => {
        const clean = s.trim();
        if (!clean) return clean;
        if (clean.startsWith(".slide")) return clean.replace(/^\.slide\b/, prefix);
        return `${prefix} ${clean}`;
      })
      .join(", ");
    return `${brace}\n${scoped} {`;
  });
}

function loadSlides(deckDir, deckMeta) {
  const slidesDir = path.join(deckDir, "slides");
  if (!fs.existsSync(slidesDir)) {
    throw new Error(`Slides directory not found: ${slidesDir}`);
  }
  const files = fs
    .readdirSync(slidesDir)
    .filter((f) => f.endsWith(".html"))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (files.length === 0) {
    throw new Error(`No slide fragments (*.html) found in ${slidesDir}`);
  }

  const slides = [];
  const scopedStyles = [];
  const figureScripts = [];
  const notesMap = deckMeta.notes || {};

  files.forEach((file, idx) => {
    const slideNum = idx + 1;
    const stem = path.basename(file, ".html");
    let raw = fs.readFileSync(path.join(slidesDir, file), "utf8").trim();

    // Extract and auto-scope per-slide <style> blocks
    raw = raw.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, css) => {
      scopedStyles.push(`/* ${file} */\n${scopeCss(css.trim(), slideNum)}`);
      return "";
    }).trim();

    // Extract live <script type="vint-figure"> blocks to run after VintHairline init
    raw = raw.replace(/<script\b[^>]*type=["']vint-figure["'][^>]*>([\s\S]*?)<\/script>/gi, (_, code) => {
      figureScripts.push(`/* ${file} */\n(() => {\n${code.trim()}\n})();`);
      return "";
    }).trim();

    if (!/^<section\b/i.test(raw)) {
      raw = `<section class="slide" data-layout="L03" data-theme="${deckMeta.defaultTheme || "light"}" data-recipe="cascade">\n${raw}\n</section>`;
    }

    // Inject data-slide="N" and data-slide-id if absent
    raw = raw.replace(/^<section\b([^>]*)>/i, (_, attrs) => {
      let out = attrs;
      if (!/\bclass=/.test(out)) out += ` class="slide"`;
      if (!/\bdata-slide=/.test(out)) out += ` data-slide="${slideNum}"`;
      if (!/\bdata-slide-id=/.test(out)) out += ` data-slide-id="${stem}"`;
      if (!/\bdata-theme=/.test(out)) out += ` data-theme="${deckMeta.defaultTheme || "light"}"`;
      if (!/\bdata-recipe=/.test(out)) out += ` data-recipe="cascade"`;
      if (notesMap[stem] && !/\bdata-notes=/.test(out)) {
        out += ` data-notes="${escapeHtml(notesMap[stem])}"`;
      }
      return `<section${out}>`;
    });

    slides.push(raw);
  });

  return { slides, scopedStyles, figureScripts };
}

function buildStylesheet(tokens, density, customCss, scopedStyles) {
  const pad = tokens.stage.padding[density] || tokens.stage.padding.speaker;
  const sc = tokens.typography.scale[density] || tokens.typography.scale.speaker;

  return `
:root,
[data-theme="light"] {
  ${themeCssVars(tokens.themes.light)}
}

[data-theme="dark"] {
  ${themeCssVars(tokens.themes.dark)}
}

:root {
  --font-sans: ${tokens.typography.fontSans};
  --font-mono: ${tokens.typography.fontMono};
  --ease-lift: ${tokens.motion.easing.lift};
  --ease-page: ${tokens.motion.easing.page};
  --ease-draw: ${tokens.motion.easing.draw};
  --ease-standard: ${tokens.motion.easing.standard};
  --pad-x: ${pad.x}px;
  --pad-top: ${pad.top}px;
  --pad-bottom: ${pad.bottom}px;
  --sz-hero: ${sc.hero.size};
  --lh-hero: ${sc.hero.lineHeight};
  --ls-hero: ${sc.hero.letterSpacing};
  --sz-display: ${sc.display.size};
  --lh-display: ${sc.display.lineHeight};
  --ls-display: ${sc.display.letterSpacing};
  --sz-title: ${sc.title.size};
  --lh-title: ${sc.title.lineHeight};
  --ls-title: ${sc.title.letterSpacing};
  --sz-subtitle: ${sc.subtitle.size};
  --lh-subtitle: ${sc.subtitle.lineHeight};
  --sz-body: ${sc.body.size};
  --lh-body: ${sc.body.lineHeight};
  --sz-kpi: ${sc.kpi.size};
  --lh-kpi: ${sc.kpi.lineHeight};
  --ls-kpi: ${sc.kpi.letterSpacing};
  --sz-meta: ${sc.meta.size};
  --sz-micro: ${sc.micro.size};
}

*, *::before, *::after { box-sizing: border-box; }

html, body {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background: var(--stage-bg, #FFFFFF);
  color: var(--ink);
  font-family: var(--font-sans);
  font-weight: 400;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  transition: background-color ${tokens.motion.durationMs.page}ms var(--ease-page);
}

b, strong { font-weight: 500; }

/* Fixed 1920x1080 Stage */
.deck-viewport {
  position: fixed;
  inset: 0;
  overflow: hidden;
}

.deck-stage {
  position: absolute;
  left: 0;
  top: 0;
  width: 1920px;
  height: 1080px;
  transform-origin: 0 0;
  overflow: hidden;
}

/* Slide visibility invariant: visibility + opacity + pointer-events, NEVER display:none */
.slide {
  position: absolute;
  inset: 0;
  width: 1920px;
  height: 1080px;
  padding: var(--pad-top) var(--pad-x) var(--pad-bottom);
  background: var(--bg);
  color: var(--ink);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
  z-index: 1;
}

.slide[data-bg-grid="true"] {
  background-image: radial-gradient(var(--grid-dot) 1.25px, transparent 1.25px);
  background-size: 24px 24px;
}

.slide.active {
  visibility: visible;
  opacity: 1;
  pointer-events: auto;
  z-index: 3;
}

.slide.leaving {
  visibility: visible;
  pointer-events: none;
  z-index: 2;
}

img, video, canvas, svg {
  max-width: 100%;
  max-height: 100%;
}

/* Progressive enhancement fail-open gate */
body.motion-ready .slide:not(.active) [data-anim],
body.motion-ready .slide.active.preparing [data-anim] {
  opacity: 0;
}

body.capture-mode [data-anim],
body.low-power [data-anim],
#overview [data-anim] {
  opacity: 1 !important;
  transform: none !important;
  transition: none !important;
  animation: none !important;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
  [data-anim] {
    opacity: 1 !important;
    transform: none !important;
  }
}

/* Canonical Vint Hairline Slide Primitives */
.vs-meta-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: var(--sz-meta);
  font-weight: 400;
  color: var(--muted);
  letter-spacing: 0.04em;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 40px;
}

.vs-header {
  margin-bottom: 44px;
}

.vs-kicker {
  font-family: var(--font-mono);
  font-size: var(--sz-meta);
  font-weight: 400;
  color: var(--muted);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin-bottom: 14px;
}

.vs-hero-title {
  margin: 0;
  font-size: var(--sz-hero);
  font-weight: 500;
  line-height: var(--lh-hero);
  letter-spacing: var(--ls-hero);
  color: var(--ink);
}

.vs-display {
  margin: 0;
  font-size: var(--sz-display);
  font-weight: 500;
  line-height: var(--lh-display);
  letter-spacing: var(--ls-display);
  color: var(--ink);
}

.vs-title {
  margin: 0;
  font-size: var(--sz-title);
  font-weight: 500;
  line-height: var(--lh-title);
  letter-spacing: var(--ls-title);
  color: var(--ink);
}

.vs-subtitle {
  margin: 22px 0 0;
  font-size: var(--sz-subtitle);
  font-weight: 400;
  line-height: var(--lh-subtitle);
  color: var(--body);
  max-width: 1180px;
}

.vs-body {
  margin: 0;
  font-size: var(--sz-body);
  font-weight: 400;
  line-height: var(--lh-body);
  color: var(--body);
}

.vs-mono {
  font-family: var(--font-mono);
  font-weight: 400;
}

.vs-rule {
  width: 100%;
  height: 1px;
  background: var(--line-strong);
  transform-origin: left center;
}

.vs-vrule {
  width: 1px;
  height: 100%;
  background: var(--line-strong);
  transform-origin: top center;
}

/* Marker highlight */
.vs-mark {
  background: linear-gradient(transparent 14%, var(--marker) 14%, var(--marker) 88%, transparent 88%);
  background-repeat: no-repeat;
  background-size: 100% 100%;
  color: var(--marker-ink);
  padding: 0 8px;
  border-radius: 4px;
  display: inline;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}

/* Flat Hairline Cards & Frames (1:1 vint-draw mutual exclusion: pure --surface + 1px border OR borderless macaron tint; NO gray-filled cards) */
.vs-card {
  background: var(--surface);
  border: 1px solid var(--line-strong);
  border-radius: 14px;
  padding: 36px 34px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.vs-frame {
  background: var(--surface);
  border: 1px solid var(--line-strong);
  border-radius: 14px;
  overflow: hidden;
}

.vs-divider {
  border-top: 1px solid var(--line);
}

/* Borderless macaron tints (strictly border: none) */
.vs-tint-blue { background: var(--blue-fill) !important; border: none !important; color: var(--ink); }
.vs-tint-amber { background: var(--amber-fill) !important; border: none !important; color: var(--ink); }
.vs-tint-emerald { background: var(--emerald-fill) !important; border: none !important; color: var(--ink); }
.vs-tint-rose { background: var(--rose-fill) !important; border: none !important; color: var(--ink); }
.vs-tint-violet { background: var(--violet-fill) !important; border: none !important; color: var(--ink); }

/* Pills use Sans 500 (matching vint-draw .t-pill / .t-tag), never monospace */
.vs-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 16px;
  border-radius: 9999px;
  font-family: var(--font-sans);
  font-size: var(--sz-micro);
  font-weight: 500;
  letter-spacing: 0.01em;
  width: fit-content;
  background: var(--surface);
  border: 1px solid var(--line-strong);
  color: var(--body);
}

.vs-pill.vs-tint-blue { background: var(--blue-fill) !important; border: none !important; color: var(--blue-text); }
.vs-pill.vs-tint-emerald { background: var(--emerald-fill) !important; border: none !important; color: var(--emerald-text); }
.vs-pill.vs-tint-amber { background: var(--amber-fill) !important; border: none !important; color: var(--amber-text); }
.vs-pill.vs-tint-rose { background: var(--rose-fill) !important; border: none !important; color: var(--rose-text); }
.vs-pill.vs-tint-violet { background: var(--violet-fill) !important; border: none !important; color: var(--violet-text); }

.vs-card-num {
  font-family: var(--font-mono);
  font-size: var(--sz-meta);
  font-weight: 400;
  color: var(--muted);
}

.vs-card-title {
  margin: 0;
  font-size: var(--sz-title);
  font-weight: 500;
  line-height: var(--lh-title);
  color: var(--ink);
}

.vs-card-body {
  margin: 0;
  font-size: var(--sz-body);
  font-weight: 400;
  line-height: var(--lh-body);
  color: var(--body);
}

/* Grids & Layout Archetypes */
.vs-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px; flex: 1; }
.vs-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px; flex: 1; }
.vs-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; flex: 1; }

.vs-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 1px minmax(0, 1fr);
  gap: 56px;
  flex: 1;
  align-items: stretch;
}

.vs-stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
  height: 100%;
  justify-content: space-between;
}

.vs-stack-layer {
  flex: 1;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 32px;
  align-items: center;
  padding: 28px 36px;
  border-radius: 14px;
  border: 1px solid var(--line-strong);
  background: var(--surface);
}

.vs-towers {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 44px;
  flex: 1;
  align-items: end;
  padding-top: 20px;
}

.vs-tower-col {
  display: flex;
  flex-direction: column;
  gap: 18px;
  height: 100%;
  justify-content: flex-end;
}

.vs-tower-bar {
  width: 100%;
  border-radius: 10px 10px 4px 4px;
  transform-origin: bottom center;
}

.vs-kpi {
  font-size: var(--sz-kpi);
  font-weight: 400;
  line-height: var(--lh-kpi);
  letter-spacing: var(--ls-kpi);
  font-variant-numeric: tabular-nums;
  color: var(--ink);
}

.vs-bars {
  display: flex;
  flex-direction: column;
  gap: 26px;
  flex: 1;
  justify-content: center;
}

.vs-bar-row {
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr) 140px;
  gap: 28px;
  align-items: center;
}

.vs-bar-track {
  height: 36px;
  background: var(--surface-subtle);
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.vs-bar-fill {
  height: 100%;
  width: var(--pct, 60%);
  border-radius: 8px;
  background: var(--ink);
  transform-origin: left center;
}

.vs-pipeline {
  display: flex;
  align-items: stretch;
  gap: 18px;
  flex: 1;
}

.vs-pipe-step {
  flex: 1;
  background: var(--surface);
  border: 1px solid var(--line-strong);
  border-radius: 14px;
  padding: 32px 28px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: border-color 280ms var(--ease-lift);
}

.vs-pipe-step.is-current {
  border-color: var(--ink);
}

.vs-pipe-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 28px;
  flex: 0 0 32px;
}

.vs-diagram-split {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.85fr);
  gap: 44px;
  flex: 1;
  align-items: center;
}

.vs-diagram-stage {
  background: var(--surface);
  border: 1px solid var(--line-strong);
  border-radius: 14px;
  padding: 28px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.vs-matrix {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  flex: 1;
}

.vs-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--sz-body);
}

.vs-table th {
  text-align: left;
  font-family: var(--font-mono);
  font-size: var(--sz-meta);
  font-weight: 400;
  color: var(--muted);
  padding: 16px 20px;
  border-bottom: 1px solid var(--line-strong);
}

.vs-table td {
  padding: 20px;
  border-bottom: 1px solid var(--line);
  color: var(--body);
  vertical-align: top;
}

.vs-table td:first-child {
  color: var(--ink);
  font-weight: 500;
}

.vs-media-frame {
  flex: 1;
  border: 1px solid var(--line-strong);
  border-radius: 14px;
  overflow: hidden;
  background: var(--surface-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
}

.vs-media-slot {
  flex: 1;
  border: 1px dashed var(--line-strong);
  border-radius: 14px;
  background: var(--surface-subtle);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: var(--sz-meta);
}

/* Landing Hero Split & Bottom Index Rail */
.vs-hero-split {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  gap: 56px;
  flex: 1;
  align-items: center;
}

.vs-hero-copy {
  display: flex;
  flex-direction: column;
  gap: 26px;
}

.vs-hero-visual {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  position: relative;
}

.vs-index-rail {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 28px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
  margin-top: 28px;
}

.vs-index-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.vs-index-key {
  font-family: var(--font-mono);
  font-size: var(--sz-micro);
  color: var(--muted);
  letter-spacing: 0.05em;
}

.vs-index-val {
  font-size: 20px;
  font-weight: 400;
  color: var(--ink);
}

/* Keyboard Keycaps & Mini UI Window Chrome */
.vs-kbd-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.vs-kbd {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 8px;
  border: 1px solid var(--line-strong);
  background: var(--surface);
  font-family: var(--font-mono);
  font-size: var(--sz-micro);
  font-weight: 400;
  color: var(--ink);
}

.vs-kbd-hint {
  color: var(--muted);
}

/* vint-draw 4-Tone 3D Hairline Motif Support (1:1 style-base.svg) */
.vs-motif {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.vs-motif-svg {
  width: 100%;
  height: auto;
  overflow: visible;
}

.hl-hi { fill: none; stroke: var(--hl-hi); stroke-width: 1.25; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.hl-edge { fill: none; stroke: var(--hl-edge); stroke-width: 1; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.hl-mid { fill: none; stroke: var(--hl-mid); stroke-width: 1; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.hl-lo { fill: none; stroke: var(--hl-lo); stroke-width: 1; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.hl-plate { fill: var(--hl-plate); stroke: var(--hl-edge); stroke-width: 1; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.hl-sil { fill: var(--hl-plate); stroke: var(--hl-edge); stroke-width: 1; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.hl-hi-plate { fill: var(--hl-plate); stroke: var(--hl-hi); stroke-width: 1.15; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.hl-lo-plate { fill: var(--hl-plate); stroke: var(--hl-lo); stroke-width: 1; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.hl-crease { fill: none; stroke: var(--hl-mid); stroke-width: 1; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.hl-edge-line { fill: none; stroke: var(--hl-edge); stroke-width: 1; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.hl-hi-line { fill: none; stroke: var(--hl-hi); stroke-width: 1.15; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.hl-lo-line { fill: none; stroke: var(--hl-lo); stroke-width: 1; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.hl-hi-dot { fill: var(--hl-hi); stroke: none; }
.hl-edge-dot { fill: var(--hl-edge); stroke: none; }

/* Floating Deck Chrome (auto-hides after idle) */
.deck-chrome {
  position: fixed;
  right: 24px;
  bottom: 20px;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 9999px;
  background: var(--panel-strong);
  border: 1px solid var(--line-strong);
  backdrop-filter: blur(12px);
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--ink);
  opacity: 0.92;
  transition: opacity 280ms var(--ease-standard);
}

.deck-chrome.idle { opacity: 0.14; }
.deck-chrome:hover { opacity: 1; }

.deck-chrome button {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--muted);
  font-family: inherit;
  font-size: 13px;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
}

.deck-chrome button:hover {
  color: var(--ink);
  background: var(--surface-subtle);
}

.deck-counter {
  padding: 0 8px;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.deck-progress {
  position: fixed;
  left: 0;
  bottom: 0;
  height: 2px;
  background: var(--ink);
  opacity: 0.35;
  z-index: 45;
  transition: width 420ms var(--ease-lift);
}

/* Speaker Notes Drawer */
.deck-notes {
  position: fixed;
  left: 24px;
  bottom: 24px;
  max-width: 560px;
  z-index: 45;
  padding: 18px 22px;
  border-radius: 12px;
  background: var(--panel-strong);
  border: 1px solid var(--line-strong);
  backdrop-filter: blur(12px);
  color: var(--ink);
  font-size: 14px;
  line-height: 1.6;
  display: none;
}
.deck-notes.open { display: block; }
.deck-notes-head {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 8px;
}

/* Overview Grid (G / Esc) */
#overview {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(9, 9, 11, 0.88);
  backdrop-filter: blur(12px);
  padding: 40px;
  overflow-y: auto;
  display: none;
}

#overview.open {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  align-content: start;
}

.ov-card {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: #111113;
  cursor: pointer;
  transition: border-color 180ms ease;
}

.ov-card:hover, .ov-card.current { border-color: #FFFFFF; }

.ov-thumb {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #050505;
}

.ov-thumb-inner {
  position: absolute;
  left: 0;
  top: 0;
  width: 1920px;
  height: 1080px;
  transform-origin: 0 0;
  pointer-events: none;
}

.ov-label {
  padding: 10px 14px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: #D4D4D8;
  display: flex;
  justify-content: space-between;
}

body.capture-mode .deck-chrome,
body.capture-mode .deck-progress,
body.capture-mode .deck-notes,
body.capture-mode #overview {
  display: none !important;
}

/* Vector PDF Print Rules */
@page {
  size: 1920px 1080px;
  margin: 0;
}

@media print {
  html, body {
    width: 1920px !important;
    height: auto !important;
    overflow: visible !important;
    background: #FFFFFF !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  .deck-viewport {
    position: static !important;
    overflow: visible !important;
  }
  .deck-stage {
    position: static !important;
    transform: none !important;
    width: 1920px !important;
    height: auto !important;
    overflow: visible !important;
  }
  .slide {
    position: relative !important;
    visibility: visible !important;
    opacity: 1 !important;
    pointer-events: auto !important;
    break-after: page;
    page-break-after: always;
  }
  .slide:last-child {
    break-after: auto;
    page-break-after: auto;
  }
  [data-anim] {
    opacity: 1 !important;
    transform: none !important;
  }
  .deck-chrome, .deck-progress, .deck-notes, #overview {
    display: none !important;
  }
}

${customCss || ""}
${scopedStyles.join("\n\n")}
`;
}

function buildRuntimeJs(tokens) {
  const m = tokens.motion;
  return `
(() => {
  const STAGE_W = 1920;
  const STAGE_H = 1080;
  const EASE_LIFT = "${m.easing.lift}";
  const EASE_PAGE = "${m.easing.page}";
  const EASE_DRAW = "${m.easing.draw}";
  const DUR_PAGE = ${m.durationMs.page};
  const MID_TRIGGER = ${m.durationMs.midTrigger};
  const DUR_MORPH = ${m.durationMs.morph};

  const stage = document.getElementById("deck-stage");
  const slides = Array.from(stage.querySelectorAll(":scope > .slide"));
  const chrome = document.getElementById("deck-chrome");
  const counterEl = document.getElementById("deck-counter");
  const progressEl = document.getElementById("deck-progress");
  const notesEl = document.getElementById("deck-notes");
  const notesTextEl = document.getElementById("deck-notes-text");
  const notesHeadEl = document.getElementById("deck-notes-head");
  const overviewEl = document.getElementById("overview");

  const params = new URLSearchParams(location.search);
  const captureMode = params.get("capture") === "1";
  const reducedMotion = () =>
    captureMode ||
    document.body.classList.contains("low-power") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let current = 0;
  let navLocked = false;
  let pipeState = { idx: -1, step: 0, total: 0 };
  let themeOverride = null; // null | "light" | "dark"
  let idleTimer = null;

  if (captureMode) {
    document.body.classList.add("capture-mode");
  } else {
    document.body.classList.add("motion-ready");
  }

  function fitStage() {
    if (captureMode) {
      stage.style.transform = "translate(0px, 0px) scale(1)";
      return;
    }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / STAGE_W, vh / STAGE_H);
    const x = (vw - STAGE_W * scale) / 2;
    const y = (vh - STAGE_H * scale) / 2;
    stage.style.transform = \`translate(\${x}px, \${y}px) scale(\${scale})\`;
  }

  function syncThemeBg(slide) {
    const t = themeOverride || slide.getAttribute("data-theme") || "light";
    if (themeOverride) {
      slides.forEach((s) => s.setAttribute("data-theme", themeOverride));
    }
    document.documentElement.style.setProperty("--stage-bg", t === "dark" ? "#050505" : "#FFFFFF");
    chrome.setAttribute("data-theme", t);
    notesEl.setAttribute("data-theme", t);
  }

  function cancelSlideAnims(slide, { includeSelf = true } = {}) {
    slide.getAnimations({ subtree: true }).forEach((a) => {
      if (!includeSelf && a.effect && a.effect.target === slide) return;
      a.cancel();
    });
  }

  function revealInstant(slide) {
    cancelSlideAnims(slide);
    slide.classList.remove("preparing");
    slide.querySelectorAll("[data-anim]").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
      if (el.getAttribute("data-anim") === "draw") {
        el.style.strokeDasharray = "";
        el.style.strokeDashoffset = "";
      }
      if (el.getAttribute("data-anim") === "mark") {
        el.style.backgroundSize = "100% 100%";
      }
    });
    slide.querySelectorAll('[data-anim="step"]').forEach((s) => s.classList.remove("is-current"));
    pipeState = { idx: -1, step: 0, total: 0 };
    if (window.VintHairline) window.VintHairline.restSlide(slide);
  }

  function anim(el, keyframes, opts) {
    if (!el) return null;
    el.style.opacity = "";
    return el.animate(keyframes, { fill: "both", easing: EASE_LIFT, ...opts });
  }

  function runMorph(prevSlide, nextSlide) {
    if (reducedMotion() || !prevSlide || !nextSlide) return new Set();
    const morphed = new Set();
    const prevNodes = new Map();
    prevSlide.querySelectorAll("[data-morph-id]").forEach((el) => {
      prevNodes.set(el.getAttribute("data-morph-id"), el);
    });
    nextSlide.querySelectorAll("[data-morph-id]").forEach((target) => {
      const id = target.getAttribute("data-morph-id");
      const source = prevNodes.get(id);
      if (!source) return;
      const a = source.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      if (!a.width || !b.width || !a.height || !b.height) return;
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      const sx = a.width / b.width;
      const sy = a.height / b.height;
      morphed.add(target);
      target.style.transformOrigin = "top left";
      target.animate(
        [
          { transform: \`translate(\${dx}px, \${dy}px) scale(\${sx}, \${sy})\`, opacity: 0.85 },
          { transform: "translate(0px, 0px) scale(1, 1)", opacity: 1 },
        ],
        { duration: DUR_MORPH, easing: EASE_LIFT, fill: "both" }
      );
    });
    return morphed;
  }

  function playRecipe(slide, morphed = new Set()) {
    if (reducedMotion()) {
      revealInstant(slide);
      return;
    }
    cancelSlideAnims(slide, { includeSelf: false });
    slide.classList.remove("preparing");

    // Ensure container visibility before child animations run
    const recipe = slide.getAttribute("data-recipe") || "cascade";
    const qs = (sel) => Array.from(slide.querySelectorAll(sel)).filter((el) => !morphed.has(el));
    const fadeUp = (nodes, start = 0, step = 90, dur = 560, dist = 16) => {
      nodes.forEach((el, i) => {
        anim(el, [{ opacity: 0, transform: \`translateY(\${dist}px)\` }, { opacity: 1, transform: "translateY(0)" }], {
          duration: dur,
          delay: start + i * step,
        });
      });
    };

    const animateMarks = (delayBase = 420) => {
      qs('[data-anim="mark"]').forEach((el, i) => {
        el.animate(
          [{ backgroundSize: "0% 100%", opacity: 1 }, { backgroundSize: "100% 100%", opacity: 1 }],
          { duration: 680, delay: delayBase + i * 180, easing: "ease-out", fill: "both" }
        );
      });
    };

    const animateMotifs = (delayBase = 160) => {
      qs('[data-anim="motif"]').forEach((el, i) => {
        anim(
          el,
          [
            { opacity: 0, transform: "translateY(18px) scale(0.97)" },
            { opacity: 1, transform: "translateY(0px) scale(1)" },
          ],
          { duration: 640, delay: delayBase + i * 120, easing: EASE_DRAW }
        );
      });
      if (window.VintHairline) window.VintHairline.enterSlide(slide);
    };

    pipeState = { idx: -1, step: 0, total: 0 };

    switch (recipe) {
      case "hero": {
        qs('[data-anim="rule"]').forEach((el, i) => {
          anim(el, [{ transform: "scaleX(0)", opacity: 1 }, { transform: "scaleX(1)", opacity: 1 }], {
            duration: 640,
            delay: i * 100,
            easing: EASE_DRAW,
          });
        });
        fadeUp(qs('[data-anim="item"]'), 60, 110, 680, 16);
        animateMotifs(200);
        animateMarks(480);
        break;
      }

      case "split-mirror": {
        fadeUp(qs('[data-anim="item"]'), 0, 80, 500, 14);
        qs('[data-anim="left"]').forEach((el, i) => {
          anim(el, [{ opacity: 0, transform: "translateX(-24px)" }, { opacity: 1, transform: "translateX(0)" }], {
            duration: 580,
            delay: 140 + i * 80,
          });
        });
        qs('[data-anim="vrule"]').forEach((el) => {
          anim(el, [{ transform: "scaleY(0)", opacity: 1 }, { transform: "scaleY(1)", opacity: 1 }], {
            duration: 560,
            delay: 260,
            easing: EASE_DRAW,
          });
        });
        qs('[data-anim="right"]').forEach((el, i) => {
          anim(el, [{ opacity: 0, transform: "translateX(24px)" }, { opacity: 1, transform: "translateX(0)" }], {
            duration: 580,
            delay: 320 + i * 80,
          });
        });
        animateMotifs(220);
        break;
      }

      case "stack-build": {
        fadeUp(qs('[data-anim="item"]'), 0, 80, 480, 14);
        qs('[data-anim="stack-mid"]').forEach((el) => {
          anim(el, [{ opacity: 0, transform: "scaleY(0.88)" }, { opacity: 1, transform: "scaleY(1)" }], {
            duration: 540,
            delay: 120,
          });
        });
        qs('[data-anim="stack-top"]').forEach((el) => {
          anim(el, [{ opacity: 0, transform: "translateY(-24px)" }, { opacity: 1, transform: "translateY(0)" }], {
            duration: 580,
            delay: 300,
          });
        });
        qs('[data-anim="stack-bottom"]').forEach((el) => {
          anim(el, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }], {
            duration: 580,
            delay: 300,
          });
        });
        animateMotifs(240);
        break;
      }

      case "measure-up": {
        fadeUp(qs('[data-anim="item"]'), 0, 75, 480, 14);
        qs('[data-anim="tower"]').forEach((el, i) => {
          anim(el, [{ transform: "scaleY(0.04)", opacity: 0.4 }, { transform: "scaleY(1)", opacity: 1 }], {
            duration: 680,
            delay: 140 + i * 110,
            easing: EASE_DRAW,
          });
        });
        qs('[data-anim="kpi"]').forEach((el, i) => {
          anim(el, [{ opacity: 0, transform: "scale(0.94) translateY(8px)" }, { opacity: 1, transform: "scale(1) translateY(0)" }], {
            duration: 500,
            delay: 380 + i * 110,
          });
        });
        break;
      }

      case "bar-grow": {
        fadeUp(qs('[data-anim="item"]'), 0, 70, 460, 12);
        qs('[data-anim="bar"]').forEach((el, i) => {
          anim(el, [{ transform: "scaleX(0)", opacity: 1 }, { transform: "scaleX(1)", opacity: 1 }], {
            duration: 660,
            delay: 160 + i * 95,
            easing: EASE_DRAW,
          });
        });
        qs('[data-anim="value"]').forEach((el, i) => {
          anim(el, [{ opacity: 0, transform: "translateX(-8px)" }, { opacity: 1, transform: "translateX(0)" }], {
            duration: 420,
            delay: 340 + i * 95,
          });
        });
        animateMotifs(220);
        break;
      }

      case "pipeline": {
        fadeUp(qs('[data-anim="item"]'), 0, 75, 480, 14);
        const steps = qs('[data-anim="step"]');
        const arrows = qs('[data-anim="arrow"]');
        steps.forEach((s) => {
          s.style.opacity = "0.16";
          s.classList.remove("is-current");
        });
        arrows.forEach((a) => (a.style.opacity = "0.14"));
        pipeState = { idx: current, step: 0, total: steps.length };
        if (steps.length > 0) advancePipeline(slide, true);
        break;
      }

      case "hairline-draw": {
        fadeUp(qs('[data-anim="item"]'), 0, 85, 520, 14);
        qs('[data-anim="draw"]').forEach((el, i) => {
          let len = 320;
          try {
            if (typeof el.getTotalLength === "function") len = Math.ceil(el.getTotalLength());
          } catch {}
          el.style.strokeDasharray = String(len);
          el.animate(
            [{ strokeDashoffset: len, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }],
            { duration: 760, delay: 140 + i * 65, easing: EASE_DRAW, fill: "both" }
          );
        });
        animateMarks(520);
        break;
      }

      case "matrix-wave": {
        fadeUp(qs('[data-anim="item"]'), 0, 75, 480, 14);
        qs('[data-anim="cell"]').forEach((el, i) => {
          const r = Number(el.getAttribute("data-row") ?? Math.floor(i / 3));
          const c = Number(el.getAttribute("data-col") ?? (i % 3));
          anim(el, [{ opacity: 0, transform: "translateY(14px) scale(0.98)" }, { opacity: 1, transform: "translateY(0) scale(1)" }], {
            duration: 500,
            delay: 120 + (r + c) * 65,
          });
        });
        break;
      }

      case "quote-beat": {
        fadeUp(qs('[data-anim="item"]'), 0, 90, 500, 12);
        qs('[data-anim="line"]').forEach((el, i) => {
          anim(el, [{ opacity: 0.18, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)" }], {
            duration: 640,
            delay: 160 + i * 420,
          });
        });
        animateMarks(220 + qs('[data-anim="line"]').length * 360);
        break;
      }

      case "media-settle": {
        fadeUp(qs('[data-anim="item"]'), 0, 90, 520, 14);
        qs('[data-anim="media"]').forEach((el) => {
          anim(el, [{ opacity: 0, transform: "scale(1.035)" }, { opacity: 1, transform: "scale(1)" }], {
            duration: 820,
            delay: 120,
          });
        });
        break;
      }

      case "cascade":
      default: {
        fadeUp(qs('[data-anim]'), 40, 90, 560, 16);
        animateMotifs(180);
        animateMarks(420);
        break;
      }
    }
  }

  function advancePipeline(slide, initial = false) {
    const steps = Array.from(slide.querySelectorAll('[data-anim="step"]'));
    const arrows = Array.from(slide.querySelectorAll('[data-anim="arrow"]'));
    if (pipeState.step >= steps.length) return false;
    const i = pipeState.step;
    steps.forEach((s) => s.classList.remove("is-current"));
    const curStep = steps[i];
    curStep.classList.add("is-current");
    anim(curStep, [{ opacity: 0.16, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }], {
      duration: 460,
      delay: initial ? 160 : 0,
    });
    if (i > 0 && arrows[i - 1]) {
      anim(arrows[i - 1], [{ opacity: 0.14 }, { opacity: 1 }], { duration: 360 });
    }
    pipeState.step += 1;
    return true;
  }

  function updateChrome() {
    const total = slides.length;
    counterEl.textContent = \`\${String(current + 1).padStart(2, "0")} / \${String(total).padStart(2, "0")}\`;
    progressEl.style.width = \`\${((current + 1) / total) * 100}%\`;
    const slide = slides[current];
    const title = slide.getAttribute("data-title") || slide.getAttribute("data-slide-id") || \`Slide \${current + 1}\`;
    notesHeadEl.textContent = \`NOTES · \${String(current + 1).padStart(2, "0")} · \${title}\`;
    notesTextEl.textContent = slide.getAttribute("data-notes") || "No speaker notes for this slide.";
    if (!captureMode) {
      history.replaceState(null, "", \`#\${current + 1}\`);
    }
  }

  function go(nextIdx, { instant = false } = {}) {
    if (nextIdx < 0 || nextIdx >= slides.length) return;
    if (nextIdx === current && slides[current].classList.contains("active") && !instant) return;
    if (navLocked && !instant) return;

    const dir = nextIdx >= current ? 1 : -1;
    const prevSlide = slides[current];
    const nextSlide = slides[nextIdx];
    current = nextIdx;

    syncThemeBg(nextSlide);
    updateChrome();

    if (instant || reducedMotion() || prevSlide === nextSlide) {
      slides.forEach((s) => s.classList.remove("active", "leaving", "preparing"));
      nextSlide.classList.add("active");
      if (reducedMotion()) {
        revealInstant(nextSlide);
      } else {
        nextSlide.classList.add("preparing");
        requestAnimationFrame(() => playRecipe(nextSlide));
      }
      return;
    }

    navLocked = true;
    prevSlide.classList.remove("active");
    prevSlide.classList.add("leaving");
    nextSlide.classList.add("active", "preparing");

    const morphed = runMorph(prevSlide, nextSlide);

    // Keep both slide backgrounds locked full-bleed at inset:0 (no ±96px edge gap on dark<->light switches).
    // prevSlide holds opacity:1 underneath while nextSlide crossfades smoothly on top.
    const inAnim = nextSlide.animate(
      [
        { opacity: 0 },
        { opacity: 1 },
      ],
      { duration: DUR_PAGE, easing: EASE_PAGE, fill: "both" }
    );

    // Subtle directional exit on outgoing slide's inner children only (background stays full-bleed)
    Array.from(prevSlide.children).forEach((child) => {
      child.animate(
        [
          { transform: "translateX(0px)", opacity: 1 },
          { transform: \`translateX(\${-dir * 28}px)\`, opacity: 0.25 },
        ],
        { duration: Math.round(DUR_PAGE * 0.72), easing: EASE_LIFT, fill: "both" }
      );
    });

    // Mid-transition trigger for cohesive choreography
    setTimeout(() => {
      if (slides[current] === nextSlide) {
        playRecipe(nextSlide, morphed);
      }
    }, Math.min(MID_TRIGGER, 240));

    let finished = false;
    const finishTransition = () => {
      if (finished) return;
      finished = true;
      prevSlide.classList.remove("leaving");
      cancelSlideAnims(prevSlide);
      navLocked = false;
    };
    inAnim.onfinish = finishTransition;
    inAnim.oncancel = finishTransition;
    setTimeout(finishTransition, DUR_PAGE + 20);
  }

  function next() {
    const activeSlide = slides[current];
    if (!reducedMotion() && pipeState.idx === current && pipeState.step < pipeState.total) {
      if (advancePipeline(activeSlide)) return;
    }
    go(current + 1);
  }

  function prev() {
    go(current - 1);
  }

  function toggleOverview() {
    if (overviewEl.classList.contains("open")) {
      overviewEl.classList.remove("open");
      return;
    }
    overviewEl.innerHTML = "";
    slides.forEach((s, idx) => {
      const card = document.createElement("div");
      card.className = "ov-card" + (idx === current ? " current" : "");
      const thumb = document.createElement("div");
      thumb.className = "ov-thumb";
      const inner = document.createElement("div");
      inner.className = "ov-thumb-inner";
      const clone = s.cloneNode(true);
      clone.classList.add("active");
      clone.classList.remove("preparing", "leaving");
      inner.appendChild(clone);
      thumb.appendChild(inner);
      const label = document.createElement("div");
      label.className = "ov-label";
      label.innerHTML = \`<span>\${String(idx + 1).padStart(2, "0")} · \${s.getAttribute("data-title") || s.getAttribute("data-layout") || ""}</span><span>\${s.getAttribute("data-recipe") || ""}</span>\`;
      card.appendChild(thumb);
      card.appendChild(label);
      card.addEventListener("click", () => {
        overviewEl.classList.remove("open");
        go(idx, { instant: true });
      });
      overviewEl.appendChild(card);
      requestAnimationFrame(() => {
        const w = thumb.clientWidth || 320;
        inner.style.transform = \`scale(\${w / STAGE_W})\`;
      });
    });
    overviewEl.classList.add("open");
  }

  function wakeChrome() {
    chrome.classList.remove("idle");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => chrome.classList.add("idle"), 1800);
  }

  // Keyboard bindings
  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (overviewEl.classList.contains("open") && e.key !== "Escape" && e.key.toLowerCase() !== "g") return;
    wakeChrome();
    switch (e.key) {
      case "ArrowRight":
      case " ":
      case "PageDown":
        e.preventDefault();
        next();
        break;
      case "ArrowLeft":
      case "PageUp":
        e.preventDefault();
        prev();
        break;
      case "Home":
        e.preventDefault();
        go(0);
        break;
      case "End":
        e.preventDefault();
        go(slides.length - 1);
        break;
      case "g":
      case "G":
      case "Escape":
        e.preventDefault();
        toggleOverview();
        break;
      case "n":
      case "N":
        e.preventDefault();
        notesEl.classList.toggle("open");
        break;
      case "b":
      case "B":
        e.preventDefault();
        document.body.classList.toggle("low-power");
        if (document.body.classList.contains("low-power")) revealInstant(slides[current]);
        break;
      case "r":
      case "R":
        e.preventDefault();
        playRecipe(slides[current]);
        break;
      case "t":
      case "T":
        e.preventDefault();
        themeOverride = themeOverride === null ? "dark" : themeOverride === "dark" ? "light" : null;
        if (themeOverride === null) {
          // Restore per-slide authored themes from data-authored-theme
          slides.forEach((s) => s.setAttribute("data-theme", s.getAttribute("data-authored-theme") || "light"));
        }
        syncThemeBg(slides[current]);
        break;
    }
  });

  // Wheel debounce
  let wheelLock = 0;
  window.addEventListener("wheel", (e) => {
    if (overviewEl.classList.contains("open")) return;
    const now = Date.now();
    if (now - wheelLock < 520) return;
    if (Math.abs(e.deltaY) > 28 || Math.abs(e.deltaX) > 28) {
      wheelLock = now;
      (e.deltaY > 0 || e.deltaX > 0) ? next() : prev();
    }
  }, { passive: true });

  // Touch swipe
  let touchX = null;
  window.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  window.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 48) dx < 0 ? next() : prev();
  }, { passive: true });

  window.addEventListener("mousemove", wakeChrome, { passive: true });
  window.addEventListener("resize", fitStage);

  document.getElementById("btn-prev").addEventListener("click", prev);
  document.getElementById("btn-next").addEventListener("click", next);
  document.getElementById("btn-grid").addEventListener("click", toggleOverview);
  document.getElementById("btn-notes").addEventListener("click", () => notesEl.classList.toggle("open"));

  // Preserve authored theme per slide
  slides.forEach((s) => s.setAttribute("data-authored-theme", s.getAttribute("data-theme") || "light"));

  // Initial slide from ?slide=N or #N
  const paramSlide = Number(params.get("slide"));
  const hashSlide = Number(location.hash.replace(/^#/, ""));
  const startSlide = (paramSlide >= 1 && paramSlide <= slides.length)
    ? paramSlide - 1
    : (hashSlide >= 1 && hashSlide <= slides.length ? hashSlide - 1 : 0);

  fitStage();
  go(startSlide, { instant: true });
  wakeChrome();
})();
`;
}

function buildHairlineRuntimeJs() {
  return `
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const rad = (d) => (d * Math.PI) / 180;
  const r2 = (n) => Math.round(n * 100) / 100;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const poly = (pts) => "M" + pts.map((p) => r2(p[0]) + " " + r2(p[1])).join("L") + "Z";
  const seg = (a, b) => "M" + r2(a[0]) + " " + r2(a[1]) + "L" + r2(b[0]) + " " + r2(b[1]);
  const openPath = (pts) => (pts.length < 2 ? "" : "M" + pts.map((p) => r2(p[0]) + " " + r2(p[1])).join("L"));

  function mk(tag, attrs = {}, parent = null) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) el.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(el);
    return el;
  }

  function Cam(azDeg = 45, k = 0.5, scale = 1) {
    return { az: rad(azDeg), k, S: scale, ox: 0, oy: 0 };
  }

  function proj(C) {
    const c = Math.cos(C.az), s = Math.sin(C.az), zf = Math.sqrt(1 - C.k * C.k);
    return (x, y, z) => {
      const X = x * c - y * s, Y = x * s + y * c;
      return [C.ox + C.S * X, C.oy + C.S * (Y * C.k - z * zf)];
    };
  }

  function unproj(C, sx, sy, z = 0) {
    const c = Math.cos(C.az), s = Math.sin(C.az), zf = Math.sqrt(1 - C.k * C.k);
    const X = (sx - C.ox) / C.S;
    const Y = ((sy - C.oy) / C.S + z * zf) / C.k;
    return [X * c + Y * s, -X * s + Y * c];
  }

  function fit(C, pts3d, cx, cy) {
    C.ox = 0; C.oy = 0;
    const P = proj(C);
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (const p of pts3d) {
      const q = P(p[0], p[1], p[2]);
      if (q[0] < minX) minX = q[0];
      if (q[0] > maxX) maxX = q[0];
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    C.ox = cx - (minX + maxX) / 2;
    C.oy = cy - (minY + maxY) / 2;
    return C;
  }

  function facing(C) {
    const s = Math.sin(C.az), c = Math.cos(C.az);
    return (q) => q.nu * s + q.nv * c >= -1e-6;
  }

  function rrect(u0, v0, u1, v1, r = 5, n = 8) {
    r = Math.max(0, Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2));
    const out = [];
    const corners = [[u1 - r, v1 - r, 0], [u0 + r, v1 - r, 90], [u0 + r, v0 + r, 180], [u1 - r, v0 + r, 270]];
    for (const [cu, cv, a0] of corners) {
      for (let k = 0; k <= n; k++) {
        const a = rad(a0 + (90 * k) / n), ca = Math.cos(a), sa = Math.sin(a);
        out.push({ u: cu + r * ca, v: cv + r * sa, nu: ca, nv: sa });
      }
    }
    return out;
  }

  function rings(u0, v0, u1, v1, r = 5, inset = 1.4, n = 8) {
    const b = Math.min(inset, Math.max(0, r * 0.45), (u1 - u0) * 0.12, (v1 - v0) * 0.12);
    const outer = rrect(u0, v0, u1, v1, r, n);
    const inner = b > 0.15 ? rrect(u0 + b, v0 + b, u1 - b, v1 - b, Math.max(0.5, r - b), n) : outer;
    return { outer, inner };
  }

  function fillet(pts, radii, steps = 5) {
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
      const r = Array.isArray(radii) ? radii[i] : radii;
      const v1x = p0[0] - p1[0], v1y = p0[1] - p1[1], l1 = Math.hypot(v1x, v1y) || 1;
      const v2x = p2[0] - p1[0], v2y = p2[1] - p1[1], l2 = Math.hypot(v2x, v2y) || 1;
      const d = Math.min(r, l1 * 0.45, l2 * 0.45);
      const ax = p1[0] + (v1x / l1) * d, ay = p1[1] + (v1y / l1) * d;
      const bx = p1[0] + (v2x / l2) * d, by = p1[1] + (v2y / l2) * d;
      for (let k = 0; k <= steps; k++) {
        const t = k / steps, mt = 1 - t;
        out.push([mt * mt * ax + 2 * mt * t * p1[0] + t * t * bx, mt * mt * ay + 2 * mt * t * p1[1] + t * t * by]);
      }
    }
    return out;
  }

  function hull(input) {
    const pts = input.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length > 1 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    lo.pop(); up.pop();
    return lo.concat(up);
  }

  const ringAt = (P, ring, z) => ring.map((q) => P(q.u, q.v, z));

  function run(ring, keep) {
    const n = ring.length;
    let start = -1;
    for (let i = 0; i < n; i++) {
      if (keep(ring[i]) && !keep(ring[(i + n - 1) % n])) { start = i; break; }
    }
    if (start < 0) return keep(ring[0]) ? ring.slice() : [];
    const out = [];
    for (let k = 0; k < n && keep(ring[(start + k) % n]); k++) out.push(ring[(start + k) % n]);
    return out;
  }

  function prism(P, frontFn, outer, inner, z0, z1) {
    const topPts = ringAt(P, outer, z1), botPts = ringAt(P, outer, z0);
    const sil = poly(hull(topPts.concat(botPts)));
    const frontPts = run(inner || outer, frontFn);
    const crease = frontPts.length >= 2 ? openPath(ringAt(P, frontPts, z1)) : "";
    return { sil, crease, topPoly: poly(topPts) };
  }

  // Two clocks (Rule 08): spring (k=100, c=18) + cubic-bezier(0.32, 0.72, 0, 1) tween (700ms)
  function spring(x = 0) { return { x, v: 0, t: x }; }
  function stepS(s, dt, k = 100, c = 18) {
    const a = (s.t - s.x) * k - s.v * c;
    s.v += a * dt;
    s.x += s.v * dt;
    if (Math.abs(s.t - s.x) < 0.004 && Math.abs(s.v) < 0.004) { s.x = s.t; s.v = 0; return true; }
    return false;
  }

  function easeCurve(t) {
    // Fast accurate approximation of cubic-bezier(0.32, 0.72, 0, 1)
    return t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3.2);
  }
  function tween(x = 0) { return { a: x, b: x, t0: 0, dur: 700, delay: 0 }; }
  function tset(tw, target, now, delay = 0, dur = 700) {
    const cur = tval(tw, now);
    if (Math.abs(tw.b - target) < 1e-4 && tw.t0 > 0) return;
    tw.a = cur; tw.b = target; tw.t0 = now + delay; tw.dur = dur; tw.delay = delay;
  }
  function tval(tw, now) {
    if (!tw.t0 || now <= tw.t0) return tw.a;
    const p = clamp((now - tw.t0) / tw.dur, 0, 1);
    return tw.a + (tw.b - tw.a) * easeCurve(p);
  }
  function tdone(tw, now) { return !tw.t0 || now >= tw.t0 + tw.dur; }

  const HL = {
    rad, r2, clamp, poly, seg, openPath, mk,
    Cam, proj, unproj, fit, facing, rrect, rings, fillet, hull, ringAt, run, prism,
    spring, stepS, tween, tset, tval, tdone,
  };

  const registry = [];
  const isStatic = () =>
    document.body.classList.contains("capture-mode") ||
    document.body.classList.contains("low-power") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.VintHairline = {
    HL,
    mount(selector, { width = 440, height = 340, label = "Interactive hairline figure" } = {}, factory) {
      const host = typeof selector === "string" ? document.querySelector(selector) : selector;
      if (!host) return null;
      host.innerHTML = "";
      const svg = mk("svg", {
        class: "vs-motif-svg",
        viewBox: "0 0 " + width + " " + height,
        fill: "none",
        role: "img",
        "aria-label": label,
      }, host);
      const slideEl = host.closest(".slide");
      const ctrl = factory({ svg, host, HL, width, height, isStatic }) || {};
      const entry = {
        slideEl,
        enter: () => { if (isStatic()) { ctrl.rest && ctrl.rest(); } else { ctrl.enter && ctrl.enter(); } },
        rest: () => { ctrl.rest && ctrl.rest(); },
      };
      registry.push(entry);
      entry.rest();
      return entry;
    },
    enterSlide(slideEl) {
      registry.forEach((e) => { if (e.slideEl === slideEl) e.enter(); });
    },
    restSlide(slideEl) {
      registry.forEach((e) => { if (e.slideEl === slideEl) e.rest(); });
    },
  };
})();
`;
}

function main() {
  const { deckDir, outFile } = parseArgs(process.argv.slice(2));
  const tokens = JSON.parse(fs.readFileSync(TOKENS_PATH, "utf8"));
  const deckJsonPath = path.join(deckDir, "deck.json");
  if (!fs.existsSync(deckJsonPath)) {
    throw new Error(`deck.json not found in ${deckDir}`);
  }
  const deckMeta = JSON.parse(fs.readFileSync(deckJsonPath, "utf8"));
  const density = deckMeta.density === "reading" ? "reading" : "speaker";
  const { slides, scopedStyles, figureScripts } = loadSlides(deckDir, deckMeta);

  const html = `<!doctype html>
<html lang="${escapeHtml(deckMeta.lang || "zh-CN")}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(deckMeta.title || "Vint Slides")}</title>
  <style>
${buildStylesheet(tokens, density, deckMeta.globalCss || "", scopedStyles)}
  </style>
</head>
<body data-density="${density}">
  <div class="deck-viewport">
    <main id="deck-stage" class="deck-stage">
${slides.join("\n")}
    </main>
  </div>

  <div id="deck-progress" class="deck-progress" style="width: 0%"></div>

  <nav id="deck-chrome" class="deck-chrome" aria-label="Slide controls">
    <button id="btn-prev" title="Previous (←)">←</button>
    <span id="deck-counter" class="deck-counter">01 / ${String(slides.length).padStart(2, "0")}</span>
    <button id="btn-next" title="Next (→)">→</button>
    <button id="btn-grid" title="Overview (G)">Grid</button>
    <button id="btn-notes" title="Speaker notes (N)">Notes</button>
  </nav>

  <aside id="deck-notes" class="deck-notes" aria-live="polite">
    <div id="deck-notes-head" class="deck-notes-head">NOTES</div>
    <div id="deck-notes-text"></div>
  </aside>

  <div id="overview" aria-label="Slide overview"></div>

  <script>
${buildHairlineRuntimeJs()}
${figureScripts.join("\n\n")}
${buildRuntimeJs(tokens)}
  </script>
</body>
</html>
`;

  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html, "utf8");
  console.log(`Built ${slides.length} slides (${density} density) -> ${outFile}`);
}

main();
