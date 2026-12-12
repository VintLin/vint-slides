# Slide Layouts & Composition (`L01`–`L12`)

Every slide in `vint-slides` renders on a fixed **`1920×1080`** stage scaled uniformly to fit any viewport. Never write `@media` reflow breakpoints for slide content; preserve 16:9 composition everywhere.

## Density Modes & Theme Rhythm

Choose one density mode in `deck.json` (`"density": "speaker" | "reading"`):

| Mode | Use Case | Margins (`x / top / bottom`) | Bullets / Cards per Slide | Min Body Size |
| :--- | :--- | :--- | :--- | :--- |
| `speaker` (default) | Talks, keynotes, demo days | `120px / 88px / 104px` | 1–3 bullets or ≤ 4 cards | `26px` |
| `reading` | Self-read decks, RFCs, reviews | `96px / 72px / 92px` | 4–6 bullets or ≤ 6 cards | `21px` |

**Theme rhythm**:
- Default to `data-theme="light"` (`#FFFFFF`).
- Use `data-theme="dark"` (`#050505`) deliberately for Cover (`L01`), Chapter Divider (`L02`), Quote (`L11`), or high-contrast Closing (`L12`) slides to create breathing room.
- Never place more than **3 consecutive slides** on the same theme when the deck has ≥ 6 slides.

## Surface, Copy Budget & Visual Anchor Invariants

1. **2-weight cap & font discipline** *(reused from `vint-draw` & `vint-ui-design`)*:
   - Sans stack: `"Inter Variable", Inter, -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", ...` (never place Hiragino before PingFang SC).
   - Only weights `400` and `500` (`DM Mono` always `400`).
   - Reserve `DM Mono` strictly for indices, metrics, code, and keycaps. Pills (`.vs-pill`) and Chinese labels use **Sans (`500`)**; never place decorative English pills above Chinese headlines.
2. **Strict copy reduction** *(reused from `vint-draw/references/visual-reduction.md`)*:
   - Cover (`L01`) hero title: ≤ 10 Chinese chars (or ≤ 5 English words); subtitle ≤ 18 chars; **zero** prose paragraphs.
   - Card body: **1 crisp phrase (≤ 18 Chinese chars / ≤ 12 English words)**. Main nodes per slide ≤ 5; whitespace ≥ 30%.
   - Never leave a half-screen empty void next to text—pair headlines with a `vint-draw` 3D hairline motif, inline SVG diagram, keycap strip (`.vs-kbd-row`), or real screenshot.
3. **Zero canned presets — bespoke hairline visuals (`One figure, one idea`)**:
   Do NOT stamp reusable icon presets across slides. For every slide that needs a visual anchor, either:
   - Author a bespoke **2D hairline SVG** inline (`1px` stroke, `--hl-*` + `--*-fill` tokens, `data-anim="draw"`), OR
   - Compose a **topic-specific 3D isometric SVG** using the pure geometry primitives in `scripts/hairline-kernel.mjs` (`createCamera`, `fitCamera`, `proj`, `facing`, `isoSlab`, `isoCylinder`, `openPath`, `seg`) and inline the resulting `<svg class="vs-motif-svg">` directly on transparent canvas or a pure `--surface` `.vs-card` (never wrap in fake macOS `○○○` browser chrome or gray topbars).
4. **Card fill/stroke mutual exclusion & no gray cards** *(reused from `vint-draw/references/hairline-motifs.md`)*:
   Every `.vs-card` uses **either** pure `--surface` (`#FFFFFF` Light / `#111113` Dark) + `1px solid var(--line-strong)` **or** a borderless macaron tint (`.vs-tint-blue`, `.vs-tint-emerald`, `.vs-tint-amber`, `.vs-tint-rose`, `.vs-tint-violet`). **Zero gray-filled cards** and **zero tinted fill + border**.
5. **Sibling & multi-column alignment**:
   Adjacent columns (e.g., left stack + right motif) MUST share `align-items: stretch` so their top and bottom edges align pixel-for-pixel.
6. **No nested cards**: Use one `.vs-frame` with `1px solid var(--line)` horizontal `.vs-divider` rules instead of cards inside cards.
7. **70%+ neutral structure**: Reserve macaron tints and `--marker` (`#FFD43B`) for focal data points—max 1 highlighted card per sibling group.
8. **Real assets or honest media slots**: Never fabricate fake UI screenshots. When a real screenshot is missing, place a clean `.vs-media-slot` with `data-media-slot="slot-name"` and concise caption.
9. **Nav safe zone**: Keep all slide content above `y = 1008px` (`72px` bottom clearance for subtle floating controls).

---

## Canonical 12-Layout Registry

Each slide fragment lives in `slides/sNN.html` and wraps its markup in a single `<section class="slide" ...>` with `data-layout`, `data-theme`, and `data-recipe`.

