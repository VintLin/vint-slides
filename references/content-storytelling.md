# Slide Content Engineering & Storytelling

A presentation deck is a **visual aid for a spoken narrative**, not a compressed document dump. Most of the talk is **spoken**, not projected—put minimal phrase tags and clear diagrams on screen, keep **one visual structure per slide**, and move all explanatory prose into speaker notes before writing a single line of HTML.

---

## 1. Raw Source Distillation Protocol (Input → Story Brief)

Before structuring slides, inspect the raw input and strip out document bloat:

| Source Type | What to Extract | What to Discard from Slides |
| :--- | :--- | :--- |
| **Long Doc / RFC / PRD** | Core thesis, central tension/trade-off, 3–4 supporting pillars, verified metrics | Background history, exhaustive edge cases, appendix parameter tables |
| **Scattered Notes / Transcript** | Cluster into 3–5 MECE buckets → promote the highest-leverage insight per bucket | Chronological ramble, duplicate anecdotes, tentative tangents |
| **Codebase / Product Repo** | User outcome first, real proof (screenshots/CLI/metrics), 1 simplified architecture flow | Directory trees, internal schema versions, boilerplate |

### Mandatory Source Diagram, Topology & Weight Audit
Before drafting any outline, **inspect every diagram, SVG, chart, or screenshot referenced inside the source document or repo, AND measure section weights**:
1. **Preserve backbone diagrams**: If the source contains a decision tree, branching flowchart, or core mechanism diagram, treat it as a **must-have slide**—never skip it or replace it with generic bullet cards.
2. **Preserve native topology (Anti-Shoehorn Rule)**: Keep the source's true logical shape. A decision tree stays a branching decision tree; a 5-step workflow stays 5 steps; a 2-way contrast stays a 2-way contrast. **Never** warp a 5-step process into a 3-layer stack or pad a 2-point insight into 4 symmetric rows just to fill a layout box.
3. **Proportional slide budgeting (详略得当 · No Flat Heading Slicing)**: Never slice a long article 1:1 by `H2/H3` heading count. Measure each section's real weight (line share + diagram/mechanism count) and allocate slides proportionally:
   - **Must get its own slide (详)**: Every standalone multi-step mechanism/flowchart (e.g., RAG 5-step, Function Calling 6-step, MCP 5-step), major comparison, or memorable core analogy gets its own dedicated slide—never cram two complete flows onto one page.
   - **Must merge or move to notes (略)**: Short transitional subsections (< ~10 lines, zero independent diagram/data) must **not** occupy a full slide—fold them into the adjacent slide's verbal intro or `notes`.

### 3-Line Story Brief (Layout-Blind Anchor Before Outlining)
1. **Audience & Stakes**: Who is in the room, what do they currently understand, and what decision or shift should follow? *(Narrow from topic → "who + what concrete takeaway".)*
2. **Entry Point & One-Sentence Core Thesis**: Which concrete tension brings the audience in on Slide 1, and what is the deck's single unifying claim (≤ 25 Chinese chars / ≤ 18 English words)?
3. **Backbone Diagrams & Evidence Chain**: Which native diagrams/flowcharts and 3–4 verifiable proofs carry the argument? *(Do NOT pick `S01`–`S06`, MECE slugs, or 3D widgets here.)*

### Ask Occasion, Never Jargon
When scope is missing, **do not ask users to pick between "speaker mode" and "reading mode"**. Ask **where the deck will be used** and **how long the slot is** (max 3 questions, 1 round total), then map internally:
- **Live talk / keynote / demo / video backdrop** → `density: "speaker"`
- **Async handout / RFC review / executive memo / courseware** → `density: "reading"`
- **Time budget**: Target **≤ 90%** of the live slot (leave ≥ 10% buffer for pauses/Q&A; rough guide: 15 min ≈ 8–10 slides, 30 min ≈ 15–18 slides).

---

## 2. Three Canonical Narrative Arcs

Pick one arc that matches the occasion, then adapt its beat sequence:

| Arc | Best For | Canonical Beat Sequence | Typical Length |
| :--- | :--- | :--- | :--- |
| **Keynote** | Product launches, public talks, demo days | **Hook / Tension** → **Paradigm Shift** → **Core Thesis** → **3 Pillars + Live Proof** → **Impact / Metrics** → **Memorable Close** | 8–12 slides |
| **SCQA** | Executive reports, proposals, decision reviews | **S**ituation (Shared Context) → **C**omplication (Bottleneck / Cost) → **Q**uestion (Decision Framing) → **A**nswer (Recommendation + Evidence + Trade-offs + Next Steps) | 6–10 slides |
| **Technical Walkthrough** | Architecture reviews, engineering talks, postmortems | **Problem & Constraints** → **System Mental Model** → **Mechanism Deep-Dive** (`pipeline` / `stack`) → **Benchmarks & Trade-offs** → **Lessons / Roadmap** | 8–14 slides |

