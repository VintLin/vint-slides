# Slide Composition: 5 Native Narrative Slides + 16 MECE Topologies

Every slide in `vint-slides` renders on a fixed **`1920×1080`** stage scaled uniformly to fit any viewport. Never write `@media` reflow breakpoints for slide content; preserve 16:9 composition everywhere.

## Density Modes & Theme Rhythm

Choose one density mode in `deck.json` (`"density": "speaker" | "reading"`):

| Mode | Use Case | Margins (`x / top / bottom`) | Bullets / Cards per Slide | Min Body Size |
| :--- | :--- | :--- | :--- | :--- |
| `speaker` (default) | Talks, keynotes, demo days | `120px / 88px / 104px` | 1–3 bullets or ≤ 4 nodes | `26px` |
| `reading` | Self-read decks, RFCs, reviews | `96px / 72px / 92px` | 4–6 bullets or ≤ 6 nodes | `21px` |

**Theme rhythm**:
- Default to `data-theme="light"` (`#FFFFFF`).
- Use `data-theme="dark"` (`#050505`) deliberately for Cover (`S01`), Chapter Divider (`S02`), Thesis/Quote (`S03`), or Closing (`S05`) slides to create breathing room.
- Never place more than **3 consecutive slides** on the same theme when the deck has ≥ 6 slides.

## Surface, Copy Budget & Visual Anchor Invariants

1. **2-weight cap & font discipline** *(aligned with `vint-design-core`)*:
   - Sans stack: `"Inter Variable", Inter, -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", ...` (never place Hiragino before PingFang SC).
   - Only weights `400` and `500` (`DM Mono` always `400`).
   - Reserve `DM Mono` strictly for indices, metrics, code, and keycaps. Pills (`.vs-pill`) and Chinese labels use **Sans (`500`)**; never place decorative English pills above Chinese headlines.
2. **Strict copy reduction & visual-aid ceiling** *(aligned with `vint-draw/references/visual-reduction.md`)*:
   - Cover (`S01`) hero title: ≤ 10 Chinese chars (or ≤ 5 English words); subtitle ≤ 18 chars; **zero** prose paragraphs.
   - `speaker` mode body budget: **≤ 60 Chinese chars (≤ 35 English words) total non-headline copy per slide**; node/card copy uses **4–10 char phrase tags** (`句转词`, zero full prose sentences or `。`). Move all verbal explanation to `deck.json` `notes`.
   - **One visual structure per slide**: never stack two distinct structures (e.g., a 5-row table + a 3-step loop) on one slide—split into 2 lighter slides. Main nodes per slide ≤ 5; whitespace ≥ 30%.
   - Never leave a half-screen empty void next to text—pair headlines with a bespoke 3D hairline object, MECE inline SVG diagram, keycap strip (`.vs-kbd-row`), or real screenshot.
3. **Zero canned presets — bespoke hairline visuals (`One figure, one idea`)**:
   Follow [`references/hairline-craft-gates.md`](hairline-craft-gates.md). Author either a **Track B MECE 2D hairline SVG** inline (`1px` stroke, `--hl-*` + `--*-fill` tokens, `data-anim="draw"`), OR a **Track A topic-specific 3D isometric figure** using `scripts/hairline-kernel.mjs` / `window.VintHairline` directly on transparent canvas or a pure `--surface` `.vs-card` (never fake macOS `○○○` chrome or gray topbars).
4. **Card fill/stroke mutual exclusion & no gray cards**:
   Every `.vs-card` uses **either** pure `--surface` (`#FFFFFF` Light / `#111113` Dark) + `1px solid var(--line-strong)` **or** a borderless macaron tint (`.vs-tint-blue`, `.vs-tint-emerald`, `.vs-tint-amber`, `.vs-tint-rose`, `.vs-tint-violet`). **Zero gray-filled cards** and **zero tinted fill + border**.
5. **Sibling & multi-column alignment**:
   Adjacent columns (e.g., left stack + right motif) MUST share `align-items: stretch` so their top and bottom edges align pixel-for-pixel.
6. **No nested cards**: Use one `.vs-frame` with `1px solid var(--line)` horizontal `.vs-divider` rules instead of cards inside cards.
7. **70%+ neutral structure**: Reserve macaron tints and `--marker` (`#FFD43B`) for focal data points—max 1 highlighted node per sibling group.
8. **Real assets or honest media slots**: Never fabricate fake UI screenshots. When a real screenshot is missing, place a clean `.vs-media-slot` with `data-media-slot="slot-name"` and concise caption.
9. **Nav safe zone**: Keep all slide content above `y = 1008px` (`72px` bottom clearance for subtle floating controls).

---

## Part 1: 5 Native Presentation Slides (`S01`–`S05`)

Use these 5 native HTML archetypes **only** for presentation-specific narrative beats, quantitative charts, and real media that cannot be expressed as an information diagram:

### `S01` — Cover (`data-layout="cover"`, legacy `L01`)
- **Use**: Deck title slide. Never leave the right half as an empty void.
- **Structure**: Top `.vs-meta-bar` (brand + format) → `.vs-hero-split`: left `.vs-hero-copy` (short `.vs-hero-title` + `1px` `.vs-rule` + 1-line micro-subtitle) + right `.vs-hero-visual` (bespoke transparent-plate 2D/3D hairline figure via `window.VintHairline` or inline SVG) → bottom `.vs-index-rail` (3 short metadata anchors).
- **Recipe**: `data-recipe="hero"`.

