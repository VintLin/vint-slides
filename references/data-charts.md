<!-- @generated from vint-design-core/rules/data-charts.md — DO NOT EDIT DIRECTLY. -->
<!-- Edit upstream in 010_vint-design-core and run: node ../010_vint-design-core/scripts/sync.mjs --sync -->
# 12 MECE Hairline Data Charts (SSOT)

Shared quantitative visualization system used by **`vint-draw`** (960px SVG figures) and **`vint-slides`** (`S04` Quantitative Metrics slides on a 1920×1080 stage). Zero external chart libraries required—all 12 charts are authored directly in clean inline SVG or HTML/CSS using `core-tokens.json` and `tabular-nums`.

## 1. Six MECE Mother Dimensions of Quantitative Data

Diagnose the quantitative relationship first, then pick the matching chart (`D01`–`D12`):

- **核心数值（Magnitude & Target）**：`D01` 核心 KPI 柱阵 · `D02` 粗环进度条
- **构成占比（Part-to-Whole）**：`D03` 极简饼图 · `D04` 100% 堆叠切分条
- **排名对比（Ranking & Delta）**：`D05` 横向排名/分组柱图 · `D06` 前后差值哑铃图
- **趋势归因（Trend & Attribution）**：`D07` 折线/面积趋势图 · `D08` 瀑布增减归因图
- **关系分布（Correlation & Multi-Axis）**：`D09` 散点/帕累托前沿 · `D10` 多维雷达能力图 · `D11` 二维热力矩阵
- **精确对照（Exact Lookup）**：`D12` 无竖线数据对比表

## 2. The 12 Canonical Data Charts (`D01`–`D12`)

| # | Slug | 图型名称 | 适用数据关系 | 推荐动效（Slides） | 关键工艺约束 |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **D01** | `kpi-strip` | **核心 KPI 柱阵** | 3–4 个北极星指标 + 同比/环比增量 | `measure-up` | `DM Mono` 大号 `tabular-nums`；仅 1 项焦点着马卡龙色 |
| **D02** | `bold-ring` | **粗环进度条** | 达成率、SLA、覆盖率、配额进度（单环或 3 环并列） | `hairline-draw` | **粗环描边**（`stroke-width ≈ 0.35–0.42 × r`，`butt` 平头端点，浅底轨 + 实色进度弧，中央 `DM Mono` 百分比） |
| **D03** | `pie-chart` | **极简饼图** | 3–5 项构成占比 | `cascade` | 扇区之间用 `2px` `--surface` 白缝切分，严禁 3D 倾斜/厚重阴影；右侧配齐整等宽数值图例 |
| **D04** | `stacked-strip` | **100% 堆叠切分条** | 单组或多组构成横向对比 | `bar-grow` | 水平圆角分段条 + 下方对齐百分比与中文标签 |
| **D05** | `bar-rank` | **横向排名 / 分组柱图** | 多方案排行、延迟预算、分组 Benchmark | `bar-grow` | 按降序排列；焦点行用马卡龙色，其余中性灰；尾部直标等宽数值 |
| **D06** | `delta-bridge` | **前后差值哑铃图** | 优化前 vs 优化后多指标跃迁对比 | `hairline-draw` | 空心圆 `Before` → 实心圆 `After` 连线，右侧直标 `-64%` 等差值 |
| **D07** | `trend-line` | **折线 / 面积趋势图** | 随时间演进曲线、收敛曲线、基线 vs 目标双线 | `hairline-draw` | 基线虚线、焦点实线 + 极淡填充面积（`8%` 透明），终点直标数值（去冗余图例盒） |
| **D08** | `waterfall` | **瀑布增减归因图** | 起点 ± 各项正负贡献 → 终点（延迟/成本/营收归因） | `measure-up` | 虚线阶梯连接，正向减负用 `emerald`、负向开销用 `rose`、起点中性、终点 `blue` |
| **D09** | `scatter-pareto` | **散点 / 帕累托前沿** | 双变量权衡（质量 vs 成本、精度 vs 延迟） | `hairline-draw` | 虚线帕累托前沿曲线 + 焦点外圈光晕直标最优方案 |
| **D10** | `radar-profile` | **多维雷达能力图** | 5–6 维综合能力/方案画像对照 | `hairline-draw` | 3 层细线同心多边形；基线虚线轮廓，焦点半透马卡龙面 + 实线描边 |
| **D11** | `heatmap-matrix` | **二维热力矩阵** | 模型 × 评测集、时段 × 负载等二维色阶密度分布 | `matrix-wave` | 单一色相按透明度分阶（`6%`–`34%`），格内直标等宽数值 + 末列均值 |
| **D12** | `metric-table` | **无竖线数据对比表** | 多维度精确数值对照 | `matrix-wave` | 仅保留 `1px` 水平细线（零竖线），最多高亮 1 行焦点方案 |

## 3. Shared Hairline Chart Invariants

1. **Direct labeling over legends**: Place values directly on bar tips, line endpoints, ring centers, or aligned right-hand rails—avoid boxed floating legends whenever possible.
2. **Restrained color budget**: Keep ≥ 70% of axes, gridlines, and baseline series neutral; reserve 1 primary macaron accent (`blue` / `emerald`) for the focal metric (and `rose` only for regressions/costs).
3. **Typography**: Use `DM Mono` (`400`, `tabular-nums`) for all numeric values, percentages, and axis ticks; use Sans (`400`/`500`) for Chinese/English series labels. Never use `font-weight >= 600`.
4. **Honest scales**: Bar, tower, and waterfall baselines MUST start at `0`. Only trend lines and scatter plots may crop axes, and must show explicit axis ticks.
