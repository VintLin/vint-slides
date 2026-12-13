---
name: vint-slides
description: Design and build single-file, offline-ready HTML presentation decks with restrained hairline aesthetics and content-semantic WAAPI animations aligned with vint-ui-design and vint-draw. Use when creating a talk deck, product review, technical walkthrough, or animated web presentation with zero external runtime dependencies.
---

Build restrained, **light-first** HTML slide decks grounded in **hairline editorial minimalism**, a **fixed `1920×1080` stage**, and **content-semantic WAAPI motion** that works 100% offline via `file://`.

> **Scope**: Best for technical talks, architecture reviews, methodology decks, and developer product demos. Not intended for heavy editorial photography launches or collaborative `.pptx` editing.

## Core invariants

1. **Visual-aid first & topology fidelity**: Slides are **visual aids for a spoken talk**, not printed documents—use minimal phrase tags and clear diagrams on screen, and put all spoken explanation in `notes`. Always lock a **layout-blind pure-content outline** before touching visuals. Preserve native topology and backbone diagrams, keep **one visual structure per slide** (split into 2 slides rather than stacking two structures), and never shoehorn content into fixed boxes.
2. **`light-first` theme rhythm**: Default slides to Light (`#FFFFFF`, `#09090B` ink) and punctuate Cover, Chapter, Quote, or Closing slides with Dark (`#050505`, `#F4F4F5` ink) where natural narrative breathing calls for it (avoid > 3 consecutive same-theme slides in decks ≥ 6 slides when pacing allows).
3. **`2-weight cap` typography**: Use `Inter Variable` (with CJK fallback) and `DM Mono` strictly at weights `400` and `500` (`DM Mono` always `400`). Build hierarchy via projection scale, ink contrast, and negative space.
4. **`1920×1080` fixed stage & open-canvas discipline**: Never write mobile reflow breakpoints or `display: none` slide toggles. Default to **open-canvas composition** (typography, hairline rules, and full-stage inline SVGs directly on the canvas); use flat cards only when explicit grouping helps, enforce fill/stroke mutual exclusion, and keep all content above `y = 1008px`.
5. **Content-semantic motion & deterministic assembly**: Assign each slide a semantic `data-recipe` (plus optional `data-morph-id` FLIP anchors and `pipeline` step-through) with fail-open `motion-ready` and `prefers-reduced-motion` safety. Author `deck.json` + `slides/s01.html..sNN.html` fragments and compile via `scripts/build-deck.mjs`.

## Workflow

Execute in order. Satisfy each step's exit check before proceeding.

### 1. Distill pure narrative & lock outline (Layout-Blind Hard Gate)
If ≥ 2 of (occasion & audience, target duration/slide count, existing raw material or visual assets) are unspecified and cannot be inferred, ask up to **3 concise questions** in one message (ask about the **occasion**, never jargon like `speaker` vs `reading`) and stop.

Read [`references/content-storytelling.md`](references/content-storytelling.md) **only**—do **not** load layout blueprints or demo slides yet. First inspect any diagrams, SVGs, or screenshots referenced in the source material, flag backbone diagrams as **must-preserve visuals**, and measure section weights so slide allocation matches the source's real emphasis (standalone mechanisms get dedicated slides; short transitional paragraphs merge into notes—never flat 1:1 heading slicing). Distill raw input into a **3-Line Story Brief** (with **Section Budget Check** for long docs), run the **Delete / Organize / Transfer** pass, and present a **layout-blind pure-content outline table** (`Slide #`, `Purpose`, `Action Title`, `Core Proof / Native Topology`, and `Speaker Notes & Transition`) with **zero layout codes or visual quotas**.

**Hard Gate**: **Do NOT create `deck.json` or write any `slides/sNN.html` until the user explicitly approves the pure-content outline.** *(Bypass only if the user explicitly asks to skip outline approval or already supplies a locked slide-by-slide outline.)*

*Done when*: the user has approved the pure-content outline with locked density mode (`speaker` or `reading`), preserved backbone diagrams, Action Titles, and speaker-notes/transition cues.

### 2. Compose bespoke slides from tokens & primitives
Now read [`references/design-tokens.json`](references/design-tokens.json), [`references/slide-layouts.md`](references/slide-layouts.md), [`references/mece-topologies.md`](references/mece-topologies.md), [`references/data-charts.md`](references/data-charts.md), and [`references/hairline-craft.md`](references/hairline-craft.md). When authoring an `S06` topology SVG and the sibling `vint-draw` skill is present (`../011_vint-draw/references/blueprints/`), inspect the matching canonical `01`–`16` SVG blueprint as geometric demonstration before drawing. Create `<deck-dir>/deck.json` (title, lang, density, speaker `notes` with 3–5 cue bullets + transition per slide) and `<deck-dir>/slides/s01.html..sNN.html`.

