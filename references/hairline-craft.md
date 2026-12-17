# Hairline Visual Craft & 3-Track Architecture

To avoid both "canned icon recycling" and "bare rounded blocks", `vint-slides` splits slide visuals into **3 distinct tracks**—each using the right tool for its job.

## The 3-Track Visual Split

| Track | Role & Quota | Engine | Motion |
| :--- | :--- | :--- | :--- |
| **Track A · Live 3D Hairline Object** | **0–2 optional hero/anchor slides** (strictly skip if no unmistakable physical metaphor fits the topic). Never force onto workflow-only decks. | Inline browser `window.VintHairline` (`<script type="vint-figure">`) | Live 60fps `spring` / `tween` 3D Z-explosion, riffling, scrubbing on slide `enter()` + live pointer hover; auto-sleeps at rest. |
| **Track B · `vint-draw` Semantic Diagram** | **Primary visual carrier** for decision trees, flowcharts, architectures, comparisons, and multi-step pipelines (can occupy the full stage). | Inline labeled 2D hairline SVG (`1px` strokes, nodes, connectors, real data samples) | `data-anim="draw"` (`stroke-dashoffset`) + `pipeline` step-by-step illumination. |
| **Track C · Editorial Typography & Data** | Remaining slides (Quotes, KPIs, Tables, Real Screenshots). | Pure HTML/CSS + `data-media-slot` | `bar-grow`, `measure-up`, `quote-beat`, `media-settle`. |

---

## Track A Concept Gate (Mandatory Before Coding Any 3D Figure)

Adapted from `@lucasmarkes/hairline` (`concepts.md` & `rules.md`):

> *"A part with no real object features is a rounded block, and a row of rounded blocks is nothing in particular."*

Before writing a `<script type="vint-figure">`, lock a 1-line concept with **3 required elements**:
1. **Physical object**: Something you could put on a desk (e.g., a hollow light-table slide tray, an exploded 3-tier optical chassis, a slotted projector carousel).
2. **2–3 unmistakable physical features**: Recessed walls (`far`/`near` occlusion), rim thickness, beveled index tabs, leaning tilt (`-12°`), alignment guide pins, finger-pull notch, or floor seams—never bare blocks on a flat slab.
3. **1 motion variable**: What animates on `enter()` and responds to pointer hover (e.g., card riffle angle + lift, explosion Z-gap, active slide focus).

### State Evolution & Layered Assembly

Keep one mounted 3D drawing across states; move parts along world axes with `HL.shift()` instead of crossfading duplicate drawings. For stacked architecture, assemble from the ground up: the ground layer stays fixed, each upper layer descends onto the layer below, and `HL.fitBoxes()` includes both raised and landed positions. Give each stage a duration proportional to its real work rather than an even split. Live figures follow the same rules as the slide runtime in [`references/motion-recipes.md`](motion-recipes.md#motion-philosophy).

### Mounting a Live 3D Figure in `slides/sNN.html`

```html
<div id="fig-cover" class="vs-motif" data-anim="motif"></div>
<script type="vint-figure">
window.VintHairline.mount("#fig-cover", { width: 460, height: 340, label: "Light-table slide deck" }, ({ svg, host, HL }) => {
  // Build with HL.createCamera/Cam, HL.fitBoxes, HL.proj, HL.face, HL.quad, HL.depthSort, HL.openBox, HL.rising, HL.extrude, HL.ring, HL.onPlane, HL.shift
  // Drive live 3D motion with HL.spring / HL.stepS or HL.tween / HL.tset / HL.tval
  return {
    enter() { /* trigger 3D entrance choreography */ },
    rest()  { /* snap to poised rest composition for capture/reduced-motion */ },
  };
});
</script>
```

## Shared Hard Gates & Hairline Craft Discipline

The **3 Hard Gates** (`3-Second Blind Concept Check`, `Single-Layer Default & Shared zContact`, `Mandatory Render & 3-Question Visual Audit`) and core **Hairline Craft Rules** (`inset crease`, single `hi` accent, honest occlusion, open-path `.hl-*-line` rule) are maintained in the synced SSOT document:

- **[`references/hairline-craft-gates.md`](hairline-craft-gates.md)** *(synced from `vint-design-core`)*

### Slide-Specific Additions
1. **Zero cheap 2D clipart**: Never put tiny unlabelled 2D checkmarks or generic play-triangle icons inside big cards. Use Track B `vint-draw` labeled diagrams for logic, or Track A crafted 3D objects for focal slides.
2. **16:9 wafer-thin proportions**: Keep slide plates true `16:9` and wafer-thin (`2–3u`).
3. **Dual-state inspection**: Inspect rendered PNGs via `verify-slides.mjs --render` AND test live hover/entrance motion in a browser.
