# Navigation, Presenter Notes & Export

## Built-in Deck Controls

Every built `index.html` includes a zero-dependency controller with an auto-hiding bottom-right pill (`1800ms` idle fade) and full keyboard/touch navigation:

| Input | Action |
| :--- | :--- |
| `→` / `Space` / `PageDown` | Advance pipeline step (if active), else next slide |
| `←` / `PageUp` | Previous slide |
| `Home` / `End` | Jump to first / last slide |
| `G` or `Esc` | Toggle slide overview grid (click any thumbnail to jump) |
| `N` | Toggle floating speaker notes drawer (shows `data-notes` or `notes` from `deck.json`) |
| `T` | Toggle global theme override (`auto` / `light` / `dark`) |
| `B` | Toggle Low-Power mode (cancels all WAAPI animations, instant transitions) |
| `R` | Replay current slide's entrance recipe |
| Swipe Left / Right | Mobile / touch navigation |

## URL Parameters & Deterministic Capture

- `#3`: Opens directly on slide 3 (`history.replaceState` keeps hash in sync as you navigate).
- `?slide=3&capture=1`: Activates `body.capture-mode`—disables all transitions, hides floating chrome, reveals all `[data-anim]` and `pipeline` steps immediately, and snaps to slide 3 at native `1920×1080`. Used by `scripts/verify-slides.mjs`.

## Vector PDF Export (`scripts/export-pdf.mjs`)

Built decks include `@media print` rules (`@page { size: 1920px 1080px; margin: 0; }`) that stack every slide at exact `1920×1080` with selectable vector text and crisp SVG lines.

Run:

```bash
node scripts/export-pdf.mjs <path/to/index.html> [out.pdf]
```

This invokes local headless Chrome (`--headless=new --print-to-pdf --no-pdf-header-footer`) with zero npm dependencies. You can also export directly from Chrome via `Cmd+P` → Save as PDF (enable *Background graphics*).

## Speaker Notes Authoring

Provide concise talking cues either in `deck.json`:

```json
{
  "notes": {
    "s01": "Open with the core tension: why AI decks look generic.",
    "s02": "Pause 2 seconds on the 3 numbers before advancing."
  }
}
```

or via `data-notes="..."` on the `<section class="slide">`. Never place speaker cues ("pause here", "say next") on the visible slide surface.
