# Hairline Visual Craft & 3-Track Architecture

To avoid both "canned icon recycling" and "bare rounded blocks", `vint-slides` splits slide visuals into **3 distinct tracks**—each using the right tool for its job.

## The 3-Track Visual Split

| Track | Role & Quota | Engine | Motion |
| :--- | :--- | :--- | :--- |
| **Track A · Live 3D Hairline Object** | **1–3 hero/anchor slides per deck** (Cover, Core Concept, Closing). Never force onto every slide. | Inline browser `window.VintHairline` (`<script type="vint-figure">`) | Live 60fps `spring` / `tween` 3D Z-explosion, riffling, scrubbing on slide `enter()` + live pointer hover; auto-sleeps at rest. |
| **Track B · `vint-draw` Semantic Diagram** | **2–4 explanatory slides** (Architecture, Flow, Comparison, Pipeline). | Inline labeled 2D hairline SVG (`1px` strokes, nodes, connectors, real data samples) | `data-anim="draw"` (`stroke-dashoffset`) + `pipeline` step-by-step illumination. |
| **Track C · Editorial Typography & Data** | Remaining slides (Quotes, KPIs, Tables, Real Screenshots). | Pure HTML/CSS + `data-media-slot` | `bar-grow`, `measure-up`, `quote-beat`, `media-settle`. |

---

## Track A Concept Gate (Mandatory Before Coding Any 3D Figure)

Adapted from `@lucasmarkes/hairline` (`concepts.md` & `rules.md`):

> *"A part with no real object features is a rounded block, and a row of rounded blocks is nothing in particular."*

Before writing a `<script type="vint-figure">`, lock a 1-line concept with **3 required elements**:
1. **Physical object**: Something you could put on a desk (e.g., a hollow light-table slide tray, an exploded 3-tier optical chassis, a slotted projector carousel).
2. **2–3 unmistakable physical features**: Recessed walls (`far`/`near` occlusion), rim thickness, beveled index tabs, leaning tilt (`-12°`), alignment guide pins, finger-pull notch, or floor seams—never bare blocks on a flat slab.
3. **1 motion variable**: What animates on `enter()` and responds to pointer hover (e.g., card riffle angle + lift, explosion Z-gap, active slide focus).

### Mounting a Live 3D Figure in `slides/sNN.html`

```html
<div id="fig-cover" class="vs-motif" data-anim="motif"></div>
<script type="vint-figure">
window.VintHairline.mount("#fig-cover", { width: 460, height: 340, label: "Light-table slide deck" }, ({ svg, host, HL }) => {
  // Build SVG elements with HL.Cam, HL.fit, HL.proj, HL.rings, HL.prism, HL.fillet, HL.mk
  // Drive live 3D motion with HL.spring / HL.stepS or HL.tween / HL.tset / HL.tval
  return {
    enter() { /* trigger 3D entrance choreography */ },
    rest()  { /* snap to poised rest composition for capture/reduced-motion */ },
  };
});
</script>
```

## The 3 Hard Gates for One-Shot Quality

1. **Gate 1 — 3-Second Blind Concept Check**: Before coding any Track A 3D figure, verify: if you hide the slide headline, can a stranger recognize the subject in 3 seconds? Reject any concept that collapses into "a base with 2–3 stacked rounded blocks" (unless the topic is literally a layered stack).
2. **Gate 2 — Single-Layer Default & Shared `zContact`**: Default to one base surface; any touching parts (nib on anchor, ruler on board, cards in tray) MUST share a single `zContact` variable in code so parts never float or clip. Always paint focal `--*-fill` tints **beneath** the crisp `hl-hi-line` outline.
3. **Gate 3 — Mandatory Render & 3-Question Visual Self-Audit**: Passing `verify-slides.mjs --strict` alone is **not sufficient**. Always run `--render`, inspect the PNGs with vision, and verify: (a) 3-second blind recognition, (b) zero floating/clipping/softened strokes, (c) zero redundant stacked plates. Fix every defect before delivery.

## The 5 Non-Negotiable Visual Rules

1. **Bright outside, dim inside (`inset crease`, Rule 09)**: Use `HL.rings(x0, y0, x1, y1, r, inset)` so the outer ring draws the silhouette (`hl-sil` / `hl-hi-plate`) and the inset inner ring draws a single dim front crease (`hl-crease`).
2. **Single `hi` stroke accent (Rule 04)**: Elevate one active element to `hl-hi-plate` (plus optional subtle `--*-fill` tint). Never draw heavy solid black slabs or dark bricks on top of colored fills.
3. **Zero cheap 2D clipart**: Never put tiny unlabelled 2D checkmarks or generic play-triangle icons inside big cards. Use Track B `vint-draw` labeled diagrams for logic, or Track A crafted 3D objects for focal slides.
4. **Honest occlusion, open-path stroke rule & 16:9 proportions (Rule 06)**: Paint back-to-front (`far` tray walls → interior parts → `near` front wall); keep slide plates true `16:9` and wafer-thin (`2–3u`). Use `hl-sil` / `hl-*-plate` **only** on closed (`Z`) faces—never write `class: "hl-sil", fill: "none"` on open paths (CSS `fill` overrides SVG `fill="none"` and destroys hollow 3D perspective); always use `hl-edge-line` / `hl-hi-line` / `hl-lo-line` / `hl-crease` for open edges.
5. **Dual-state inspection**: Always inspect rendered PNGs via `verify-slides.mjs --render` AND test live hover/entrance motion in a browser.
