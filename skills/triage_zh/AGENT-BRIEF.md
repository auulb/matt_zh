# 撰写 Agent 任务简报（Writing Agent Briefs）

Agent 任务简报是当 GitHub Issue 或 PR 流转至 `ready-for-agent` 状态时，发布在其下的一条结构化评论。它是 AFK Agent 开展工作的权威规格说明。原始正文与过往讨论仅作背景参考，**Agent 任务简报才是执行契约**。

简报明确阐述**Agent 应当完成什么**，适用于两种需求入口：对于 Issue，是从零构建该变更；对于 PR，则是针对*现有 diff* 还需要收尾哪些工作——补齐实现、填补缺口、落实评审意见。两者的撰写原则完全一致，下方的 PR 示例展示了具体差异。

## 核心原则

### 持久性优先于字面精确

Issue 进入 `ready-for-agent` 后，可能会搁置数天甚至数周，期间代码库会持续演进。撰写简报时，要确保即使文件被重命名、移动或重构，这份简报依然有效。

- **应该**描述接口、类型以及行为契约
- **应该**点明 Agent 需要查找或修改的具体类型名、函数签名或配置结构
- **不要**引用文件路径：路径很容易过时
- **不要**引用行号
- **不要**假设当前的代码实现结构会原封不动

### 描述行为，而非过程

描述系统**应该做什么（what）**，而不是**如何去写（how）**。Agent 会重新探索最新代码库，并自行做出实现层面的决策。

- **好例子：**“`SkillConfig` 类型应接受一个类型为 `CronExpression` 的可选 `schedule` 字段”
- **坏例子：**“打开 `src/types/skill.ts`，在第 42 行添加一个 `schedule` 字段”
- **好例子：**“当用户不带参数运行 `/triage_zh` 时，应展示一份待关注 Issue 的摘要列表”
- **坏例子：**“在主处理函数里加一个 `switch` 语句”

### 完整的验收标准

Agent 需要明确知道做到什么程度才算完成。每一份 Agent 简报都必须包含具体、可测试的验收标准，且每条标准都应能独立验证。

- **好例子：**“运行 `gh issue list --label needs-triage` 能够返回已经过初步分类的 Issue”
- **坏例子：**“分诊功能应当正常工作”

### 明确的范围边界

清楚声明哪些内容不在本次范围内，防止 Agent 过度设计（gold-plating）或对相邻功能擅自做假设。

## 模板

```markdown
## Agent Brief

**分类（Category）：** bug / enhancement
**摘要（Summary）：** 用一句话概括需要完成的事情

**当前行为（Current behavior）：**
描述目前系统的表现。对于 Bug，说明故障现象；
对于 Enhancement，说明新功能所基于的现状。

**期望行为（Desired behavior）：**
描述 Agent 完成工作后系统应有的表现。
明确说明边界情况与错误条件。

**关键接口（Key interfaces）：**
- `TypeName`：需要如何修改及原因
- `functionName()` 返回值类型：当前返回什么 vs 期望返回什么
- 配置结构（Config shape）：需要新增或调整的任何配置项

**验收标准（Acceptance criteria）：**
- [ ] 具体、可测试的标准 1
- [ ] 具体、可测试的标准 2
- [ ] 具体、可测试的标准 3

**范围之外（Out of scope）：**
- 本次 Issue 中**不应**改动或处理的事项
- 看似相关但属于独立任务的相邻功能
```

## 示例

### 优秀的 Agent 简报（Bug）

```markdown
## Agent Brief

**分类（Category）：** bug
**摘要（Summary）：** Skill 描述截断时会在单词中间切断，导致输出残缺

**当前行为（Current behavior）：**
当 skill 描述超过 1024 个字符时，系统会在恰好 1024 个字符处直接截断，
不考虑单词边界，导致截断后的描述停在半个单词上（例如 `"Use when the user wants to confi"`）。

**期望行为（Desired behavior）：**
截断应在 1024 个字符之前的最后一个完整单词边界处断开，
并在末尾追加 `"..."` 以提示内容已被截断。

**关键接口（Key interfaces）：**
- `SkillMetadata` 类型的 `description` 字段：类型定义本身无需变更，
  但负责填充该字段的校验/处理逻辑需要遵守单词边界规则
- 所有读取 SKILL.md frontmatter 并提取 description 的函数

**验收标准（Acceptance criteria）：**
- [ ] 少于 1024 个字符的描述保持原样不变
- [ ] 超过 1024 个字符的描述在 1024 字符前的最后一个单词边界处截断
- [ ] 被截断的描述以 `"..."` 结尾
- [ ] 包含 `"..."` 在内的总长度不超过 1024 个字符

**范围之外（Out of scope）：**
- 修改 1024 字符的长度上限本身
- 支持多行描述
```

