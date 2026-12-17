<!-- @generated from vint-design-core/rules/hairline-craft-gates.md — DO NOT EDIT DIRECTLY. -->
<!-- Edit upstream in 010_vint-design-core and run: node ../010_vint-design-core/scripts/sync.mjs --sync -->
# Hairline 3D Craft Gates & Discipline (SSOT)

Shared zero-preset craft rules enforced across `vint-draw` and `vint-slides`, adapted from `@lucasmarkes/hairline`.

## 1. Zero Presets — "Find What Gives It Away"

> *"A part with no real object features is a rounded block, and a row of rounded blocks is nothing in particular."*

- **Never** recycle canned icon presets (`hub`, `deck`, `window`, etc.) across unrelated projects, diagrams, or slides.
- Before writing coordinates with `scripts/hairline-kernel.mjs`, name **2–3 unmistakable physical features** of the actual subject (e.g., recessed tray walls with `far`/`near` occlusion, rim thickness, front finger-pull notch, leaning upright cards `-12°` with beveled index tabs, sliding caliper rule, corner registration pins).
- **Clarity > Aesthetics**: Never replace structured data (bit arrays, token IDs, tables, logic flows) with decorative 3D shapes.

## 2. Three Hard Gates for One-Shot Quality

1. **Gate 1 — 3-Second Blind Concept Check (before coding)**:
   Lock a 1-line concept: `Subject -> Physical Object -> 3 Signature Features`. If hiding adjacent text leaves only "a base with 2–3 stacked rounded plates" (and the topic is not literally a layered stack), reject and rethink before coding.
2. **Gate 2 — Single-Layer Default & Shared `zContact` Variable**:
   Default to **one single base surface** (no decorative pancake stacking). Any touching parts (pen nib touching an anchor, ruler resting on a board, cards seated in a tray) MUST share a single `zContact` variable in code—never hardcode independent `z` values that cause floating air gaps or clipping. Paint focal `--*-fill` tints **beneath** the crisp `hl-hi-line` outline.
3. **Gate 3 — Mandatory Render & 3-Question Visual Self-Audit (before handoff)**:
   Passing `--strict` static/DOM verification is necessary but **not sufficient**. Always render to PNG (`--render`) and inspect with vision, answering:
   - *Blind recognition*: Hide adjacent text—can a stranger identify the subject in 3 seconds?
   - *Physical honesty*: Any floating gap, clipping across focal lines, or tinted fill softening an outer `hl-hi` stroke?
   - *Subtraction*: Would removing any redundant plate make the composition cleaner?
   - *State extremes*: For data/state-driven drawings, render and inspect **empty, full, and one intermediate state** at target display width; verify mapping, occlusion, clipping, and legibility in all three.
   Fix every "no" before delivering.

## 3. Core Hairline Craft Discipline (Canonical Default)

1. **Hairline-first rendering (`0.9px`, single `--hl-plate`, Rule 09)**:
   Default to pure Hairline craft (`0.9px` strokes, single opaque `--hl-plate` surface—Light `#FFFFFF` / Dark `#111113`—with zero heavy greyscale side slabs). Pair every outer silhouette (`hl-sil` / `hl-hi-plate`) with a dimmed front top crease (`hl-crease`) instead of closing heavy borders around every top face. New primitives (`openBox`, `rising`, `extrude`) expose native Hairline fields (`sil`/`crease` or `body`/`outline`/`crease`) for this default path.
2. **Single `hi` stroke accent (Rule 04)**:
   Elevate only **one** focal element to `hl-hi-plate` / `hl-hi-line` (plus optional subtle `--*-fill` tint beneath the stroke); keep structural walls, rims, and secondary details in `hl-edge-line` / `hl-crease` / `hl-lo-line`. Zero solid black slabs.
3. **Honest occlusion & open-path stroke rule (Rule 06)**:
   Paint back-to-front (`far` walls → interior parts → `near` opaque front wall, sorted with `depthSort`); draw dashed alignment guides behind the plates they support. Use `.hl-sil` / `.hl-*-plate` **only** on closed (`Z`) faces—never pair them with `fill="none"` on open paths (CSS `fill` overrides the SVG attribute and destroys hollow 3D perspective); always use `.hl-edge-line` / `.hl-hi-line` / `.hl-lo-line` / `.hl-crease` for open outlines. Enforced automatically by `scripts/hairline-craft-rules.mjs`.

## 4. 3D Engineering Hard Stops

1. **World units & primary orientation**: Choose world units so the subject's longest side is ~`100–200u` (units ≠ pixels; let `fitBoxes()` map them). Orient the long side along `+x` and place the most readable face (ports, display, control panel) on the `+y` (left) face.
2. **`4px` legibility floor**: At the target display width, any repeated part whose projected short side is `< 4px` stops reading as a part. Reduce the count and enlarge parts instead of shipping micro-detail.
3. **Axis-aligned connectors & enclosure clearance**: Route inter-part connectors along world axes with 90° turns on the ground or a face, painted **before** the solids they join so solid faces cleanly cover their ends. Keep everything inside an `openBox` or under a descending lid strictly within `inside` bounds; split deeply self-occluding concave assemblies (e.g., deep U-channels) into sub-boxes sorted with `depthSort()` rather than one flat `extrude()`.
4. **Optional shaded-solid Dark safeguard**: Only use three-face greyscale fills (`left` / `right` / `top`) when a hardware/cutaway subject explicitly needs solid shading instead of the default Hairline single-plate look. When doing so on Dark surfaces, never shade by mixing toward light `--ink` (which reads as lit from below); set explicit `top` / `left` / `right` tones and keep `top` brightest (`right` darkest).
5. **Exploded-view geometry & leaders**: A layer suspended `g` world units above a same-footprint lower layer hides all of it except a **`g`-deep strip along the two front edges**. Place lower-layer detail in that strip or let it rise into the gap, and keep gaps minimal. In an exploded stack, run leaders **sideways** from a label column—never vertically through layers above.