### Native Structure First (Information Type → Visual Carrier in Step 2)
Do **not** bind beats to visual layouts during Step 1. After the user approves the pure-content outline, Step 2 routes each slide strictly by its **information type**:
- **Cover / Divider / Editorial Thesis / Quantitative Metrics / Real Media** → Native presentation archetypes `S01`–`S05` ([`slide-layouts.md`](slide-layouts.md)).
- **Decision trees / N-step flows / Architectures / Comparisons / Loops / Matrices** → `S06` MECE Topology Stage routed 1:1 to [`mece-topologies.md`](mece-topologies.md) (render the exact native topology—never compress 5 steps into 3 cards).
- **Tables / Conclusions / Roadmaps** → Clean open-canvas typography & hairline dividers; never force decorative graphics or cards onto every slide.

---

## 3. Action Title & One-Thesis-Per-Slide Rules

1. **One-Thesis-Per-Slide**: Every slide proves **one claim**. If a slide tries to argue two unrelated points or "also mention…", split it into two slides.
2. **Action Titles on Content Slides**: State the **conclusion**, not the topic label. *(Exception: `S01` Cover and `S02` Chapter Dividers use short iconic titles.)*
   - **`speaker` mode**: Crisp claim ≤ 12 Chinese chars (or ≤ 8 English words).
   - **`reading` mode**: Self-contained conclusion sentence 12–24 Chinese chars (or ≤ 14 English words).
3. **Lock Headlines Last**: Finalize the exact wording of each Action Title *after* the slide's evidence and structure are clear, so titles reflect what the slide actually proves rather than empty slogans.
4. **Headline-Only Read Test**: Read every slide's Action Title from Slide 1 to Slide N without looking at body copy—it must form a complete, coherent argument on its own.

| Avoid (Topic Label) | Prefer (Action Title) |
| :--- | :--- |
| "System Architecture" / "系统架构" | "Single-file assembly removes all runtime dependencies" / "单文件打包彻底消除运行时依赖" |
| "Q3 Performance Metrics" / "三季度性能数据" | "Cold-start latency dropped 64% after switching to WAAPI" / "切换至 WAAPI 后冷启动延迟下降 64%" |
| "Workflow Overview" / "工作流概览" | "Four automated gates catch layout bugs before export" / "四道自动化门禁在导出前拦截全部排版缺陷" |

---

## 4. Visual-Aid Discipline: On-Slide Copy vs. Speaker Notes

Every slide follows **P + E on screen, Explain + Transition in notes** (Point → Evidence → Explain). In `speaker` mode, slides are a **3-second scannable visual cue**, never a teleprompter:

| Layer | On-Slide (`slides/sNN.html`) | Speaker Notes (`deck.json` → `notes.sNN`) |
| :--- | :--- | :--- |
| **Job** | **Point** (Action Title) + **Visual Proof** (diagram, flow, contrast, metric, real screenshot) | **Explain** (full reasoning, context, examples, caveats) + **Transition** (why the next slide follows) |
| **Hard `speaker` Budget** | **≤ 60 CN chars / ≤ 35 EN words** total body copy per slide (excluding headline); **4–10 char phrase tags** (`句转词`, zero `。` prose sentences) | **3–5 crisp spoken cue bullets** (not a verbatim script unless requested) + 1 explicit transition hook |
| **Structure Cap** | **One visual structure per slide**—never stack two distinct structures (e.g., a 5×4 table + a 3-step loop) on one canvas; split into 2 lighter slides | Carry the verbal bridge connecting the two slides |
| **Forbidden** | Full subject-verb-object sentences, spoken paragraphs, transition phrases ("Next we'll see…"), stage cues ("pause 2s") | Copying slide labels verbatim, or inventing unprovided live facts/timings |

