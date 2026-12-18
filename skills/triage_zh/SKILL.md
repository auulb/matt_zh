---
name: triage_zh
description: "[中文] 将 Issue 和外部 PR 按分诊状态机推进：完成分类、验证、必要时追问，并编写可直接交给 Agent 执行的任务简报。"
disable-model-invocation: true
---

# 问题分诊（Triage）

按一套精简的分诊角色状态机，推进项目 issue tracker 上的 Issue。

如果当前仓库将外部 Pull Request 也纳入需求入口（详见 issue-tracker 配置），分诊流程同样适用于它们：**PR 本质上是附带了代码的 Issue**，沿用相同的角色、相同的状态与相同的状态机，仅在下方标注「针对 PR」处有少量差异。对于裸编号 `#42`，请按照 tracker 配置解析为对应的 Issue 或 PR。

在分诊过程中发布到 issue tracker 的每一条评论或 Issue，**必须**以如下免责声明开头：

```
> *本内容由 AI 在分诊（triage）过程中生成。*
```

## 参考文档

- [AGENT-BRIEF.md](AGENT-BRIEF.md)：如何撰写经得起时间考验的 Agent 任务简报
- [OUT-OF-SCOPE.md](OUT-OF-SCOPE.md)：`.out-of-scope/` 知识库的运作方式

## 角色定义

两个**分类（category）**角色：

- `bug`：存在故障或功能损坏
- `enhancement`：新功能或体验改进

五个**状态（state）**角色：

- `needs-triage`：需要维护者评估
- `needs-info`：等待报告者补充更多信息
- `ready-for-agent`：规格已充分明确，可供 AFK Agent 直接接手执行
- `ready-for-human`：需要人类开发者来实现
- `wontfix`：不予处理

针对 PR，上述状态需结合所附代码来理解：`ready-for-agent` 表示已附上任务简报，由 Agent 基于现有 diff 继续完成后续工作；`ready-for-human` 表示已就绪，等待人类维护者审查合并。

每一个经过分诊的 Issue 都应当且仅应当带有**一个分类角色**和**一个状态角色**。若发现状态角色冲突，请先标出并向维护者确认，再执行其他任何操作。

以上均为规范角色名（canonical role names）。实际在 issue tracker 中使用的标签字符串可能不同，具体映射关系应已提供给你；如果尚未配置，请提示用户运行 `/setup-matt-pocock-skills_zh`。

状态流转规则：未打标签的 Issue 通常先进入 `needs-triage`；随后流转至 `needs-info`、`ready-for-agent`、`ready-for-human` 或 `wontfix`。一旦报告者回复，处于 `needs-info` 的条目应重新回到 `needs-triage`。维护者可随时手动覆盖状态；遇到看似异常的状态跳转时，请先提示并征求确认后再继续。

## 调用方式

维护者调用 `/triage_zh` 后，会用自然语言说明诉求。请理解其意图并采取行动。例如：

- “看看有哪些需要我处理的条目”
- “我们一起看看 #42”（Issue 或 PR）
- “把 #42 移到 ready-for-agent”
- “有哪些任务已经可以让 Agent 接手了？”

## 展示需要关注的条目

查询 issue tracker，并按创建时间从早到晚分三个分组展示：

1. **未打标签（Unlabeled）**：从未经过分诊。
2. **`needs-triage`**：评估进行中。
3. **自上次分诊记录后报告者有新回复的 `needs-info`**：需要重新评估。

当 PR 也在分诊范围内时，将外部 PR 一并纳入以上分组，并在每行标明 `[PR]` 或 `[issue]`。列表发现阶段只呈现*外部* PR（tracker 配置中定义了谁属于外部贡献者），因此协作者正在开发中的 PR 不算分诊待办。该过滤条件仅用于列表发现；若维护者明确点名了某个 PR，无论作者是谁都必须照常分诊。

展示各分组的条目数量以及每条的一句话摘要，由维护者挑选要处理的条目。

## 分诊单个 Issue 或 PR

