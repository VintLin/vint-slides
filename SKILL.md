---
name: vint-slides
description: Design and build single-file, offline-ready HTML presentation decks with restrained hairline aesthetics and content-semantic WAAPI animations aligned with vint-ui-design and vint-draw. Use when creating a talk deck, product review, technical walkthrough, or animated web presentation with zero external runtime dependencies.
---

Build restrained, **light-first** HTML slide decks grounded in **hairline editorial minimalism**, a **fixed `1920×1080` stage**, and **content-semantic WAAPI motion** that works 100% offline via `file://`.

## Core visual & motion invariants

1. **`light-first` theme rhythm**: Default slides to Light (`#FFFFFF`, `#09090B` ink) and punctuate Cover, Chapter, Quote, or Closing slides with Dark (`#050505`, `#F4F4F5` ink). Never exceed 3 consecutive same-theme slides in decks ≥ 6 slides.
2. **`2-weight cap` typography**: Use `Inter Variable` (with CJK fallback) and `DM Mono` strictly at weights `400` and `500` (`DM Mono` always `400`). Build hierarchy via projection scale, ink contrast, and negative space.
3. **`1920×1080` fixed stage & flat surfaces**: Never write mobile reflow breakpoints or `display: none` slide toggles. Keep cards flat (no nested cards), enforce fill/stroke mutual exclusion (borderless macaron tint OR neutral surface with `1px` hairline border), and keep all content above `y = 1008px`.
4. **Content-semantic motion**: Never repeat generic fade-up on every slide. Assign each slide one of the 11 semantic `data-recipe` animations (plus optional `data-morph-id` cross-slide FLIP anchors and `pipeline` step-through) with fail-open `motion-ready` and `prefers-reduced-motion` safety.
5. **Fragment authoring + deterministic assembly**: Author compact `deck.json` + `slides/s01.html..sNN.html` fragments, then compile into a single offline HTML file via `scripts/build-deck.mjs`.

## Workflow

Execute in order. Satisfy each step's exit check before proceeding.

### 1. Clarify scope, density, and narrative arc
If ≥ 2 of (occasion/audience, slide count, density mode `speaker` vs `reading`, existing assets/brand) are unspecified, ask up to **3 concise questions** and stop. Otherwise lock a slide-by-slide outline specifying `layout (L01–L12)`, `theme (light|dark)`, `recipe`, and 1-line thesis per slide.

*Done when*: density mode (`speaker` or `reading`), slide count, theme rhythm, and layout/recipe plan are locked.

### 2. Author deck manifest and slide fragments
Create `<deck-dir>/deck.json` (title, lang, density, speaker `notes`) and `<deck-dir>/slides/s01.html..sNN.html` using the 12 canonical skeletons in [`references/slide-layouts.md`](references/slide-layouts.md) and exact token variables from [`references/design-tokens.json`](references/design-tokens.json). Enforce `vint-draw` reduction & surface rules: ≤ 18 chars per card body, zero gray-filled cards, zero fake macOS window headers, no decorative English pills above Chinese headings, and exact top/bottom alignment across split columns. Assign visuals via the **3-Track split** in [`references/hairline-craft.md`](references/hairline-craft.md): **1–3 Track A live 3D Hairline figures** (`<script type="vint-figure">` using `window.VintHairline` with real physical features + `enter()` + hover), **Track B `vint-draw` labeled semantic diagrams** (`data-anim="draw"`), and **Track C clean typography/data/real media** (`.vs-media-slot` when screenshots are missing).

*Done when*: every slide fragment declares `data-layout`, `data-theme`, `data-recipe`, and `data-title`, with clean audience-facing copy and zero leaked speaker cues.

### 3. Wire semantic motion & cross-slide morphs
Tag animated targets with explicit `data-anim` hooks matching each slide's `data-recipe` per [`references/motion-recipes.md`](references/motion-recipes.md). Add matching `data-morph-id` on 1–3 shared anchors across adjacent slides where continuity helps. Keep interactive workflows on `data-recipe="pipeline"`.

*Done when*: every slide has semantic `data-anim` hooks, at least two distinct recipes appear across the deck, and no centered `transform: translate(-50%)` element is clobbered.

### 4. Assemble and run automated verification
Build the single-file deck and run headless Chrome geometry & rule verification:

```bash
node scripts/build-deck.mjs <deck-dir>
node scripts/verify-slides.mjs <deck-dir>/dist/index.html --strict --render <deck-dir>/verify
```

Inspect rendered PNGs in `<deck-dir>/verify` with vision against the **3-question visual self-audit** in [`references/hairline-craft.md`](references/hairline-craft.md) (3-second blind recognition, zero floating/clipping parts, zero redundant plates) and all 10 gates in [`references/qa-checklist.md`](references/qa-checklist.md). Fix any geometry or visual defect and re-run.

*Done when*: `verify-slides.mjs --strict` exits `0` and all 10 binary checks pass.

### 5. Deliver and optionally export PDF
Open or hand off `<deck-dir>/dist/index.html` with keyboard shortcut summary from [`references/presenter-and-export.md`](references/presenter-and-export.md). If the user wants a PDF handout, run `node scripts/export-pdf.mjs <deck-dir>/dist/index.html`.

*Done when*: single-file HTML (and optional vector PDF) is delivered cleanly.

## Reference pointers

- [`references/design-tokens.json`](references/design-tokens.json) — **Read in Step 2.** SSOT Light/Dark palette, 4-tone hairline ramp, macaron accents, `1920×1080` projection type scales, and motion tokens.
- [`references/slide-layouts.md`](references/slide-layouts.md) — **Read in Step 2.** 12 canonical hairline slide layouts (`L01`–`L12`), density caps, theme rhythm, and fragment template.
- [`references/hairline-craft.md`](references/hairline-craft.md) — **Read in Step 2 when drawing bespoke 3D/2D visuals.** 5 Hairline craft rules paired with `scripts/hairline-kernel.mjs` (inset creases, 16:9 proportions, zero 2D clipart).
- [`references/motion-recipes.md`](references/motion-recipes.md) — **Read in Step 3.** 11 content-semantic WAAPI motion recipes, `data-anim` hooks, `data-morph-id` FLIP protocol, and reduced-motion/low-power safety.
- [`references/qa-checklist.md`](references/qa-checklist.md) — **Read in Step 4.** 10 binary pass/fail release gates paired with `scripts/verify-slides.mjs`.
- [`references/presenter-and-export.md`](references/presenter-and-export.md) — **Read in Step 5.** Keyboard shortcuts, overview grid, speaker notes drawer, `?capture=1`, and vector PDF export.
