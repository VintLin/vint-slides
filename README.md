<p align="right">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="vint-slides: light-first hairline HTML presentations with semantic WAAPI motion">
</p>

<p align="center">
  <a href="./SKILL.md"><img src="https://img.shields.io/badge/Agent_Skill-vint--slides-2563EB?style=flat-square" alt="Agent Skill vint-slides"></a>
  <a href="./references/motion-recipes.md"><img src="https://img.shields.io/badge/motion-11_WAAPI_Recipes-059669?style=flat-square" alt="11 WAAPI Motion Recipes"></a>
  <a href="./references/slide-layouts.md"><img src="https://img.shields.io/badge/stage-1920x1080_Offline-18181B?style=flat-square" alt="1920x1080 Offline HTML"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-52525B?style=flat-square" alt="MIT License"></a>
</p>

An agent skill for building **single-file, offline-ready HTML presentation decks** with **outline-gated storytelling**, restrained **Vint Hairline** aesthetics, **16 MECE diagram topologies**, optional `vint-draw` 3D isometric motifs, and **11 content-semantic WAAPI motion recipes**—zero npm dependencies, zero bundlers, and automated headless Chrome verification.

## Showcase

<table>
  <tr>
    <td width="50%"><img src="./assets/readme/showcase-cover.png" width="100%" alt="vint-slides dark landing cover with 3D hairline hub motif"></td>
    <td width="50%"><img src="./assets/readme/showcase-pipeline.png" width="100%" alt="vint-slides interactive step-through pipeline slide"></td>
  </tr>
</table>

## Features

| Pillar | What It Enforces | Source |
| :--- | :--- | :--- |
| **Content Engineering & Outline Gate** | Raw-source distillation, 3 narrative arcs (`Keynote` / `SCQA` / `Technical Walkthrough`), Action Titles, PEE separation (on-slide proof vs. speaker notes), and a Hard Outline Approval Gate before coding HTML | [`references/content-storytelling.md`](./references/content-storytelling.md) |
| **Hairline Visual System** | Light-first (`#FFFFFF`) + Dark (`#050505`) rhythm, strict `400/500` 2-weight cap, pure `--surface` bordered cards vs borderless macaron tints (zero gray-filled cards) | [`references/design-tokens.json`](./references/design-tokens.json) |
| **5 Native Slides + 16 MECE Topologies** | Fixed `1920×1080` uniformly scaled stage (`S01`–`S05` native presentation layouts + `S06` routing to 16 MECE diagram topologies & data charts) paired with pure 3D isometric primitives (`hairline-kernel.mjs`) | [`references/slide-layouts.md`](./references/slide-layouts.md) · [`references/mece-topologies.md`](./references/mece-topologies.md) |
| **11 Semantic Motion Recipes** | Inline zero-dep WAAPI runtime (`hero`, `split-mirror`, `stack-build`, `measure-up`, `bar-grow`, `pipeline`, `hairline-draw`, `matrix-wave`, `quote-beat`, `media-settle`, `cascade`) + `data-morph-id` FLIP | [`references/motion-recipes.md`](./references/motion-recipes.md) |
| **Fragment Assembly & QA** | Author compact `slides/s01.html..sNN.html` fragments, assemble into one `index.html`, verify geometry/weights/overflow via local Chrome, export 16:9 vector PDF | [`scripts/build-deck.mjs`](./scripts/build-deck.mjs) · [`scripts/verify-slides.mjs`](./scripts/verify-slides.mjs) |

## Quick Start

Install via CLI:

```bash
npx skills add VintLin/vint-slides
```

Build, verify, and export the included showcase demo:

```bash
node scripts/build-deck.mjs examples/demo-deck
node scripts/verify-slides.mjs examples/demo-deck/dist/index.html --strict
node scripts/export-pdf.mjs examples/demo-deck/dist/index.html
```

Open `examples/demo-deck/dist/index.html` directly in any browser (`←/→` navigate, `Space` advances `pipeline` steps, `G` overview grid, `N` speaker notes, `T` theme override, `B` low-power mode, `R` replay animation).

## Architecture & Docs

- [`SKILL.md`](./SKILL.md) — Compact 5-step agent workflow (with Hard Outline Approval Gate) and invariants
- [`references/content-storytelling.md`](./references/content-storytelling.md) — Narrative arcs, Action Titles, PEE on-slide vs. speaker-notes separation, and outline gate template
- [`references/design-tokens.json`](./references/design-tokens.json) — Machine-readable Light/Dark palette, typography, and motion SSOT
- [`references/slide-layouts.md`](./references/slide-layouts.md) — 5 native presentation slides (`S01`–`S05`) + `S06` visual topology router
- [`references/mece-topologies.md`](./references/mece-topologies.md) — 16 canonical MECE diagram topologies synced from `vint-design-core`
- [`references/data-charts.md`](./references/data-charts.md) — Quantitative data-chart grammar for KPI & comparison slides
- [`references/hairline-craft.md`](./references/hairline-craft.md) — 3-Track visual split, bespoke 3D hairline concept gate, and visual self-audit
- [`references/motion-recipes.md`](./references/motion-recipes.md) — Semantic WAAPI recipes and `data-morph-id` protocol
- [`references/presenter-and-export.md`](./references/presenter-and-export.md) — Controls, speaker notes, and vector PDF export
- [`references/qa-checklist.md`](./references/qa-checklist.md) — 10 binary pass/fail release gates

## Star History

<a href="https://www.star-history.com/#VintLin/vint-slides&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=VintLin/vint-slides&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=VintLin/vint-slides&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=VintLin/vint-slides&type=Date" />
 </picture>
</a>

## License

[MIT](./LICENSE)
