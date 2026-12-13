<p align="right">
  <a href="./README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="vint-slides：极细线单文件 HTML 演示文稿与语义 WAAPI 动效">
</p>

<p align="center">
  <a href="./SKILL.md"><img src="https://img.shields.io/badge/Agent_Skill-vint--slides-2563EB?style=flat-square" alt="Agent Skill vint-slides"></a>
  <a href="./references/motion-recipes.md"><img src="https://img.shields.io/badge/motion-11_WAAPI_Recipes-059669?style=flat-square" alt="11 种 WAAPI 语义动效"></a>
  <a href="./references/slide-layouts.md"><img src="https://img.shields.io/badge/stage-1920x1080_Offline-18181B?style=flat-square" alt="1920x1080 单文件离线演示"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-52525B?style=flat-square" alt="MIT 许可证"></a>
</p>

一个**先审大纲再出图**、用于生成**单文件、离线可用、自带内容语义物理动效** HTML 演示文稿的 Agent Skill。延续 `vint-ui-design` 与 `vint-draw` 的**浅色优先极细线设计语言**，内置 16 套 MECE 逻辑拓扑图与 3D 等轴测图案引擎，零 npm 依赖、零构建工具，并提供本地无头 Chrome 量化验收与 16:9 矢量 PDF 导出。

## 效果预览

<table>
  <tr>
    <td width="50%"><img src="./assets/readme/showcase-cover.png" width="100%" alt="vint-slides 深色封面页与 3D 极细线图案"></td>
    <td width="50%"><img src="./assets/readme/showcase-pipeline.png" width="100%" alt="vint-slides 交互式分步流程页"></td>
  </tr>
</table>

## 核心特性

| 维度 | 规范与能力 | 文档入口 |
| :--- | :--- | :--- |
| **内容工程与大纲门禁** | 原始素材提炼、3 套叙事弧（`Keynote` / `SCQA` / `Technical Walkthrough`）、Action Title、PEE 屏上与讲稿分层，以及写 HTML 前强制大纲确认门禁 | [`references/content-storytelling.md`](./references/content-storytelling.md) |
| **极细线视觉体系** | 浅色优先（`#FFFFFF`）+ 深色节奏页（`#050505`），严格 `400/500` 双字重，纯白 `1px` 线框卡与无边框马卡龙卡互斥（禁灰底卡） | [`references/design-tokens.json`](./references/design-tokens.json) |
| **5 套原生版式 + 16 套 MECE 拓扑图** | 固定 `1920×1080` 等比缩放舞台（`S01`–`S05` 演示骨架 + `S06` 路由至 16 套 MECE 逻辑拓扑图与数据图表），并配纯 3D 投影原语（`hairline-kernel.mjs`）按需绘制 | [`references/slide-layouts.md`](./references/slide-layouts.md) · [`references/mece-topologies.md`](./references/mece-topologies.md) |
| **11 种语义动效配方** | 内联零依赖 WAAPI 引擎（`hero`、`split-mirror`、`stack-build`、`measure-up`、`bar-grow`、`pipeline` 分步高亮、`hairline-draw` SVG 描边绘制、`matrix-wave`、`quote-beat`、`media-settle`、`cascade`）+ 跨页 `data-morph-id` FLIP 变形 | [`references/motion-recipes.md`](./references/motion-recipes.md) |
| **分片组装与量化验收** | 只需编写轻量的 `slides/s01.html..sNN.html` 分片，脚本一键打包单文件 `index.html`，自动检测溢出/字重/安全线并导出矢量 PDF | [`scripts/build-deck.mjs`](./scripts/build-deck.mjs) · [`scripts/verify-slides.mjs`](./scripts/verify-slides.mjs) |

## 快速开始

安装 Skill：

```bash
npx skills add VintLin/vint-slides
```

构建、验收并导出内置示例演示文稿：

```bash
node scripts/build-deck.mjs examples/demo-deck
node scripts/verify-slides.mjs examples/demo-deck/dist/index.html --strict
node scripts/export-pdf.mjs examples/demo-deck/dist/index.html
```

直接在浏览器打开 `examples/demo-deck/dist/index.html`（`←/→` 翻页，`Space` 在 `pipeline` 页逐步推进，`G` 概览网格，`N` 演讲备注，`T` 主题切换，`B` 低功耗模式，`R` 重播当前页动效）。

## 目录与文档

- [`SKILL.md`](./SKILL.md) — 5 步标准工作流（含大纲确认门禁）与核心铁律
- [`references/content-storytelling.md`](./references/content-storytelling.md) — 叙事弧模板、Action Title、PEE 屏上与讲稿分层、反 AI 套话清单与大纲门禁模板
- [`references/design-tokens.json`](./references/design-tokens.json) — 双主题色板、投影字号与动效 SSOT
- [`references/slide-layouts.md`](./references/slide-layouts.md) — 5 套原生演示页骨架（`S01`–`S05`）+ `S06` 逻辑拓扑路由
- [`references/mece-topologies.md`](./references/mece-topologies.md) — 16 套标准 MECE 逻辑拓扑图（同步自 `vint-design-core`）
- [`references/data-charts.md`](./references/data-charts.md) — 量化数据图表与对比页视觉语法
- [`references/hairline-craft.md`](./references/hairline-craft.md) — 3-Track 视觉分工、3D 极细线概念门禁与视觉自查
- [`references/motion-recipes.md`](./references/motion-recipes.md) — 11 种语义动效配方与 `data-morph-id` 协议
- [`references/presenter-and-export.md`](./references/presenter-and-export.md) — 快捷键、演讲备注与矢量 PDF 导出
- [`references/qa-checklist.md`](./references/qa-checklist.md) — 10 条二元发布门禁

## Star History

<a href="https://www.star-history.com/#VintLin/vint-slides&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=VintLin/vint-slides&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=VintLin/vint-slides&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=VintLin/vint-slides&type=Date" />
 </picture>
</a>

## 许可证

[MIT](./LICENSE)
