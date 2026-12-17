# Motion Recipes & Choreography Protocol

`vint-slides` uses an **inline, zero-dependency Web Animations API (WAAPI)** runtime bundled directly into the built single-file `index.html`. It works 100% offline via `file://` with no CDN or external ESM imports.

## Motion Philosophy

1. **Restrained physicality**: Curves match `005_vint-ui-design` (`--ease-lift: cubic-bezier(0.22, 1, 0.36, 1)`). No spring overshoot, no bounce, no spinning gimmicks.
2. **Content-semantic recipes**: Never apply generic fade-up to every slide. Match each slide's `data-recipe` to its information structure.
3. **Mid-transition trigger**: Slide entrances trigger `320ms` into the `680ms` page transition so content settles seamlessly as the slide arrives.
4. **Fail-open progressive enhancement**:
   - Default CSS keeps `[data-anim]` at `opacity: 1`.
   - Only after runtime init adds `body.motion-ready` are unplayed `[data-anim]` nodes hidden.
   - `#overview` thumbnails, `body.low-power` (`B` key), `prefers-reduced-motion: reduce`, and `?capture=1` always snap immediately to final state (`opacity: 1`, `transform: none`).
5. **Never clobber CSS transforms**: Always animate elements that do not rely on inline centering `transform: translate(-50%, -50%)`, or wrap the centered element and animate the inner child.
6. **One drawing across states**: Keep one SVG/part mounted and evolve it between states—never crossfade two drawings of the same object. Move parts along world axes with `HL.shift()`, and recompute path data only when the shape itself changes.
7. **Assemble from the ground up**: The ground layer never moves. Every upper layer travels only downward onto the layer below, one layer per stage. Frame every layer at both its apart and landed position (`HL.fitBoxes`) so the assembled object lands centered.
8. **Time stages to the work**: When stages represent real work, assign durations by actual work volume rather than an even split. Use `references/design-tokens.json` motion tokens and preserve instant reduced-motion/capture end states.

---

## The 11 Semantic Recipes (`data-recipe="..."`)

| Recipe | Best Layouts | Required `data-anim` Hooks | Choreography |
| :--- | :--- | :--- | :--- |
| `hero` | `L01`, `L02`, `L12` | `rule`, `item` | Hairline rules draw (`scaleX: 0→1`, `transformOrigin: left`), then title/subtitle/meta rise `16px` with `130ms` ceremonial stagger. |
| `cascade` | `L03`, general | `item` | Sequential `translateY(16px → 0)` + `opacity(0 → 1)` with `90ms` stagger (`560ms`, `--ease-lift`). |
| `split-mirror` | `L04` | `item`, `left`, `vrule`, `right` | Header enters → `[data-anim="left"]` slides `x: -24px → 0` → center `[data-anim="vrule"]` draws `scaleY: 0 → 1` from top → `[data-anim="right"]` slides `x: 24px → 0`. |
| `stack-build` | `L05` | `item`, `stack-mid`, `stack-top`, `stack-bottom` | Center focal layer (`stack-mid`) expands `scaleY(0.9 → 1)` first; then `stack-top` pushes down (`y: -22 → 0`) while `stack-bottom` pushes up (`y: 22 → 0`). |
| `measure-up` | `L06` | `item`, `tower`, `kpi` | Vertical `[data-anim="tower"]` bars grow from `bottom center` (`scaleY: 0.04 → 1`, `680ms`), followed by `[data-anim="kpi"]` subtle pop (`scale: 0.94 → 1`). |
| `bar-grow` | `L07` | `item`, `bar`, `value` | Each `[data-anim="bar"]` grows `scaleX(0 → 1)` from `left center` (width already set via `--pct`), then `[data-anim="value"]` fades in `+160ms` later. |
| `pipeline` | `L08` | `item`, `step`, `arrow` | **Interactive step-through**: initializes all `[data-anim="step"]` and `[data-anim="arrow"]` at `opacity: 0.16`, immediately illuminates Step 1, and intercepts `→` / `Space` to illuminate each next step + connector before advancing to the next slide. |
| `hairline-draw` | `L09` | `item`, `draw`, `mark` | Measures SVG `getTotalLength()` on `[data-anim="draw"]` (`path`, `line`, `rect`, `circle`, `polyline`) and animates `strokeDashoffset` from `len → 0` (`760ms`, `65ms` stagger), plus `[data-anim="mark"]` marker wipe (`scaleX: 0 → 1`). |
| `matrix-wave` | `L10` | `item`, `cell` | Reads `data-row` and `data-col` on `[data-anim="cell"]` (falls back to DOM index) and staggers in a diagonal wave: `delay = (row + col) * 60ms`. |
| `quote-beat` | `L11` | `item`, `line`, `mark` | Reveals `[data-anim="line"]` sentences at a deliberate `420ms` beat (`opacity: 0.2 → 1`, `y: 10 → 0`), then sweeps `[data-anim="mark"]` (`#FFD43B`) across the key phrase. |
| `media-settle` | `L12` | `item`, `media` | Subtle Ken Burns settle on `[data-anim="media"]` (`scale: 1.035 → 1`, `opacity: 0 → 1`, `820ms`) while captions cascade beside it. |

---

## Cross-Slide Morph (`data-morph-id`)

To smoothly morph a shared anchor (e.g., a section title, KPI number, or icon container) between adjacent slides `N` and `N+1`:

1. Add the same `data-morph-id="unique-key"` to 1–3 elements on both adjacent slides.
2. Never put `data-morph-id` on multi-line body paragraphs or elements with different aspect ratios that distort text.
3. On forward/backward navigation, the runtime computes both elements' viewport rects, applies an inverted `translate + scale` FLIP transform to the incoming element, and eases it to identity over `580ms` (`--ease-lift`).
4. In `body.low-power`, `prefers-reduced-motion`, or `?capture=1`, Morph is bypassed cleanly.

---

## Ambient Dot Grid & Marker Highlight

- **Ambient Grid**: Add `data-bg-grid="true"` on a slide to render the subtle `--grid-dot` (`24px` pitch) architectural background. It is pure CSS (0% GPU shader overhead) and gently shifts via subtle opacity transition on slide enter.
- **Marker Highlight**: Wrap 2–5 key words in `<mark class="vs-mark" data-anim="mark">key phrase</mark>`. In `hairline-draw`, `quote-beat`, or any recipe, the runtime animates its `--marker` (`#FFD43B`) background sweep (`700ms ease-out`).
