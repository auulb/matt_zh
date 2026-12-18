# 工单追踪器（Ticket trackers）

> 调研于 2026-10，不保证仍为最新状态。请以此建立全局认知，随后自行调研当前选项：产品、定价、限额与测试版状态变化很快。

工单追踪器是软件工厂的人机交互界面。以下每一类都是选型起点：先了解它是什么以及何种软件工厂适合采用它，再对照[深入调研](#深入调研)中的问题逐一核查具体产品。

## 类型划分

### 1. Git 托管平台内置追踪器（Git-host tracker）

内建于 Git 托管平台中的追踪器，工单、分支与 PR 共用同一产品、同一套权限模型和同一套身份体系。适合规模较小的软件工厂、团队日常已在 Git 托管平台协作，或开源公开仓库场景。这就是「全托管于 GitHub（All on GitHub）」设计：Git 托管平台的 CI 无需任何胶水代码即可填补编排器槽位。由于状态字段往往位于独立的看板（board）中，标签（labels）才是可靠的路由依据。外部开发者可以直接在代码所在处提工单；非开发者则需要先有账号，因此通常通过反馈按钮调用 API 建单。自托管 Git 托管平台同样自带工单追踪器。

- [GitHub Issues](https://docs.github.com/en/copilot/concepts/agents/about-third-party-agents)：默认之选；支持将工单指派给 Copilot、Claude 和 Codex 等 Agent。
- [GitLab Issues](https://about.gitlab.com/blog/how-to-use-a-work-item-created-trigger/)：支持从工作项触发 Duo Agent Platform 流程。
- [Forgejo](https://forgejo.org/2026-10-release-v17-0/)：自托管方案，兼容 Actions。

需核实：哪些「指派给 Agent」功能仍处于 Preview 阶段以及包含在哪些套餐中；原生 Agent 是会读取后续评论，还是仅读取指派那一刻的工单内容（截至 2026-10，Copilot 仅读取指派时的工单）。

### 2. Agent 原生研发追踪器（Agent-native dev tracker）

面向软件团队的独立 SaaS 工单追踪器，将 Agent 视为一等公民（first-class assignees），提供 Agent API 并内置自有编程 Agent。适合由产品、客服或设计人员参与排期、团队日常已经在使用该工具，或需要精致的分诊与规划视图的软件工厂。这对应「Linear 工单（Linear tickets）」设计。状态与工作流是一等概念，因此「移入 Ready 状态」是一个非常干净的触发条件。Agent 以应用用户（app user）身份出现，人类可直接委派任务，运行过程也能将进度实时流式回写到工单中。这一品类的原生 Agent 集成度在所有类型中最深，因此某个原生 Agent 甚至可以部分填补编排器和执行器槽位。

- [Linear](https://linear.app/developers/agents)：形态最贴合 Agent 协作的工单追踪器。
- [Jira](https://support.atlassian.com/jira-software-cloud/docs/collaborate-on-work-items-with-ai-agents/)：支持按状态触发 Agent；适合已经全面使用 Atlassian 生态的组织。
- [Shortcut](https://www.shortcut.com/help/integrations/using-ai-agents)：支持将 Story 指派给 Agent 或在评论中 @ 提及。
- [YouTrack](https://www.jetbrains.com/youtrack/)：支持工作流即代码（workflows-as-code）；可自托管。

需核实：Agent API 状态（截至 2026-10，Linear 的 Agent API 处于开发者预览阶段）；原生 Agent 运行如何计量与定价；Agent 席位费用；Agent Webhook 的响应确认超时（acknowledgement deadlines）；哪个套餐解锁面向外部客户的表单；自托管版本的停服（end-of-life）日期。

### 3. 开源研发追踪器（Open-source dev tracker）

风格类似 Linear、可部署在自有基础设施上的工单追踪器，同时通常也提供云端版。适合数据必须留在内部（物理隔离、强合规监管）的软件工厂，或者希望在采购成品的同时仍能阅读和修补源码的用户。按状态、标签与自定义属性的路由机制与类型 2 基本一致；原生 Agent 能力则相对年轻。

- [Plane](https://developers.plane.so/dev-tools/agents/overview)：类 Linear 体验；每个应用拥有独立机器人用户；Agent 可在评论中回复。
- [Huly](https://github.com/hcengineering/huly-selfhost)：一体化工作空间，支持与 GitHub 双向同步；但自托管运维架构较重。
- [OpenProject](https://www.openproject.org/)：成熟、经典的项目管理工具。

需核实：Agent 能力状态（截至 2026-10，Plane 处于 Beta 阶段）；哪个版本包含访客角色与录入表单；开源许可证；自托管整套技术栈的运维成本。

### 4. 通用协作工具（General work tool）

以数据库或任务清单兼任工单追踪器的工作管理或文档工具。适合服务于原本就生活在该工具中的非工程团队，或者工单内容以内容创作、运营、调研为主而非代码的软件工厂。表单是其最大优势：任何人拿到链接即可提交工单。路由依赖灵活的数据库属性，因此每个软件工厂都会设计自己的一套 Schema。研发上下文（diff、PR）需要跳转一步去 Git 托管平台查看。仅提供 SaaS 版本。

- [Notion](https://www.notion.com/help/custom-agents)：以数据库作为工单追踪器；Agent 在数据库发生变更时触发。
- [Asana](https://asana.com/product/ai/ai-teammates)：AI Teammates 可直接接手被指派的任务。
- [ClickUp](https://clickup.com/brain/cloud-agents)：Cloud Agents 会在任务线程中返回 PR。
- [Trello](https://developer.atlassian.com/cloud/trello/guides/rest-api/webhooks/)：看板与列表模式；支持 Webhook 及 Butler 自动化。

需核实：Webhook 的延迟与粒度（截至 2026-10，Notion 会对正文内容变更做批量聚合，延迟一两分钟才到达）；哪个套餐包含 Agent 功能。

### 5. 仓库原生追踪器（Repo-native tracker）

以仓库内文件（JSONL、Markdown）形式存储工单，由 Agent 通过 CLI 或 MCP 服务器编辑，并像代码一样随分支合并。适合单名开发者在本地驱动 Agent 且希望把计划纳入 Git 版本控制，或用作真实工单追踪器之外的单次运行工作记忆。向 Git 托管平台 push 是唯一的触发器，因此编排器必须通过比对文件 diff 来识别变更内容。身份体系沿用 Git 托管平台。外部建单需要通过提交（commit）或 PR 完成，是所有类型中最弱的一档，因此一旦有其他人需要提交工单，软件工厂通常会升级为 Git 托管平台内置追踪器。

- [Beads](https://github.com/steveyegge/beads)：带依赖关系追踪的 JSONL 格式，便于运行自动挑选下一张无阻塞工单。
- [Backlog.md](https://github.com/MrLesk/Backlog.md)：Markdown 格式任务，附带看板视图和 MCP 服务器。

### 6. 自建工单追踪器（Build-your-own）

由软件工厂自己的应用在其自有数据库中保存工单，通常与编排器部署在一起。这就是「自建工单追踪器（Own tracker）」设计。适合工单追踪器*本身就是产品*（例如内部研发平台、面向客户的客服工厂），或没有任何现成模型能契合需求的软件工厂。触发器直接变成函数调用；但下方问题清单中的每一项特性都变成需要自行编写和维护的代码，这也是本 Skill 优先推荐「采购现成服务」的原因。带有 Webhook 的 [Airtable](https://airtable.com/developers/web/api/webhooks-overview) 数据库则属于半自建的中间路线。

## 深入调研

围绕以下决定该槽位选型的核心问题，逐一核查每个候选产品：

- **触发器**：哪些工单变更（创建、贴标签、状态流转、指派、评论、@ 提及）会发出 Webhook 或事件供编排器转化为一次运行？延迟和粒度如何？
- **路由**：一次运行可以读取哪些标签、状态或字段来判断自己所属的任务类型（探索、实现、返工）？
- **讨论串（Thread）**：人类能否在评论中回复 Agent？该回复能否触发下一次运行？
- **身份体系**：是否提供 API 以及独立的机器人身份，使运行能以自身身份操作、人类也能区分 Agent 与同事？机器人账号是否占用付费席位？
- **原生 Agent**：能否直接将工单指派给 Agent？支持哪些 Agent、包含在哪个套餐、如何计量计费？它读取的是指派时的工单快照，还是整条讨论串？
- **外部建单**：工单来源或外部客户如何创建工单：表单、邮件、聊天工具还是 API？哪个套餐解锁这些能力？
- **部署方式**：仅 SaaS 还是支持自托管？采用何种开源协议？

请优先从一手资料中查找答案：API 与 Webhook 参考文档（事件列表、载荷格式、投递与重试规则）、Agent 或应用开发者文档、定价页与套餐对比表，以及更新日志或发布说明。优先查阅这些一手文档，而非博客文章和第三方评测对比站。

最容易过时的信息：Agent 功能及其 Preview/Beta 状态、Agent 计量方式与积分单价、Agent 与表单的套餐门控、速率限制，以及自托管版本的收购、关停与停服日期。Webhook 事件列表与路由模型则相对稳定。

## 长期存在的坑

在设计依赖以下机制前，请逐项核实其是否依然成立：

- **GitHub 的 `GITHUB_TOKEN` 陷阱**：使用默认 `GITHUB_TOKEN` 执行的变更不会触发新的 workflow 运行。若一次运行需要通过贴标签或发评论来触发下一次运行，必须使用 GitHub App 令牌执行操作。
- **指派时刻上下文（Assignment-time context）**：部分原生 Agent 仅在被指派的那一刻读取工单内容，后续补充的上下文只能写在 PR 上。
- **Agent Webhook 要求快速确认（fast acknowledgement）**：编排器应立即返回确认响应，再在后台异步启动运行。
- **通用协作工具的批量合并 Webhook**存在明显延迟；对触发及时性有要求的软件工厂应改用属性变更触发，或换用其他类型的工单追踪器。