### `L01` — Landing Cover (`hero`)
- **Use**: Deck title slide. Never leave the right half as an empty void.
- **Structure**: Top `.vs-meta-bar` (brand + format) → `.vs-hero-split`: left `.vs-hero-copy` (short `.vs-hero-title` + `1px` `.vs-rule` + 1-line micro-subtitle, no decorative English pills above Chinese titles) + right `.vs-hero-visual` (bespoke transparent-plate 2D/3D hairline figure composed for the deck's topic via `scripts/hairline-kernel.mjs`) → bottom `.vs-index-rail` (3 short metadata anchors).
- **Recipe**: `data-recipe="hero"`.

### `L02` — Chapter Divider (`hero`)
- **Use**: Section transition (`01 / 02 / 03`).
- **Structure**: Oversized mono section number (`140px`, `--muted`) + `1px` `.vs-rule` (`data-anim="rule"`) + display title + 1-line thesis.
- **Recipe**: `data-recipe="hero"`.

### `L03` — Thesis & 3-Column Hairline Grid (`cascade`)
- **Use**: 3–4 parallel pillars, principles, or takeaways.
- **Structure**: Top `.vs-header` (mono kicker + `.vs-display`) → `.vs-grid-3` (or `.vs-grid-4`) with equal-height `.vs-card` siblings.
- **Recipe**: `data-recipe="cascade"`.

### `L04` — Split Mirror Comparison (`split-mirror`)
- **Use**: Before/After, Problem/Solution, Option A vs Option B.
- **Structure**: `.vs-header` → `.vs-split` (`1fr 1px 1fr`) with `[data-anim="left"]`, center `.vs-vrule` (`data-anim="vrule"`), and `[data-anim="right"]`.
- **Recipe**: `data-recipe="split-mirror"`.

### `L05` — Architecture Stack (`stack-build`)
- **Use**: 3-layer system stack (e.g., Interface / Engine / Storage).
- **Structure**: `.vs-header` → `.vs-stack` containing `[data-anim="stack-top"]`, `[data-anim="stack-mid"]` (highlighted focal layer), and `[data-anim="stack-bottom"]`.
- **Recipe**: `data-recipe="stack-build"`.

### `L06` — Metric Towers (`measure-up`)
- **Use**: 3–4 headline KPIs or benchmark comparisons.
- **Structure**: `.vs-header` → `.vs-towers` where each column has `[data-anim="tower"]` (vertical bar scaled from bottom), `[data-anim="kpi"]` (`tabular-nums`), and label.
- **Recipe**: `data-recipe="measure-up"`.

### `L07` — Horizontal Bar Breakdown (`bar-grow`)
- **Use**: Ranked metrics, latency budgets, distribution breakdown.
- **Structure**: `.vs-header` → `.vs-bars` rows, each with label, track containing `.vs-bar-fill` (`data-anim="bar"` with inline `--pct: 78%`), and trailing mono value (`data-anim="value"`).
- **Recipe**: `data-recipe="bar-grow"`.

### `L08` — Interactive Step Pipeline (`pipeline`)
- **Use**: Multi-step workflow (3–5 steps) walked through live with `→` / `Space`.
- **Structure**: `.vs-header` → `.vs-pipeline` alternating `[data-anim="step"]` cards and `[data-anim="arrow"]` hairline connectors. Never leave tall stretched step cards half-empty: give each card a 3-zone vertical rhythm (`justify-content: space-between`) with top title/1-line copy, middle `vint-draw` motif or mini metric, and bottom `.vs-divider` mono artifact/status tag.
- **Recipe**: `data-recipe="pipeline"`.

### `L09` — Inline `$vint-draw` Diagram Stage (`hairline-draw`)
- **Use**: Technical architecture, state machine, or isometric hairline figure alongside brief annotations.
- **Structure**: `.vs-header` → `.vs-diagram-split` (62% inline SVG stage + 38% annotation rail) or full-width `.vs-diagram-stage`. Tag SVG paths/lines/rects to draw with `data-anim="draw"`.
- **Recipe**: `data-recipe="hairline-draw"`.

### `L10` — Matrix / Feature Grid (`matrix-wave`)
- **Use**: 6 or 8 compact items (2×3 or 2×4) or clean borderless hairline table (`.vs-table`).
- **Structure**: `.vs-header` → `.vs-matrix` with `data-row` and `data-col` on each `.vs-cell` (`data-anim="cell"`).
- **Recipe**: `data-recipe="matrix-wave"`.

### `L11` — Editorial Quote / Thesis (`quote-beat`)
- **Use**: Single memorable argument, customer quote, or turning point.
- **Structure**: Centered or left-weighted generous whitespace (≥ 45% empty) with 2–4 `[data-anim="line"]` lines (optional `<mark class="vs-mark" data-anim="mark">` highlight) and mono attribution.
- **Recipe**: `data-recipe="quote-beat"`.

### `L12` — Media Showcase or Closing (`media-settle` / `hero`)
- **Use**: Full-bleed or framed product screenshot (`.vs-media-frame` with `[data-anim="media"]`), or final takeaway + QR/link closing slide.
- **Recipe**: `data-recipe="media-settle"` (for media) or `data-recipe="hero"` (for closing).

---

## Fragment Authoring Template

Each `slides/s01.html` is a standalone fragment (optional `<style>` block is auto-scoped to `.slide[data-slide="1"]` by `build-deck.mjs`):

```html
<section class="slide" data-layout="L03" data-theme="light" data-recipe="cascade" data-title="Three Principles">
  <header class="vs-header">
    <div class="vs-kicker" data-anim="item">01 · PRINCIPLES</div>
    <h2 class="vs-display" data-anim="item" data-morph-id="section-title">Restrained hairline clarity</h2>
  </header>
  <div class="vs-grid-3">
    <article class="vs-card" data-anim="item">
      <div class="vs-card-num">01</div>
      <h3 class="vs-card-title">Fixed 16:9 stage</h3>
      <p class="vs-card-body">Consistent geometry across projectors, laptops, and PDF export.</p>
    </article>
    <!-- 2 more symmetric sibling cards -->
  </div>
</section>
```
