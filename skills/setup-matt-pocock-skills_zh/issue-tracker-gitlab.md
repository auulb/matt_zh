# Issue tracker: GitLab

本仓库的工单和规格说明书（Spec）统一存放在 GitLab Issues 中。所有操作均使用 [`glab`](https://gitlab.com/gitlab-org/cli) CLI。

## 操作约定

- **创建工单**：`glab issue create --title "..." --description "..."`。多行描述请使用 heredoc；传入 `--description -` 可打开编辑器。
- **查看工单**：`glab issue view <number> --comments`。需要机器可读格式时加上 `-F json`。
- **列出工单**：`glab issue list -O json`，按需搭配 `--label` 过滤条件。
- **评论工单**：`glab issue note <number> --message "..."`。GitLab 中将评论称为“note”。
- **添加 / 移除标签**：`glab issue update <number> --label "..."` / `--unlabel "..."`。多个标签可用逗号分隔，或重复传递参数。
- **关闭工单**：`glab issue close <number>`。`glab issue close` 不支持附带关闭评论，因此请先用 `glab issue note <number> --message "..."` 发布说明，再关闭工单。
- **合并请求（Merge requests）**：GitLab 将 PR 称为“merge request”。使用 `glab mr create`、`glab mr view`、`glab mr note` 等命令，用法与 `gh pr ...` 对应，只是将 `pr` 换为 `mr`，并将 `comment`/`--body` 换为 `note`/`--message`。

从 `git remote -v` 推断目标仓库；在克隆目录内运行时 `glab` 会自动处理这一点。

## 将 Merge Request 作为分诊入口

**MRs as a request surface: no.** _（如果本仓库将外部合并请求视为功能需求提交入口，请将其改为 `yes`；`/triage_zh` 会读取此开关。）_

当设置为 `yes` 时，MR 将使用与工单相同的标签和状态流转，改用对应的 `glab mr` 命令：

- **查看 MR**：使用 `glab mr view <number> --comments`，并通过 `glab mr diff <number>` 查看代码变更。
- **列出待分诊的外部 MR**：运行 `glab mr list -O json`，然后仅保留作者非项目成员/所有者的 MR（即外部贡献者的 MR，而非维护者正在进行的工作）。
- **评论 / 贴标签 / 关闭**：`glab mr note`、`glab mr update --label`/`--unlabel`、`glab mr close`。

与 GitHub 不同，GitLab 对 Issue 和 MR 分开编号，因此只要明确维护者指的是哪个入口，`#42` 就不会产生歧义。

## 当技能说“发布到 issue tracker”时

创建一个 GitLab Issue。

## 当技能说“获取相关工单”时

运行 `glab issue view <number> --comments`。

## 寻路操作（Wayfinding operations）

供 `/wayfinder_zh` 使用。**地图（map）**是一个主工单，各个**子工单（child）**对应其中的决策或任务工单。

- **地图（Map）**：一个带有 `wayfinder:map` 标签的独立工单，正文包含 Notes / Decisions-so-far / Fog。使用 `glab issue create --label wayfinder:map` 创建。（在支持原生 Epic 的 GitLab 版本中，也可以用 Epic 充当地图；带标签的普通工单则在所有版本中通用。）
- **子工单（Child ticket）**：在描述顶部写明 `Part of #<map>`，并与地图建立关联（`glab issue create --linked-issues <map> --link-type relates_to`），同时贴上 `wayfinder:<type>` 标签（`research`/`prototype`/`grilling`/`task`）。认领后，将工单分配给负责推进的开发者。
- **阻塞依赖（Blocking）**：使用 GitLab 的**原生阻塞关联（native blocking link）**，这是规范且在界面中直观可见的表达方式。通过以评论形式发送快捷指令 `/blocked_by #<n>` 来添加依赖（`glab issue note <child> --message "/blocked_by #<blocker>"`）。原生阻塞关联属于 Premium/Ultimate 功能；在免费版（或该功能不可用时），回退到在描述顶部添加一行 `Blocked by: #<n>, #<n>`。当某个工单的所有阻塞项均已关闭时，该工单即解除阻塞。
- **前沿工单查询（Frontier query）**：使用 `glab api projects/:id/issues/<map>/links` 列出地图的子工单，筛选出仍处于打开状态且带有 `wayfinder:<type>` 标签的工单；剔除存在未关闭阻塞项（通过 `glab api projects/:id/issues/<child-iid>/links` 检查原生 `blocked_by` 关联中是否存在未关闭工单，或 `Blocked by` 行中存在未关闭工单）或已有负责人的工单；按地图顺序排在最前面的优先。
- **认领（Claim）**：`glab issue update <n> --assignee @me`，作为本次会话的第一次写操作。
- **解决（Resolve）**：执行 `glab issue note <n> --message "<answer>"`，接着执行 `glab issue close <n>`，然后在地图工单的 `## Decisions so far` 标题下追加一条上下文指针（要点摘要 + 链接）。
