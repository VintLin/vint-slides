#!/usr/bin/env node
/**
 * vint-slides automated verifier (zero npm deps; uses local headless Chrome).
 *
 * Checks:
 *  - Static: 2-weight cap, external blocking scripts, theme rhythm, recipe diversity.
 *  - Geometry (1920x1080 capture-mode): stage overflow, nav-safe clearance (y <= 1008px),
 *    card overflow, computed font-weight >= 600, DM Mono != 400, fill/border mutual exclusion.
 *
 * Usage:
 *   node scripts/verify-slides.mjs <dist/index.html> [--strict] [--render <out-dir>] [--slides 1,3]
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkHairlineSvgMarkup } from "./hairline-craft-rules.mjs";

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

function parseArgs(argv) {
  let htmlPath = null;
  let strict = false;
  let renderDir = null;
  let slideFilter = null;

  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--strict") strict = true;
    else if (argv[i] === "--render" && argv[i + 1]) renderDir = path.resolve(argv[++i]);
    else if (argv[i] === "--slides" && argv[i + 1]) {
      slideFilter = new Set(argv[++i].split(",").map((n) => Number(n.trim())).filter(Boolean));
    } else if (!argv[i].startsWith("--")) {
      htmlPath = path.resolve(argv[i]);
    }
  }
  if (!htmlPath || !fs.existsSync(htmlPath)) {
    console.error("Usage: node scripts/verify-slides.mjs <dist/index.html> [--strict] [--render <out-dir>] [--slides 1,3]");
    process.exit(1);
  }
  return { htmlPath, strict, renderDir, slideFilter };
}

function runStaticChecks(src) {
  const issues = [];
  if (/<script\b[^>]*\bsrc\s*=/i.test(src)) {
    issues.push({ slide: 0, level: "error", msg: "External <script src> forbidden (breaks offline file:// playback)" });
  }
  if (/\bvs-card-subtle\b/.test(src)) {
    issues.push({ slide: 0, level: "error", msg: "Gray-filled .vs-card-subtle is forbidden (use pure --surface .vs-card or borderless .vs-tint-*)" });
  }
  if (/\bvs-ui-topbar\b/.test(src)) {
    issues.push({ slide: 0, level: "error", msg: "Fake macOS window header .vs-ui-topbar is forbidden (place motifs on transparent or pure --surface .vs-card)" });
  }
  for (const craftIssue of checkHairlineSvgMarkup(src, { checkScriptAttrSyntax: true })) {
    issues.push({ slide: 0, level: craftIssue.level, msg: craftIssue.msg });
  }
  const slideTags = [...src.matchAll(/<section\b[^>]*\bclass="[^"]*\bslide\b[^"]*"[^>]*>/gi)].map((m) => m[0]);
  if (slideTags.length === 0) {
    issues.push({ slide: 0, level: "error", msg: "No <section class=\"slide\"> elements found" });
    return { issues, slideCount: 0 };
  }

  const themes = [];
  const recipes = new Set();
  slideTags.forEach((tag, idx) => {
    const n = idx + 1;
    const theme = (tag.match(/data-theme="([^"]+)"/) || [])[1] || "light";
    const recipe = (tag.match(/data-recipe="([^"]+)"/) || [])[1] || "";
    const layout = (tag.match(/data-layout="([^"]+)"/) || [])[1] || "";
    themes.push(theme);
    if (recipe) recipes.add(recipe);
    if (!layout) issues.push({ slide: n, level: "warn", msg: "Missing data-layout attribute" });
    if (!recipe) issues.push({ slide: n, level: "warn", msg: "Missing data-recipe attribute" });
  });

  if (slideTags.length >= 6) {
    let run = 1;
    for (let i = 1; i < themes.length; i++) {
      run = themes[i] === themes[i - 1] ? run + 1 : 1;
      if (run > 3) {
        issues.push({ slide: i + 1, level: "warn", msg: `Theme rhythm: >3 consecutive "${themes[i]}" slides` });
        break;
      }
    }
  }
  if (slideTags.length >= 4 && recipes.size < 2) {
    issues.push({ slide: 0, level: "warn", msg: `Low motion diversity: only ${recipes.size} unique data-recipe across ${slideTags.length} slides` });
  }
  return { issues, slideCount: slideTags.length };
}

function runDomAudit(chrome, htmlPath, slideFilter) {
  const src = fs.readFileSync(htmlPath, "utf8");
  const filterArr = slideFilter ? Array.from(slideFilter) : [];

  const auditScript = `
<script>
(() => {
  const filter = new Set(${JSON.stringify(filterArr)});
  const stage = document.getElementById("deck-stage");
  const slides = Array.from(stage.querySelectorAll(":scope > .slide"));
  const report = [];

  for (let idx = 0; idx < slides.length; idx++) {
    const n = idx + 1;
    if (filter.size && !filter.has(n)) continue;
    const s = slides[idx];
    // Show slide at native 1920x1080 for measurement
    slides.forEach((other) => {
      other.classList.remove("active", "preparing", "leaving");
      other.style.visibility = "hidden";
      other.style.opacity = "0";
    });
    s.classList.add("active");
    s.style.visibility = "visible";
    s.style.opacity = "1";
    s.querySelectorAll("[data-anim]").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });

    const issues = [];
    if (s.scrollWidth > 1922) {
      issues.push({ level: "error", msg: \`STAGE-OVERFLOW-X: scrollWidth=\${s.scrollWidth}px (>1920px)\` });
    }
    if (s.scrollHeight > 1082) {
      issues.push({ level: "error", msg: \`STAGE-OVERFLOW-Y: scrollHeight=\${s.scrollHeight}px (>1080px)\` });
    }

    const sRect = s.getBoundingClientRect();
    let maxBottom = 0;
    let minTop = 1080;

    // Inspect all visible text/card descendants
    const els = Array.from(s.querySelectorAll("*"));
    for (const el of els) {
      if (el.closest("svg")) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;

      const relBottom = r.bottom - sRect.top;
      const relTop = r.top - sRect.top;
      if (relBottom > maxBottom) maxBottom = relBottom;
      if (relTop < minTop) minTop = relTop;

      // 2-weight cap check
      const fw = Number(cs.fontWeight);
      if (Number.isFinite(fw) && fw >= 600 && el.textContent.trim().length > 0) {
        const directText = Array.from(el.childNodes).some((c) => c.nodeType === 3 && c.textContent.trim().length > 0);
        if (directText) {
          issues.push({ level: "error", msg: \`FONT-WEIGHT-CAP: computed font-weight=\${fw} on "\${el.textContent.trim().slice(0, 28)}"\` });
        }
      }
      if (/DM Mono/i.test(cs.fontFamily) && Number.isFinite(fw) && fw !== 400) {
        issues.push({ level: "error", msg: \`DM-MONO-WEIGHT: computed font-weight=\${fw} (must be 400)\` });
      }

      // Card overflow & fill/stroke mutual exclusion
      if (el.classList.contains("vs-card") || el.classList.contains("vs-pipe-step")) {
        if (el.scrollHeight > el.clientHeight + 3) {
          issues.push({ level: "error", msg: \`CARD-OVERFLOW-Y: +\${el.scrollHeight - el.clientHeight}px inside "\${el.textContent.trim().slice(0, 24)}"\` });
        }
        const isTint = Array.from(el.classList).some((c) => c.startsWith("vs-tint-"));
        if (isTint && parseFloat(cs.borderTopWidth) > 0) {
          issues.push({ level: "error", msg: "FILL-STROKE-CONFLICT: tinted card must not have a border" });
        }
      }
    }

    if (maxBottom > 1012) {
      issues.push({ level: "warn", msg: \`NAV-SAFE-BREACH: lowest element reaches y=\${Math.round(maxBottom)}px (safe limit 1008px)\` });
    }

    // Inline SVG internal geometry audit (text overlap, box overflow, canvas clip, 2-weight cap)
    for (const svg of Array.from(s.querySelectorAll("svg"))) {
      const svgRect = svg.getBoundingClientRect();
      if (svgRect.width === 0 || svgRect.height === 0) continue;
      const rel = (el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - svgRect.left, y: r.top - svgRect.top, width: r.width, height: r.height };
      };
      const svgTexts = Array.from(svg.querySelectorAll("text"))
        .filter((el) => el.dataset.ignoreAudit !== "true")
        .map((el) => ({ el, text: (el.textContent || "").trim().replace(/\\s+/g, " "), b: rel(el), cs: getComputedStyle(el) }))
        .filter((t) => t.text.length > 0 && t.b.width > 0 && t.b.height > 0);
      if (svgTexts.length === 0) continue;

      const svgRects = Array.from(svg.querySelectorAll("rect"))
        .filter((el) => el.dataset.ignoreAudit !== "true")
        .map((el) => ({ el, b: rel(el) }))
        .filter((r) => r.b.width > 24 && r.b.height > 14 && !(r.b.width >= svgRect.width * 0.92 && r.b.height >= svgRect.height * 0.92));

      for (let i = 0; i < svgTexts.length; i++) {
        const a = svgTexts[i];
        const fw = Number(a.cs.fontWeight);
        if (Number.isFinite(fw) && fw >= 600) {
          issues.push({ level: "error", msg: \`SVG-FONT-WEIGHT-CAP: font-weight=\${fw} on "\${a.text.slice(0, 24)}"\` });
        }
        for (let j = i + 1; j < svgTexts.length; j++) {
          const b = svgTexts[j];
          const ox = Math.min(a.b.x + a.b.width, b.b.x + b.b.width) - Math.max(a.b.x, b.b.x);
          const oy = Math.min(a.b.y + a.b.height, b.b.y + b.b.height) - Math.max(a.b.y, b.b.y);
          if (ox > 0.5 && oy > 0.5) {
            issues.push({ level: "error", msg: \`SVG-TEXT-OVERLAP (\${ox.toFixed(1)}×\${oy.toFixed(1)}px): "\${a.text}" vs "\${b.text}"\` });
          }
        }
        const tcx = a.b.x + a.b.width / 2;
        const tcy = a.b.y + a.b.height / 2;
        const enclosing = svgRects
          .filter((r) => tcx >= r.b.x - 4 && tcx <= r.b.x + r.b.width + 4 && tcy >= r.b.y - 2 && tcy <= r.b.y + r.b.height + 2)
          .sort((u, v) => (u.b.width * u.b.height) - (v.b.width * v.b.height));
        if (enclosing.length > 0) {
          const r = enclosing[0];
          const padL = a.b.x - r.b.x;
          const padR = (r.b.x + r.b.width) - (a.b.x + a.b.width);
          const padT = a.b.y - r.b.y;
          const padB = (r.b.y + r.b.height) - (a.b.y + a.b.height);
          if (padL < -1 || padR < -1 || padT < -1 || padB < -1) {
            issues.push({ level: "error", msg: \`SVG-OVERFLOW-BOX: "\${a.text}" (padL=\${padL.toFixed(1)}, padR=\${padR.toFixed(1)})\` });
          } else if (padL < 6 || padR < 6) {
            issues.push({ level: "warn", msg: \`SVG-TIGHT-PAD-X: "\${a.text}" (padL=\${padL.toFixed(1)}, padR=\${padR.toFixed(1)})\` });
          }
        }
        if (a.b.x < -1 || a.b.x + a.b.width > svgRect.width + 1 || a.b.y < -1 || a.b.y + a.b.height > svgRect.height + 1) {
          issues.push({ level: "error", msg: \`SVG-CANVAS-CLIP: "\${a.text}" extends outside <svg> bounds\` });
        }
      }
    }

    const layout = s.getAttribute("data-layout") || "";
    const contentHeight = Math.max(0, maxBottom - minTop);
    if (!["L01", "L02", "L11", "cover", "divider", "thesis", "closing"].includes(layout) && contentHeight < 180) {
      issues.push({ level: "warn", msg: \`SPARSE-SLIDE: content height only \${Math.round(contentHeight)}px\` });
    }

    // Speaker-mode visual-aid copy budget & prose-sentence gate
    const density = document.body.getAttribute("data-density") || "speaker";
    if (density === "speaker") {
      const clone = s.cloneNode(true);
      clone.querySelectorAll(".vs-header, .vs-meta-bar, .vs-index-rail, .vs-kbd-row, script, style").forEach((el) => el.remove());
      const rawText = (clone.textContent || "").replace(/\\s+/g, " ").trim();
      const cjkCount = (rawText.match(/[\\u4e00-\\u9fff]/g) || []).length;
      const enWords = (rawText.replace(/[\\u4e00-\\u9fff]/g, " ").match(/[A-Za-z0-9]+/g) || []).length;
      const bodyUnits = cjkCount + enWords;
      if (bodyUnits > 120) {
        issues.push({ level: "warn", msg: \`SPEAKER-COPY-OVERLOAD: \${bodyUnits} body chars/words (target <=60, hard limit 120 in speaker mode; move details to notes or split slide)\` });
      }
      const proseNodes = Array.from(s.querySelectorAll("p"));
      for (const p of proseNodes) {
        if (p.closest(".vs-header") || p.classList.contains("vs-subtitle")) continue;
        const txt = (p.textContent || "").trim();
        const pCjk = (txt.match(/[\\u4e00-\\u9fff]/g) || []).length;
        if (pCjk > 22 && txt.includes("。")) {
          issues.push({ level: "warn", msg: \`SPEAKER-PROSE-SENTENCE: \${pCjk} CN chars with period ("\${txt.slice(0, 24)}...") — compress to phrase tag & move prose to notes\` });
        }
      }
    }

    report.push({ slide: n, layout, recipe: s.getAttribute("data-recipe") || "", maxBottom: Math.round(maxBottom), issues });
  }

  const pre = document.createElement("pre");
  pre.id = "__vint_audit_out";
  pre.textContent = JSON.stringify(report);
  document.body.appendChild(pre);
})();
</script>`;

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vint-slides-audit-"));
  const tmpHtml = path.join(tmpDir, "audit.html");
  fs.writeFileSync(tmpHtml, src.replace("</body>", `${auditScript}\n</body>`), "utf8");

  const dom = execFileSync(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--window-size=1920,1080",
      "--dump-dom",
      `file://${tmpHtml}?capture=1`,
    ],
    { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 25 * 1024 * 1024 }
  );
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const match = dom.match(/<pre id="__vint_audit_out">([\s\S]*?)<\/pre>/);
  if (!match) {
    return [{ slide: 0, issues: [{ level: "error", msg: "Failed to capture Chrome DOM audit output" }] }];
  }
  const decoded = match[1]
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
  return JSON.parse(decoded);
}

function renderSlides(chrome, htmlPath, slideCount, renderDir, slideFilter) {
  fs.mkdirSync(renderDir, { recursive: true });
  for (let n = 1; n <= slideCount; n++) {
    if (slideFilter && !slideFilter.has(n)) continue;
    const outPng = path.join(renderDir, `s${String(n).padStart(2, "0")}.png`);
    execFileSync(
      chrome,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-first-run",
        "--hide-scrollbars",
        "--window-size=1920,1080",
        `--screenshot=${outPng}`,
        `file://${htmlPath}?slide=${n}&capture=1`,
      ],
      { stdio: "ignore", timeout: 20000 }
    );
  }
  console.log(`Rendered PNG previews to ${renderDir}`);
}

function main() {
  const { htmlPath, strict, renderDir, slideFilter } = parseArgs(process.argv.slice(2));
  const src = fs.readFileSync(htmlPath, "utf8");
  const { issues: staticIssues, slideCount } = runStaticChecks(src);

  const chrome = findChrome();
  let domReport = [];
  if (chrome) {
    domReport = runDomAudit(chrome, htmlPath, slideFilter);
    if (renderDir && slideCount > 0) {
      renderSlides(chrome, htmlPath, slideCount, renderDir, slideFilter);
    }
  } else {
    staticIssues.push({ slide: 0, level: "warn", msg: "Chrome/Chromium not found; skipped headless DOM geometry checks" });
  }

  let errorCount = 0;
  let warnCount = 0;

  for (const i of staticIssues) {
    if (i.level === "error") errorCount++;
    else warnCount++;
    console.log(`[${i.level.toUpperCase()}] slide ${i.slide}: ${i.msg}`);
  }

  for (const row of domReport) {
    if (row.issues.length === 0) {
      console.log(`[PASS] slide ${String(row.slide).padStart(2, "0")} (${row.layout} / ${row.recipe}) · maxY=${row.maxBottom}px`);
    } else {
      for (const i of row.issues) {
        if (i.level === "error") errorCount++;
        else warnCount++;
        console.log(`[${i.level.toUpperCase()}] slide ${String(row.slide).padStart(2, "0")} (${row.layout}): ${i.msg}`);
      }
    }
  }

  console.log(`\nSummary: ${slideCount} slides checked · ${errorCount} error(s) · ${warnCount} warning(s)`);
  if (errorCount > 0 || (strict && warnCount > 0)) {
    process.exit(1);
  }
}

main();
