---
name: setup-matt-pocock-skills_zh
description: "[中文] 为当前仓库初始化 Matt Pocock 工程技能配置：设置 issue tracker、分诊标签体系及领域文档目录结构（首次使用前运行一次）。"
disable-model-invocation: true
---

# 初始化 Matt Pocock 工程技能配置

为当前仓库搭建一套工程类技能所依赖的基础配置：

- **Issue tracker**：工单存放的位置（默认为 GitHub；也开箱即用支持本地 Markdown 文件）
- **分诊标签（Triage labels）**：五个标准分诊角色所对应的实际标签字符串
- **领域文档（Domain docs）**：`GLOSSARY.md` 与 ADR 的存放路径，以及技能读取这些文档的规则

这是一个由提示词驱动的技能，而非确定性脚本。请先探索仓库现状，向用户汇报发现，确认后再执行写入。

## 执行流程

### 1. 探索仓库

检查当前仓库的初始状态。逐项读取现有内容，不要凭空假设：

- `git remote -v` 和 `.git/config`：这是否是一个 GitHub 仓库？具体对应哪个远端仓库？
- 仓库根目录下的 `AGENTS.md` 和 `CLAUDE.md`：是否已存在其中之一？里面是否已经有 `## Agent skills` 小节？
- 仓库根目录下的 `GLOSSARY.md` 和 `GLOSSARY-MAP.md`，以及旧版命名的 `CONTEXT.md` / `CONTEXT-MAP.md`。如果存在旧版文件且其内容确实是领域术语表（而非 `CLAUDE.md` 链接的 Agent 上下文说明文件），请向用户提议用 `git mv` 将其重命名为 `GLOSSARY` 对应的文件名，并在 `docs/agents/domain.md` 中同步更新文件名引用。
- `docs/adr/` 以及任何 `src/*/docs/adr/` 目录
- `docs/agents/`：该技能之前是否已经生成过配置？
- `.scratch/`：存在此目录意味着仓库可能已经在使用本地 Markdown 工单约定
- 是否已安装 `triage_zh` 技能？（检查当前技能同级目录是否存在 `triage_zh` 文件夹，或可用技能列表中是否包含 `triage_zh`。）这决定后面是否需要执行 B 节。
- DDD 意义上的[限界上下文（Bounded Context）](https://martinfowler.com/bliki/BoundedContext.html)。绝大多数仓库只有一个限界上下文。

### 2. 汇报发现并逐节确认

先总结当前仓库已具备什么、缺少什么。然后按顺序逐节确认：每次只问一节，等用户回答后再进入下一节。

每一节都先给出推荐选项，方便用户一个词就能确认。只有在确实存在分支选择时才附上一行说明；如果探索阶段已经得出明确结论，则直接跳过该节（未安装 `triage_zh` 时跳过 B 节；只有一个限界上下文时跳过 C 节）。

**A 节：Issue tracker**

> 说明：“Issue tracker” 是本仓库记录工单的地方。`to-tickets_zh`、`triage_zh` 和 `to-spec_zh` 等技能都需要从中读写。它们需要知道是应该调用 `gh issue create`、在 `.scratch/` 下写 Markdown 文件，还是遵循你指定的其他工作流。请选择你当前实际用于追踪本仓库工作的工具。

默认策略：这套技能原本围绕 GitHub 设计。如果 `git remote` 指向 GitHub，推荐 GitHub；如果 `git remote` 指向 GitLab（`gitlab.com` 或自托管实例），推荐 GitLab。否则（或用户有其他偏好时），提供以下选项：

- **GitHub**：工单存放在仓库的 GitHub Issues 中（使用 `gh` CLI）
- **GitLab**：工单存放在仓库的 GitLab Issues 中（使用 [`glab`](https://gitlab.com/gitlab-org/cli) CLI）
- **本地 Markdown（Local markdown）**：工单以文件形式存放在本仓库的 `.scratch/<feature>/` 目录下（适合个人项目或没有远端仓库的项目）
- **其他（Other）**（Jira、Linear 等）：请用户用一段话描述其工作流；本技能会以自由文本形式记录下来

将所选方案记录在 `docs/agents/issue-tracker.md` 中。GitHub 和 GitLab 模板中带有一个“将 PR/MR 作为需求入口（PRs/MRs as a request surface）”的开关，默认值为**关闭（no）**。请保持关闭状态：如果用户日后希望将外部 PR 纳入分诊队列，可自行修改该文件中的开关。

选择 GitHub 或 GitLab 时，必须有一个可访问的远端仓库。如果用户选择了其中之一但当前没有指向对应平台的 `git remote`，请向用户索取仓库 URL 并完成关联（必要时执行 `git init` 和 `git remote add origin <url>`），再继续后续步骤。在当前目录执行 `gh repo view` / `glab repo view` 能正常输出项目信息即视为就绪；若无法成功，请暂停并明确告知用户缺少什么。

**B 节：分诊标签词表（Triage label vocabulary）**。如果在探索阶段确认未安装 `triage_zh` 技能，请直接跳过本节——未安装的技能不需要配置标签。

如果已安装 `triage_zh`，只问这一个问题：

> 你希望保留默认的分诊标签吗？（推荐：**是**）

默认配置包含五个标准分诊角色，每个标签字符串与角色名一致：`needs-triage`、`needs-info`、`ready-for-agent`、`ready-for-human`、`wontfix`。如果用户回答**是**，直接原样写入。仅当用户回答“否”（通常是因为其追踪系统已有其他命名，例如用 `bug:triage` 表示 `needs-triage`）时，才收集用户的自定义映射，以便 `triage_zh` 复用现有标签而不重复创建。

**C 节：领域文档（Domain docs）**。默认采用**单上下文（single-context）**结构（在仓库根目录放置一份 `GLOSSARY.md` 和 `docs/adr/`）。这适合绝大多数仓库，无需提问即可直接采用。

只有当探索阶段发现仓库确实划分了多个限界上下文时，才提供**多上下文（multi-context）**方案（根目录放置 `GLOSSARY-MAP.md`，指向各个上下文各自的 `GLOSSARY.md`），并与用户确认最终采用哪种布局。

### 3. 预览草稿并确认

在正式写入前，向用户展示以下内容的草稿：

- 将添加到 `CLAUDE.md` 或 `AGENTS.md` 中的 `## Agent skills` 区块（具体编辑哪个文件见第 4 步的选择规则）
- `docs/agents/issue-tracker.md`、`docs/agents/domain.md` 以及 `docs/agents/triage-labels.md`（仅当安装了 `triage_zh` 时包含最后一个文件）的完整内容

允许用户在写入前提出修改意见。

### 4. 写入配置

**选择要编辑的指令文件：**

- 如果 `CLAUDE.md` 已存在，编辑它。
- 否则如果 `AGENTS.md` 已存在，编辑它。
- 如果两者都不存在，询问用户希望创建哪一个，不要擅自替用户做决定。

绝不要在 `CLAUDE.md` 已存在时另建 `AGENTS.md`（反之亦然）；始终编辑已有的那一个。

如果选中的文件中已经存在 `## Agent skills` 区块，请原地更新其内容，不要重复追加。不要覆盖用户对周围其他章节的修改。

区块模板如下：

```markdown
## Agent skills

### Issue tracker

[一行总结工单的追踪方式]。详见 `docs/agents/issue-tracker.md`。

### Triage labels

[一行总结分诊标签词表]。详见 `docs/agents/triage-labels.md`。

### Domain docs

[一行总结文档布局：“single-context（单上下文）”或“multi-context（多上下文）”]。详见 `docs/agents/domain.md`。
```

在 GitLab 环境下，在 `### Issue tracker` 摘要末尾补充一句：“使用 `pr_zh` 技能撰写合并请求（MR）说明。”

仅当已安装 `triage_zh` 且执行了 B 节时，才包含 `### Triage labels` 子区块并写入 `docs/agents/triage-labels.md`。否则两者均省略。

如果执行了 B 节且使用的是 GitHub 或 GitLab，请为追踪系统中尚不存在的已配置标签逐一创建标签（使用 `gh label create` / `glab label create`）。

随后，以本技能目录中的种子模板为起点，写入对应的文档文件：

- [issue-tracker-github.md](./issue-tracker-github.md)：GitHub issue tracker 模板
- [issue-tracker-gitlab.md](./issue-tracker-gitlab.md)：GitLab issue tracker 模板
- [issue-tracker-local.md](./issue-tracker-local.md)：本地 Markdown issue tracker 模板
- [triage-labels.md](./triage-labels.md)：分诊标签映射模板（仅在安装了 `triage_zh` 时使用）
- [domain.md](./domain.md)：领域文档读取规则与目录结构模板

如果用户选择了“其他（Other）”类型的 issue tracker，则根据用户的描述从零撰写 `docs/agents/issue-tracker.md`。

### 5. 完成

告知用户初始化配置已完成。提醒用户日后可以直接手动编辑 `docs/agents/*.md`；只有当需要切换 issue tracker 或彻底重新配置时，才需要再次运行本技能。