### `S02` — Chapter Divider (`data-layout="divider"`, legacy `L02`)
- **Use**: Section transition (`01 / 02 / 03`) to create pacing and theme contrast.
- **Structure**: Oversized mono section number (`140px`, `--muted`) + `1px` `.vs-rule` (`data-anim="rule"`) + display title + 1-line thesis.
- **Recipe**: `data-recipe="hero"`.

### `S03` — Editorial Thesis / Quote (`data-layout="thesis"`, legacy `L11`)
- **Use**: Single memorable argument, customer quote, or turning point.
- **Structure**: Centered or left-weighted generous whitespace (≥ 45% empty) with 2–4 `[data-anim="line"]` lines (optional `<mark class="vs-mark" data-anim="mark">` highlight) and mono attribution.
- **Recipe**: `data-recipe="quote-beat"`.

### `S04` — Quantitative Metrics (`data-layout="metrics"` or `<chart-slug>`, legacy `L06` / `L07`)
- **Use**: Any quantitative story—KPIs, target gauges, composition, rankings, trends, attribution, multi-axis profiles, or exact lookup tables.
- **Route to 12 MECE Data Charts**: Pick the exact chart (`D01`–`D12`: `kpi-strip`, `bold-ring`, `pie-chart`, `stacked-strip`, `bar-rank`, `delta-bridge`, `trend-line`, `waterfall`, `scatter-pareto`, `radar-profile`, `heatmap-matrix`, `metric-table`) and its matching `data-recipe` from **[`references/data-charts.md`](data-charts.md)** (synced from `vint-design-core`).
- **Native CSS helpers** (when using HTML towers/bars): `.vs-towers` (`data-recipe="measure-up"`) or `.vs-bars` (`data-recipe="bar-grow"`); for SVG charts (`bold-ring`, `pie-chart`, `trend-line`, `waterfall`, `delta-bridge`, `scatter-pareto`, `radar-profile`), render inline SVG on `.vs-diagram-stage` with `data-anim="draw"` / `cascade` / `measure-up`.

### `S05` — Media Showcase or Closing (`data-layout="media"` / `"closing"`, legacy `L12`)
- **Use**: Real product screenshot (`.vs-media-frame` with `[data-anim="media"]`, `data-recipe="media-settle"`), or final takeaway + QR/link closing slide (`data-recipe="hero"`).

---

## Part 2: `S06` — MECE Topology Stage (Routes to 16 Canonical Topologies)

For **all** process, flow, architecture, comparison, matrix, and multi-point slides—**do NOT force content into rigid 3-column CSS boxes**. Instead, route the slide to the exact matching topology in **[`references/mece-topologies.md`](mece-topologies.md)** (synced from `vint-design-core` and shared 1:1 with `vint-draw`'s 16 SVG blueprints):

- Set `data-layout="<topology-slug>"` (e.g. `decision-flowchart`, `layered-stack`, `sequence-swimlane`, `before-after`, `orchestration-loop`, `quadrant-matrix`, `funnel-pipeline`). When the sibling `vint-draw` skill is installed (`../011_vint-draw/references/blueprints/`), inspect the matching `01`–`16` SVG blueprint for proven node/arrow geometry and scale to `1920×1080`.
- Render the diagram directly on the `1920×1080` open stage using **full-width `.vs-diagram-stage`** (preferred for complex topologies) or **`62/38` `.vs-diagram-split`** (inline SVG + concise annotation rail).
- Scale diagram text to projection legibility (`≥ 18px` labels, `≥ 22px` node titles in `1920×1080` coordinates), use `vint-draw` grammar (**solid accent entry pills, borderless macaron nodes, directed `marker-end` arrows, compact hairline micro-icons, zero box-in-box nesting**), and pair with the recommended `data-recipe` from `mece-topologies.md` (`hairline-draw` with `data-anim="draw"`, `pipeline` for step-through, `split-mirror`, `stack-build`, `matrix-wave`, or `cascade`).

*(Backward compatibility: legacy `build-deck.mjs` utility classes `.vs-grid-3`, `.vs-split`, `.vs-stack`, `.vs-pipeline`, `.vs-matrix` and `L01`–`L12` layout slugs remain supported so existing decks build without breakage, but new slides should default to the `S01`–`S05` + `16 MECE Topologies` model.)*

---

## Fragment Authoring Template

Each `slides/s01.html` is a standalone fragment (optional `<style>` block is auto-scoped to `.slide[data-slide="1"]` by `build-deck.mjs`):

```html
<section class="slide" data-layout="decision-flowchart" data-theme="light" data-recipe="hairline-draw" data-title="Routing Gate">
  <header class="vs-header">
    <div class="vs-kicker" data-anim="item">02 · ARCHITECTURE</div>
    <h2 class="vs-display" data-anim="item" data-morph-id="section-title">Route by topology, not card boxes</h2>
  </header>
  <div class="vs-diagram-stage">
    <svg viewBox="0 0 1680 680" class="vs-svg" role="img" aria-label="Decision flowchart">
      <!-- Author directly from the matching topology in references/mece-topologies.md -->
      <!-- Tag paths/connectors with data-anim="draw" for hairline-draw animation -->
    </svg>
  </div>
</section>
```
