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
   Fix every "no" before delivering.

## 3. Core Hairline Craft Discipline

1. **Bright outside, dim inside (`rings` inset crease, Rule 09)**:
   Pair every outer silhouette (`hl-sil` / `hl-hi-plate`) with an inset inner ring (`1.2–1.8u`) for the recessed top crease (`hl-crease`).
2. **Single `hi` stroke accent (Rule 04)**:
   Elevate only the focal element to `hl-hi-plate` (plus optional subtle `--*-fill` tint beneath the stroke). Zero solid black slabs.
3. **Honest occlusion & open-path stroke rule (Rule 06)**:
   Paint back-to-front (`far` walls → interior parts → `near` opaque front wall); draw dashed alignment guides behind the plates they support. Use `.hl-sil` / `.hl-*-plate` **only** on closed (`Z`) faces—never pair them with `fill="none"` on open paths (CSS `fill` overrides the SVG attribute and destroys hollow 3D perspective); always use `.hl-edge-line` / `.hl-hi-line` / `.hl-lo-line` / `.hl-crease` for open outlines. Enforced automatically by `scripts/hairline-craft-rules.mjs`.
