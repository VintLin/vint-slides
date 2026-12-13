# QA Release Gates (10 Binary Checks)

Run `node scripts/verify-slides.mjs <dist/index.html> --strict` and inspect every gate below. All 10 must pass before delivery.

1. **Zero 1920×1080 overflow**: No slide exceeds `1920px` width or `1080px` height (`scrollWidth <= 1920`, `scrollHeight <= 1080`), and no text overflows its parent card.
2. **Nav-safe clearance**: All visible content stays above `y = 1008px` (`72px` bottom margin reserved for floating controls).
3. **2-weight typography cap**: Zero elements compute `font-weight >= 600`; all `DM Mono` text computes `font-weight === 400`.
4. **No heavy shadows or nested cards**: Zero cards nested inside cards; no heavy drop shadows on surfaces.
5. **Fill/stroke mutual exclusion**: Tinted macaron cards have `border: none`; bordered cards use neutral `--surface` / `--surface-subtle`.
6. **Semantic motion diversity**: Every slide declares `data-recipe`; adjacent slides do not repeat the same recipe unnecessarily, and at least one non-`cascade` recipe is used in any deck ≥ 4 slides.
7. **Offline & fail-open safety**: Single-file HTML has zero external JS/CSS dependencies blocking `file://` playback; `?capture=1` and `prefers-reduced-motion` render 100% visible content.
8. **Theme rhythm & contrast**: Light-first default with intentional Dark contrast slides (≤ 3 consecutive same-theme slides for decks ≥ 6 slides); text contrast passes WCAG AA (`≥ 4.5:1` body, `≥ 3:1` display).
9. **Balanced whitespace**: Neither overcrowded (overflow/collision) nor barren (content bounding box < 15% of stage height on content slides, excluding intentional `L01`/`L02`/`L11` hero/quote slides).
10. **Clean audience-facing copy & narrative discipline**: Content slides follow Action Title + One-Thesis-Per-Slide discipline; zero meta-labels (`Option A`, `Preview`, template slugs), zero AI clichés or internal jargon, zero UI emojis, zero speaker cues leaked onto slides, and honest `data-media-slot` placeholders instead of fabricated UIs.