### 优秀的 Agent 简报（Enhancement）

```markdown
## Agent Brief

**分类（Category）：** enhancement
**摘要（Summary）：** 新增 `.out-of-scope/` 目录支持，用于沉淀被拒绝的功能请求

**当前行为（Current behavior）：**
当某个功能请求被拒绝时，对应 Issue 会贴上 `wontfix` 标签并留下一条评论后关闭。
但决策结论与理由没有持久化记录；日后再出现类似请求时，维护者不得不凭记忆回忆或翻找历史讨论。

**期望行为（Desired behavior）：**
被拒绝的功能请求应记录到 `.out-of-scope/<concept>.md` 文件中，
涵盖决策结果、理由以及所有曾提出该请求的 Issue 链接。
在分诊新 Issue 时，应检索这些文件以识别重复请求。

**关键接口（Key interfaces）：**
- `.out-of-scope/` 下的 Markdown 文件格式：每个文件应包含
  `# Concept Name` 标题、`**Decision:**` 行、`**Reason:**` 行，
  以及附带 Issue 链接的 `**Prior requests:**` 列表
- 分诊流程应在早期阶段读取全部 `.out-of-scope/*.md` 文件，
  按概念相似度将新进 Issue 与之比对

**验收标准（Acceptance criteria）：**
- [ ] 将功能请求以 `wontfix` 关闭时，会在 `.out-of-scope/` 中创建或更新对应文件
- [ ] 文件内容包含决策、理由以及被关闭 Issue 的链接
- [ ] 若 `.out-of-scope/` 中已存在匹配概念的文件，则将新 Issue 追加到其「历史请求（Prior requests）」列表，而非创建重复文件
- [ ] 分诊过程中会自动检查现有 `.out-of-scope/` 文件，并在新 Issue 命中过往拒绝记录时主动提示

**范围之外（Out of scope）：**
- 全自动判定匹配（仍由人类维护者确认是否命中）
- 重新打开此前已被拒绝的 Issue
- Bug 报告（只有被拒绝的 enhancement 才记入 `.out-of-scope/`）
```

### 优秀的 Agent 简报（PR）

对于 PR，“当前行为”用于描述现有 diff 的实际状态，简报要求 Agent 在此基础上收尾或修复缺口，而不是从头重做。

```markdown
## Agent Brief

**分类（Category）：** enhancement
**摘要（Summary）：** 收尾贡献者提交的 `triage list` 命令 `--json` 输出选项

**当前行为（Current behavior）：**
该 PR 新增了 `--json` 选项，可将 Issue 列表序列化为 JSON。
主流程已可正常工作，diff 也符合项目的命令结构。但仍存在两处缺口：
错误信息仍以普通文本形式打印（而非 JSON），且新选项缺少测试覆盖。

**期望行为（Desired behavior）：**
启用 `--json` 时，所有输出（包括错误信息）都应以合法 JSON 形式输出到 stdout，
且命令退出码保持不变。未传该选项时，原有的人类可读输出保持完全不受影响。

**关键接口（Key interfaces）：**
- 命令的错误处理路径在 `--json` 模式下应输出 `{ "error": string }`，
  而不是纯文本错误信息
- 复用该 PR 已引入的序列化器，不要另起炉灶新增第二套实现

**验收标准（Acceptance criteria）：**
- [ ] `triage list --json` 在成功与错误场景下均输出合法 JSON
- [ ] 退出码与非 JSON 模式保持一致
- [ ] 至少有一项测试覆盖 `--json` 的成功输出及一个错误场景
- [ ] 默认（非 JSON）输出与之前逐字节完全一致

**范围之外（Out of scope）：**
- 为其他命令添加 `--json` 选项
- 修改该 PR 已经定义好的成功载荷 JSON 结构
```

### 反面示例（糟糕的 Agent 简报）

```markdown
## Agent Brief

**摘要（Summary）：** 修一下分诊的 bug

**要做的事（What to do）：**
分诊那个东西坏了。去看主文件把它修好。
大概第 150 行附近那个函数有问题。

**需要修改的文件（Files to change）：**
- src/triage/handler.ts (line 150)
- src/types.ts (line 42)
```

这份简报之所以糟糕，是因为：
- 缺少分类（Category）
- 描述含糊不清（“分诊那个东西坏了”）
- 引用了容易过时的文件路径和行号
- 缺少验收标准
- 缺少范围边界
- 没有说明当前行为与期望行为的差异
