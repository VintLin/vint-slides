<!-- @generated from vint-design-core/rules/mece-topologies.md — DO NOT EDIT DIRECTLY. -->
<!-- Edit upstream in 010_vint-design-core and run: node ../010_vint-design-core/scripts/sync.mjs --sync -->
# 16 MECE Canonical Topologies (SSOT)

Shared information-topology router used by both **`vint-draw`** (960px static SVG figures) and **`vint-slides`** (1920×1080 Topology Stage slides with `data-anim="draw"` / `pipeline` motion).

## 1. Pyramid 4 Mother Dimensions (MECE)

Diagnose the content's logical relationship first, then pick the matching topology:

- **过程与流转（怎么动）**：`01` 线性步骤 · `02` 决策分流 · `05` 闭环编排 · `11` 时序泳道 · `12` 演进时间线 · `14` 状态机 · `15` 漏斗过滤
- **结构与组成（怎么拆/连）**：`03` 层级分类树 · `04` 角色交互扩展 · `07` 切分映射边界 · `09` 分层架构栈 · `13` 中心辐射拓扑 · `16` 金字塔权重
- **比较与取舍（怎么选）**：`06` 四象限对比 · `10` 范式对比（Before/After）
- **并列与归集（有哪些）**：`08` 要点卡片网格 / 痛点栈

## 2. The 16 Canonical Topologies

| # | Slug | 拓扑名称 | 适用逻辑关系 | 推荐动效（Slides） |
| :---: | :--- | :--- | :--- | :--- |
| **01** | `linear-steps` | **横向步骤图** | 3–5 步线性方法论、标准流程、阶段推进 | `pipeline` |
| **02** | `decision-flowchart` | **决策分流图** | YES/NO 判断门、旁路拦截与多出口路由 | `hairline-draw` |
| **03** | `taxonomy-tree` | **层级分类树** | 2–3 层 MECE 归类拆解、知识体系树 | `hairline-draw` |
| **04** | `role-interaction` | **角色交互与 T 型扩展** | 三角色请求响应、外挂检索/协议栈、系列图增量高亮 | `hairline-draw` |
| **05** | `orchestration-loop` | **容器闭环编排** | Agent 思考-行动-观察循环、反馈控制回路 | `pipeline` |
| **06** | `quadrant-matrix` | **四象限对比** | 双正交问句维度对比 4 种方案适用边界 | `matrix-wave` |
| **07** | `split-boundary` | **切分映射与边界** | 输入切分、哈希/编码映射、固定容量窗口截断 | `hairline-draw` |
| **08** | `card-grid-stack` | **要点网格 / 痛点栈** | 并列 4 类策略（2×2）或 3–4 条痛点（1×3 纵列） | `cascade` |
| **09** | `layered-stack` | **分层架构 / 协议栈** | 系统分层抽象、协议栈拆解与右侧贯穿式护栏轨道 | `stack-build` |
| **10** | `before-after` | **对比演进 / 范式切换** | Before / After 新旧范式界面与工作流对照 | `split-mirror` |
| **11** | `sequence-swimlane` | **时序泳道图** | 多角色按时间先后顺序的请求、工具调用与异步回调 | `pipeline` |
| **12** | `timeline-evolution` | **演进时间线 / 里程碑** | 技术演进主线、架构代际升级与阶段性里程碑 | `pipeline` |
| **13** | `hub-spoke` | **中心辐射 / 多节点拓扑** | 1 对多星型调度、多 Agent 协作、插件/协议生态 | `hairline-draw` |
| **14** | `state-machine` | **状态机 / 生命周期** | 离散状态与条件迁移、打回返工与回滚流转 | `hairline-draw` |
| **15** | `funnel-pipeline` | **漏斗 / 逐级过滤管道** | 候选集逐级收敛筛选（召回 → 粗排 → 精排 → 注入） | `pipeline` |
| **16** | `pyramid-rings` | **金字塔权重模型** | 底座宽、顶层尖的层级资源投入与权重比例 | `stack-build` |

## 3. Composition & Diff-Highlighting Rules

1. **Form follows topology**: Never force a 5-step pipeline, decision tree, or feedback loop into generic 3-column cards. Pick the exact topology above (or compose two vertically, keeping ≤ 5 core visual blocks).
2. **Series Diff Highlighting**: When stepping through an evolving architecture across multiple figures or consecutive slides (e.g., LLM → RAG → Tool Use → MCP), freeze the neutral backbone coordinates and highlight **only the newly added delta** with a single macaron accent (`blue` retrieval/knowledge, `amber` tool/action, `emerald` protocol/loop, `rose` guard/pain, `violet` orchestration).
3. **Neutral majority**: Keep ≥ 70% of the diagram neutral (`--surface` + `1px` `--line-strong` / `--hl-*`); reserve macaron fills and `--marker` (`#FFD43B`) strictly for focal nodes.
