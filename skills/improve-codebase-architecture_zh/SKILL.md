---
name: improve-codebase-architecture_zh
description: "[中文] 扫描代码库寻找模块深化与架构改进机会，生成可视化 HTML 报告，并针对你选中的方向展开追问打磨。"
disable-model-invocation: true
---

# 改进代码库架构（Improve Codebase Architecture）

挖掘代码库中的架构摩擦，并提出**深化机会（deepening opportunities）**：即把浅模块（shallow modules）重构为深模块（deep modules）的方案。目标是提升可测试性（testability）与 AI 可导航性（AI-navigability）。

本命令*以项目的领域模型为基础*，并建立在一套共享的设计词汇之上：

- 读取同级目录下的 [`../codebase-design_zh/SKILL.md`](../codebase-design_zh/SKILL.md)，遵循 `codebase-design_zh` 技能中的架构词汇（**module（模块）**、**interface（接口）**、**depth（深度）**、**seam（接缝）**、**adapter（适配器）**、**leverage（杠杆率）**、**locality（局部性）**）及其核心原则（删除测试、“接口即测试面”、“一个适配器 = 假想接缝，两个适配器 = 真实接缝”）。在每一条建议中都必须精确使用这些术语，不要漂移成“组件（component）”、“服务（service）”、“API”或“边界（boundary）”。
- `GLOSSARY.md` 中的领域语言为良好的接缝提供命名依据；`docs/adr/` 中的 ADR 记录了已拍板的架构决策，本命令不应反复翻旧账。

## 执行流程

### 1. 探索代码库

**扫描前先界定范围：遵循 YAGNI。** 深化模块的价值在于让*未来*对它的修改更轻松，因此应把更多权重放在近期频繁变动的代码区域。动眼扫描之前，先决定*看哪里*：

- 如果用户已经指定了方向（某个模块、某个子系统或某个痛点），直接采纳，跳过下方的推断步骤。
- 否则，向前回溯相当长一段提交历史（`git log --oneline`），找出代码库的热点区域——那些反复出现的文件与目录——优先让这些路径牵引你的注意力。如果改动非常分散、没有明显热点，再逐步扩大扫描范围。

先阅读项目的领域术语表（`GLOSSARY.md`）以及你即将触及区域的相关 ADR。

随后启动一个拥有全新上下文窗口的子代理来遍历代码库。不要套用僵化的启发式清单；以自然探索的方式走读代码，记录你在哪些地方感受到了摩擦：

- 理解一个概念时，哪些地方不得不在大量零碎小模块之间来回跳转？
- 哪些模块过于**浅薄（shallow）**，其接口复杂度几乎与实现本身不相上下？
- 哪些地方仅仅为了方便单测而抽离出一堆纯函数，但真正的 Bug 却藏在它们的调用方式里（缺乏**局部性**）？
- 哪些紧耦合的模块在接缝处发生了泄漏？
- 代码库中哪些部分缺乏测试，或通过其当前接口极难测试？

对你怀疑是浅模块的对象做一次**删除测试（deletion test）**：如果把它删掉，复杂度是会集中收拢，还是只是换个地方挪走？答案是“是的，会集中收拢”，正是你要找的信号。

### 2. 以 HTML 报告呈现候选方案

在操作系统的临时目录中写入一份自包含（self-contained）的 HTML 文件，确保不会把任何文件污染进代码仓库。从 `$TMPDIR` 解析临时目录，若未设置则回退到 `/tmp`（Windows 下为 `%TEMP%`），并写入 `<tmpdir>/architecture-review-<timestamp>.html`，保证每次运行都生成独立的新文件。为用户自动打开该文件（Linux 使用 `xdg-open <path>`，macOS 使用 `open <path>`，Windows 使用 `start <path>`），并告知他们该文件的绝对路径。