**Direct each slide by information type, then author bespoke**: route narrative beats/metrics/media to **5 Native Presentation Slides (`S01`–`S05`)** and route all processes, decision trees, architectures, comparisons, and matrices to **`S06` → 16 MECE Topologies (`references/mece-topologies.md`)**—allowing clean open-canvas typography without forced illustrations on tables/conclusions. Enforce **visual-aid copy ceilings** (`speaker` mode: ≤ 60 CN chars / ≤ 35 EN words of body copy per slide, **4–10 char phrase tags with zero prose sentences or `。`**, **one visual structure per slide**), **P + E on screen, Explain + Transition in notes**, and the Anti-Slop Blacklist (including zero kicker/title duplication) from [`references/content-storytelling.md`](references/content-storytelling.md). On `S06` topology slides, use `vint-draw` diagram grammar (solid accent entry pill, borderless macaron nodes, directed `marker-end` arrows, compact hairline micro-icons, zero box-in-box nesting) instead of prose-filled HTML cards. Assign visuals via the **3-Track split** in [`references/hairline-craft.md`](references/hairline-craft.md): **Track B `vint-draw` labeled semantic diagrams** (`data-anim="draw"`) for all backbone flowcharts/decision trees/mechanisms, **Track A live 3D Hairline figures** (`0–2` slides, strictly optional—skip if no natural physical metaphor exists), and **Track C clean open-canvas typography/data/real media** (`.vs-media-slot` when screenshots are missing).

*Done when*: every slide fragment declares `data-layout`, `data-theme`, `data-recipe`, and `data-title`, faithfully renders the approved outline's topology and backbone diagrams, and keeps explanatory prose/stage cues strictly inside `deck.json` `notes`.

### 3. Wire semantic motion & cross-slide morphs
Tag animated targets with explicit `data-anim` hooks matching each slide's `data-recipe` per [`references/motion-recipes.md`](references/motion-recipes.md). Add matching `data-morph-id` on 1–3 shared anchors across adjacent slides where continuity helps. Keep interactive workflows on `data-recipe="pipeline"`.

*Done when*: every slide has semantic `data-anim` hooks, at least two distinct recipes appear across the deck, and no centered `transform: translate(-50%)` element is clobbered.

### 4. Assemble and run automated verification
Build the single-file deck and run headless Chrome geometry & rule verification:

```bash
node scripts/build-deck.mjs <deck-dir>
node scripts/verify-slides.mjs <deck-dir>/dist/index.html --strict --render <deck-dir>/verify
```

Inspect rendered PNGs in `<deck-dir>/verify` with vision against the **3-question visual self-audit** in [`references/hairline-craft-gates.md`](references/hairline-craft-gates.md) (3-second blind recognition, zero floating/clipping parts, zero redundant plates) and all 10 gates in [`references/qa-checklist.md`](references/qa-checklist.md). Fix any geometry or visual defect and re-run.

*Done when*: `verify-slides.mjs --strict` exits `0` and all 10 binary checks pass.

### 5. Deliver and optionally export PDF
Open or hand off `<deck-dir>/dist/index.html` with keyboard shortcut summary from [`references/presenter-and-export.md`](references/presenter-and-export.md). If the user wants a PDF handout, run `node scripts/export-pdf.mjs <deck-dir>/dist/index.html`.

*Done when*: single-file HTML (and optional vector PDF) is delivered cleanly.

## Reference pointers

- [`references/content-storytelling.md`](references/content-storytelling.md) — **Read in Step 1.** Raw-source distillation, 3 narrative arcs (`Keynote` / `SCQA` / `Technical Walkthrough`), Action Title & PEE separation rules, Anti-Slop blacklist, and the Hard Outline Approval Gate template.
- [`references/design-tokens.json`](references/design-tokens.json) — **Read in Step 2.** SSOT Light/Dark palette, 4-tone hairline ramp, macaron accents, `1920×1080` projection type scales, and motion tokens.
- [`references/slide-layouts.md`](references/slide-layouts.md) — **Read in Step 2.** 5 native presentation slide archetypes (`S01`–`S05`), Topology Stage (`S06`), density caps, theme rhythm, and fragment template.
- [`references/mece-topologies.md`](references/mece-topologies.md) — **Read in Step 2.** Synced SSOT 16 MECE canonical information topologies (shared 1:1 with `vint-draw`) and recommended slide motion pairings.
- [`references/data-charts.md`](references/data-charts.md) — **Read in Step 2 for quantitative slides (`S04`).** Synced SSOT 12 MECE Hairline data charts (`D01`–`D12`, incl. bold ring progress, pie, waterfall, radar, heatmap) with craft invariants.
- [`references/hairline-craft.md`](references/hairline-craft.md) & [`references/hairline-craft-gates.md`](references/hairline-craft-gates.md) — **Read in Step 2 when drawing bespoke 3D/2D visuals.** 3-Track split and synced Hard Craft Gates paired with `scripts/hairline-kernel.mjs`.
- [`references/motion-recipes.md`](references/motion-recipes.md) — **Read in Step 3.** 11 content-semantic WAAPI motion recipes, `data-anim` hooks, `data-morph-id` FLIP protocol, and reduced-motion/low-power safety.
- [`references/qa-checklist.md`](references/qa-checklist.md) — **Read in Step 4.** 10 binary pass/fail release gates paired with `scripts/verify-slides.mjs`.
- [`references/presenter-and-export.md`](references/presenter-and-export.md) — **Read in Step 5.** Keyboard shortcuts, overview grid, speaker notes drawer, `?capture=1`, and vector PDF export.