1. **收集上下文。** 通读完整的 Issue 或 PR（正文、评论、标签、作者、时间；针对 PR 还需通读完整 diff）。解析此前已有的分诊记录，避免重复追问已经解决的问题。借助项目的领域术语表（domain glossary）探索代码库，并尊重相关区域的 ADR。针对代码库执行两项检查：(a) **冗余检查**：按领域概念（而不仅是字面措辞）搜索所请求的行为是否已经实现，并汇报你排查过的位置；如已存在，则归为「已实现」类的 `wontfix`（见第 5 步）。(b) **历史拒绝检查**：读取 `.out-of-scope/*.md`，找出任何与本次请求相似的记录并呈现出来。

2. **给出建议。** 向维护者说明你推荐的分类角色和状态角色及理由，并附上与该请求相关的代码库简述（包括是否已有现成实现）。等待维护者指示。

3. **核实陈述。** 在展开任何追问前，先验证请求中的说法是否成立。针对 Bug，按报告者的步骤尝试复现；针对 PR，验证 diff 是否真如其声称的那样生效：检出对应代码，运行相关测试或命令。如实汇报验证结果：已确认（附代码路径）、复现/验证失败，或信息不足（这是归入 `needs-info` 的强信号）。经过核实的结论能让后续的 Agent 简报质量大幅提升。

4. **深度追问（如需要）。** 如果需求仍有模糊之处需要打磨清晰，请读取同级目录下的 [`../grilling_zh/SKILL.md`](../grilling_zh/SKILL.md) 与 [`../domain-modeling_zh/SKILL.md`](../domain-modeling_zh/SKILL.md)，同时遵循 `grilling_zh` 和 `domain-modeling_zh` 的规则，逐轮提问将其追问成型；随着决策落地，同步提炼领域术语并即时更新 `GLOSSARY.md` 与相关 ADR。

5. **落实处理结果：**
   - `ready-for-agent`：发布一条 Agent 任务简报评论（见 [AGENT-BRIEF.md](AGENT-BRIEF.md)）。
   - `ready-for-human`：采用与 Agent 任务简报相同的结构，但需注明为何无法委派给 Agent（如主观权衡、外部系统权限、设计拍板、人工实测等）。
   - `needs-info`：发布分诊记录评论（使用下方模板）。
   - `wontfix`：关闭该 Issue，并根据*关闭原因*撰写对应评论：
     - **已实现（Already implemented）**：所需改动已存在于代码库中。指出其具体所在位置；**切勿**写入 `.out-of-scope/`（该知识库仅收录*被拒绝*的需求，而非已实现的功能）。
     - **驳回（Bug）**：给出礼貌清晰的说明，随后关闭。
     - **驳回（Enhancement）**：写入 `.out-of-scope/`，在评论中附上链接，随后关闭（见 [OUT-OF-SCOPE.md](OUT-OF-SCOPE.md)）。
   - `needs-triage`：应用该角色标签；如已有阶段性进展，可酌情补充评论。

## 快速状态覆盖

如果维护者直接指示“把 #42 移到 ready-for-agent”，请信任其判断并直接应用对应角色。操作前先确认即将执行的动作（角色变更、评论内容、是否关闭），确认后再动手。此时跳过追问环节；若是在未经追问的情况下移入 `ready-for-agent`，询问维护者是否需要一并撰写 Agent 任务简报。

## `needs-info` 评论模板

```markdown
## 分诊记录（Triage Notes）

**目前已确认的信息：**

- 要点 1
- 要点 2

**仍需你补充的信息（@reporter）：**

- 问题 1
- 问题 2
```

请将追问过程中已经拍板的所有结论记录在“目前已确认的信息”下，避免前期工作白费。提出的问题必须具体、可执行，切忌笼统地写“请提供更多信息”。

## 恢复之前的分诊会话

如果该 Issue 或 PR 上已存在过往的分诊记录，先通读记录，检查报告者是否已回答遗留问题，并在继续推进前向维护者呈现最新进展。切勿重复追问已经解决的问题。