报告使用 **Tailwind（CDN 引入）** 负责布局与样式，使用 **Mermaid（CDN 引入）** 绘制适合以图/流/时序可靠呈现结构的图表。将 Mermaid 与手工编写的 CSS/SVG 视觉元素结合使用：当关系呈图状结构（调用图、依赖关系、时序交互）时使用 Mermaid；当你想呈现更具编辑感/图解感的效果（体量对比图、剖面分层图、折叠收拢示意）时，使用手工构建的 div 与内联 SVG。每个候选方案都必须配有一张**改造前 / 改造后（before/after）对比可视化图**。务必足够直观、富有视觉表现力。

为每个候选方案渲染一张卡片，包含：

- **涉及文件（Files）**：牵涉到哪些文件/模块
- **问题（Problem）**：当前架构为何造成摩擦
- **方案（Solution）**：用直白的语言描述将做出什么改变
- **收益（Benefits）**：从局部性（locality）与杠杆率（leverage）的角度解释收益，并说明测试将如何改善
- **改造前 / 改造后对比图（Before / After diagram）**：并排展示、量身定制，直观呈现浅薄现状与深化后的形态
- **推荐强度（Recommendation strength）**：从 `Strong`、`Worth exploring`、`Speculative` 中三选一，以徽章（badge）形式渲染

报告末尾附上一个 **首选推荐（Top recommendation）** 区块：指出你建议最先攻克哪个候选方案，并说明理由。

**领域概念使用 `GLOSSARY.md` 中的词汇，架构概念使用 `codebase-design_zh`（[`../codebase-design_zh/SKILL.md`](../codebase-design_zh/SKILL.md)）中的词汇。** 如果 `GLOSSARY.md` 定义了“Order”，就称它为“Order 接入模块（Order intake module）”，而不是“FooBarHandler”，也不要叫“Order 服务（Order service）”。

**ADR 冲突处理**：如果某个候选方案与现有 ADR 相悖，只有在摩擦真实且足够大、确实值得重审该 ADR 时才将其呈现出来。在卡片中清晰标注（例如加一条警告提示框：*“与 ADR-0007 冲突，但值得重新讨论，因为……”*）。不要把被 ADR 禁止的每一个理论重构点都列出来。

完整的 HTML 脚手架、图表模式及视觉样式规范请参阅 [HTML-REPORT.md](HTML-REPORT.md)。

此时**不要**提出具体接口设计。HTML 文件写入完成后，向用户发问：“你想先深入探讨其中哪一个方案？”

### 3. 深度追问循环（Grilling loop）

用户选定某个候选方案后，同时读取同级目录下的 [`../grilling_zh/SKILL.md`](../grilling_zh/SKILL.md) 与 [`../domain-modeling_zh/SKILL.md`](../domain-modeling_zh/SKILL.md)，并遵循 `grilling_zh` 和 `domain-modeling_zh` 的流程。陪用户逐层走完决策树：约束条件、依赖关系、深化后模块的形态、接缝背后隐藏什么、哪些测试应当保留。

随着决策逐步成型，以下副作用在对话中同步落地：

- **给深化后的模块起名时引入了 `GLOSSARY.md` 里尚未收录的概念？** 将该术语补充进 `GLOSSARY.md`。如果文件尚不存在，则按需延迟创建。
- **对话过程中把某个模糊术语梳理得更精准了？** 当场更新 `GLOSSARY.md`。
- **用户基于关键且不可妥协的理由否决了某个候选方案？** 主动提议记录为 ADR，措辞参考：*“要不要我把这条原因记成一篇 ADR，避免以后的架构评审再次提出同样建议？”* 仅当该理由对未来的代码探索者确实有价值、能防止重复踩坑时才提议；跳过临时性理由（“现在没空做”）和不言自明的理由。
- **想为深化后的模块探索多种备选接口方案？** 读取同级目录下的 [`../codebase-design_zh/SKILL.md`](../codebase-design_zh/SKILL.md)，运用 `codebase-design_zh` 中的「二次设计（design-it-twice）」并行子代理模式。
