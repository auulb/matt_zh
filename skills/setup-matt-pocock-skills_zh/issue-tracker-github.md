# Issue tracker: GitHub

本仓库的工单和规格说明书（Spec）统一存放在 GitHub Issues 中。所有操作均使用 `gh` CLI。

## 操作约定

- **创建工单**：`gh issue create --title "..." --body "..."`。多行正文请使用 heredoc。
- **查看工单**：`gh issue view <number> --json number,title,body,labels,comments`。
- **列出工单**：`gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'`，并按需搭配 `--label` 和 `--state` 过滤条件。
- **将工单设为父工单的子工单（Sub-issue）**：使用 `gh issue create --parent <parent> ...`，或在创建后执行 `gh issue edit <parent> --add-sub-issue <child>`（需要 `gh` 2.94+）。旧版 `gh` 可使用 `gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>`（此处为数据库 ID，获取方式见下方**阻塞依赖**）。若仓库未启用子工单功能，则在子工单正文顶部写明 `Part of #<parent>`。
- **阻塞依赖（Blocking）**：使用 GitHub 的**原生工单依赖关系（native issue dependencies）**，这是规范且在界面中直观可见的表达方式。通过 `gh issue create --blocked-by <n>,<n> ...` 或 `gh issue edit <child> --add-blocked-by <blocker>`（`gh` 2.94+）添加依赖边。旧版 `gh` 使用 `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`，其中 `<blocker-db-id>` 是阻塞工单的数字**数据库 ID**（通过 `gh api repos/<owner>/<repo>/issues/<n> --jq .id` 获取，*不是* `#number` 或 `node_id`）。若原生依赖不可用，则回退到在子工单正文顶部添加一行 `Blocked by: #<n>, #<n>`。当某个工单的所有阻塞项均已关闭时，该工单即解除阻塞。
- **统计未关闭的阻塞项数量**：`gh api repos/<owner>/<repo>/issues/<n> --jq .issue_dependencies_summary.blocked_by`（仅统计未关闭的阻塞项；返回 0 表示可以开始执行）。注意 `gh issue view <n> --json blockedBy` 也会包含已关闭的阻塞项，因此必须过滤：`--jq '[.blockedBy.nodes[] | select(.state == "OPEN")] | length'`。
- **评论工单**：`gh issue comment <number> --body "..."`
- **添加 / 移除标签**：`gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **关闭工单**：先用 `gh issue comment <number> --body "..."` 发布关闭说明，再执行 `gh issue close <number>`。注意对于已关闭的工单，`gh issue close --comment` 会直接丢弃评论且仍返回退出码 0。

从 `git remote -v` 推断目标仓库；在克隆目录内运行时 `gh` 会自动处理这一点。

只向用户自己的仓库提交工单。除非用户本人就是该仓库所有者，否则绝不要向 `mattpocock/skills`（这些技能的上游仓库）创建工单。在 fork 仓库中，`gh` 可能会默认指向上游父仓库，因此在每次会话首次执行 `gh issue create` 之前，先运行 `gh repo view --json nameWithOwner` 检查目标仓库；如果目标不是用户自己的仓库，务必先向用户确认。

## 将 Pull Request 作为分诊入口

**PRs as a request surface: no.** _（如果本仓库将外部 PR 视为功能需求提交入口，请将其改为 `yes`；`/triage_zh` 会读取此开关。）_

当设置为 `yes` 时，PR 将使用与工单相同的标签和状态流转，改用对应的 `gh pr` 命令：

- **查看 PR**：先执行 `gh pr view <number>`，再执行 `gh pr view <number> --comments`（在非 TTY 环境下，`--comments` 只会打印评论而不会打印正文），并通过 `gh pr diff <number>` 查看代码变更。
- **列出待分诊的外部 PR**：`gh api --paginate 'repos/{owner}/{repo}/pulls?state=open' --jq '.[] | select(.author_association | IN("OWNER","MEMBER","COLLABORATOR") | not) | {number, title, author: .user.login, author_association, labels: [.labels[].name]}'`。
- **评论 / 贴标签 / 关闭**：`gh pr comment`、`gh pr edit --add-label`/`--remove-label`、`gh pr close`。

GitHub 的 Issue 和 PR 共用同一套编号空间，因此单独一个 `#42` 可能是其中任意一种：先尝试 `gh pr view 42`，失败再回退到 `gh issue view 42`。

## 当技能说“发布到 issue tracker”时

创建一个 GitHub Issue。

## 当技能说“获取相关工单”时

按上文**查看工单**的方式读取。

## 寻路操作（Wayfinding operations）

供 `/wayfinder_zh` 使用。**地图（map）**是一个主工单，各个**子工单（child）**对应其中的决策或任务工单。

- **地图（Map）**：一个带有 `wayfinder:map` 标签的独立工单，正文包含 Notes / Decisions-so-far / Fog。使用 `gh issue create --label wayfinder:map` 创建。
- **子工单（Child ticket）**：以 GitHub 子工单形式关联到地图工单（见上文**将工单设为父工单的子工单**）。若未启用子工单功能，则将子工单加入地图正文的任务列表，并在子工单正文顶部写明 `Part of #<map>`。标签格式为 `wayfinder:<type>`（`research`/`prototype`/`grilling`/`task`）。认领后，将工单分配（assign）给负责推进的开发者。
- **阻塞依赖（Blocking）**：见上文操作约定中的**阻塞依赖**。
- **前沿工单查询（Frontier query）**：按地图顺序列出地图下所有未关闭、无人认领且没有未关闭阻塞项的子工单，排在最前面的优先：`gh api --paginate repos/{owner}/{repo}/issues/<map>/sub_issues --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) \(.title)"'`。若未启用子工单，则改为读取地图正文中的任务列表，剔除已有负责人或在 `Blocked by` 行中仍存在未关闭工单的条目。
- **认领（Claim）**：`gh issue edit <n> --add-assignee @me`，作为本次会话的第一次写操作。
- **解决（Resolve）**：执行 `gh issue comment <n> --body "<answer>"`，接着执行 `gh issue close <n>`，然后在地图工单的 `## Decisions so far` 标题下追加一条上下文指针（要点摘要 + 链接）。