### `vint-draw` Visual Grammar for `S06` Topology Slides
Never disguise a wall of text inside tall white HTML boxes as a "diagram." When drawing flowcharts, decision trees, or step pipelines, follow `vint-draw` grammar directly:
- **Solid accent pill** (`--blue-solid`) for entry/main anchor; **borderless macaron fills** (`--*-fill`, `stroke="none"`) for branches/nodes (zero box-in-box nesting).
- **Directed connectors** with explicit `marker-end` arrowheads and semantic dashed/solid paths showing true flow and convergence.
- **Compact hairline micro-icons** inside step nodes paired with 4–10 char labels (`AI 导览 → 结构笔记`, `拟书单 · 筛掉跑题书籍`) instead of multi-line prose explanations.

### Copy Anti-Slop Blacklist (Never Print On-Slide)
- **Internal engineering jargon / code tokens** (unless the audience is explicitly reviewing code): avoid `Vanilla HTML`, `:root`, `data-img`, `schema v4` → rewrite as audience-facing outcomes ("opens offline in one file", "unified color tokens").
- **Internal workflow / experiment labels**: zero `Option A`, `Preview`, `Draft`, `V2 regression`, `audience: ...`, or `｜` title dividers.
- **AI default clichés**: ban `"Bottom Line:"`, `"delve"`, `"foster"`, `"leverage"`, `"It's worth noting"`, mechanical `"X, not Y"` antithesis spam, and hype adjectives (`revolutionary`, `seamless`, `game-changing`).
- **Zero kicker / title duplication**: `.vs-kicker` states the stable section or stage (`02 · ANALYTICAL READING`), while the headline states the slide's conclusion—never repeat or translate the same phrase across chrome, kicker, and title.
- **Stage directions**: move `"pause 2s"`, `"demo cue"`, `"Q&A"` strictly into `deck.json` `notes`.

---

## 5. Pacing Map & Four-Action Simplification Check

Manage cognitive load across the deck—high element interactivity breaks comprehension faster than word count:

- **Theme & Density Breathing**: Follow dense diagram/table slides (`light`) with natural breathing beats (`dark` Cover, Chapter, or Closing) when pacing calls for it—never invent an empty quote slide solely to break up a light run.
- **3-Track Visual Priority**: Lead with **Track B** (`vint-draw` labeled semantic diagrams) for flowcharts, decision trees, and mechanisms; use **Track C** (open-canvas typography, data, real media) for concise claims and tables; use **Track A** (live 3D hairline figures) strictly **0–2 times** only when a concrete physical metaphor clarifies the topic.
- **Cross-Slide Continuity**: Mark 1–3 shared anchors with `morph` in the outline where visual continuity bridges adjacent slides.

### Pre-Approval Simplification Check (Delete / Organize / Hide / Transfer)
Before presenting the outline for user approval, run one subtraction pass:
1. **Delete**: Cut filler setup slides, redundant subtitles, and decorative visuals that add zero proof.
2. **Organize / Segment**: Split any slide carrying two theses; route multi-step explanations to `linear-steps` / `orchestration-loop` with `pipeline` step-throughs.
3. **Transfer**: Move background caveats, anecdotes, and pacing cues out of slide copy into `Speaker Notes`.
4. **Blind Test**: If you hide the headline, does the planned visual/layout still telegraph the slide's structure?

---

## 6. Hard Outline Approval Gate Template (Layout-Blind)

Output this **pure-content** structure in Step 1 (zero `S01`–`S06`, MECE slug, `Track`, or `Recipe` jargon) and **stop for user confirmation** before creating `deck.json` or any `slides/sNN.html`:

```markdown
### Story Brief
- **Audience & Goal**: <who is watching + what decision/takeaway>
- **Arc & Mode**: `<Keynote | SCQA | Technical Walkthrough>` · `<speaker | reading>` · `<N>` slides (est. `<M>` min ≤ 90% slot)
- **Core Thesis**: <1-sentence unifying claim>
- **Section Budget Check** *(for long-doc sources)*: `Part 1 (21% src → 3 slides) · Part 2 (22% → 3) · Part 3 (17% → 2) · Part 4 (37% → 4)`

### Slide-by-Slide Content Outline (Awaiting Approval)

| # | Purpose (Why This Slide Exists) | Action Title (On-Slide) | Core Proof / Native Topology | Speaker Notes & Transition |
| :-: | :--- | :--- | :--- | :--- |
| 01 | Hook the core tension | <short iconic title> | <opening contrast / hook> | <opening cue> → *Next: the global map* |
| 02 | Give the global decision map | <Action Title> | <backbone decision tree from source> | <walkthrough cue> → *Next: why default fails* |
| ... | ... | ... | ... | ... |
```
