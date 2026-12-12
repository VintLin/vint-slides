# Hairline Visual Craft Rules (Zero-Preset Standard)

Adapted from `@lucasmarkes/hairline` (`rules.md`) and `vint-draw` so bespoke, non-preset slide visuals maintain architectural precision instead of degrading into flat clipart.

## The 5 Non-Negotiable Craft Rules

1. **Bright outside, dim inside (`inset crease`, Rule 09)**:
   - Every 3D solid is built from paired `rings(x0, y0, x1, y1, r, inset)` via `scripts/hairline-kernel.mjs`: the outer rounded ring draws the silhouette (`hl-sil` or `hl-hi-plate`), while the **inset inner ring** (`1.2–1.8u` inside) draws a single dim front crease (`hl-crease` / `hl-lo-line`).
   - Never draw 12-edge wireframe boxes or sharp 90° corners on 3D solids.
2. **Stroke hierarchy is the highlight (Rule 04)**:
   - Express focal emphasis by elevating **one** primary silhouette from `hl-sil` (`--hl-edge`) to `hl-hi-plate` (`--hl-hi`)—with optional subtle single-hue `--*-fill` tint on its top face.
   - **Never** draw heavy solid black slabs (`fill="var(--ink)"`), dark bricks stacked on top of tinted fills, or neon gradients.
3. **Zero cheap 2D clipart icons**:
   - Do not replace architectural visuals with hastily hand-coded 2D `<rect>` + `<path>` icons (checkmarks, generic play triangles, stacked bars).
   - Use **2D hairline SVG** only for real structured diagrams (flowcharts, architecture graphs, state machines with connectors like `L09`). For conceptual/object illustrations (`L01`, `L04`, `L05`, `L07`, `L08`), build **true orthographic isometric 3D solids** using `Cam(45, 0.5)` from `scripts/hairline-kernel.mjs`.
4. **Honest proportions & painter's-algorithm occlusion (Rule 06)**:
   - Draw back-to-front so opaque plates (`fill: var(--hl-plate)`) cleanly occlude elements behind them.
   - Respect real object aspect ratios: a slide plate is **`16:9`** (e.g., `48 × 27` or `80 × 45`), never a chunky `32 × 30` square; thin plates stay thin (`2.0–3.2u` tall) so stacked layers breathe.
   - Place dashed guides and alignment beams **behind** the plates they support.
5. **Composed rest pose & visual inspection (Rule 05)**:
   - Never leave a figure as a flat, uniform row of identical blocks. Give the focal element an intentional lift, step, or offset, and keep total primitives lean (`8–18` crisp paths per figure).
   - Always render PNGs via `verify-slides.mjs --render` and **visually inspect** every custom graphic before finishing.
