# Git 托管平台（Git hosts）

> 调研于 2026-10，不保证仍为最新状态。请以此建立全局认知，随后自行调研当前选项：产品、定价、限额与测试版状态变化很快。

## 类型划分

### 一体化平台（All-in-one platforms）

将 Git 托管平台与工单追踪器、兼作编排器的 CI 系统以及托管执行器打包在一起，共用同一套事件流和同一套权限模型。单一产品即可同时填补 Git 托管平台、工单追踪器、编排器和执行器四个槽位，其 CI 运行页面往往也能兼顾可观测性平台。每一个 PR、评审、标签和检查事件既是 Webhook 也是原生触发器，因此这类平台拥有最丰富的触发器目录。

**适用场景**：软件工厂刚起步规模较小、代码本来就托管在上面，或用户希望只有一份账单和一套账号登录。这正是 [SKILL.md](SKILL.md) 中的「全托管于 GitHub（All on GitHub）」设计。此类厂商往往也会推出自研 Agent，它们既可能与用户自建的运行竞争，也可以直接接入成为其中一类运行。

- [GitHub](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)：默认首选；提供 Issues、Actions、Apps 以及最庞大的集成生态。
- [GitLab](https://about.gitlab.com/pricing/)：将工单、合并请求（Merge Requests）、CI/CD 与执行器集成于单一产品中，支持 SaaS 与自托管。

### 套件型 Git 托管平台（Suite git hosts）

作为更大软件套件中的一个模块出售，其工单追踪器是同套件下的兄弟产品（Jira、Azure Boards），通过链接和 Webhook 互联。追踪器事件来自另一条独立的事件流，因此编排器需要合并对接两个事件源。

**适用场景**：组织已经在运行该套件，且团队成员日常工作在 Jira 或 Azure Boards 中。软件工厂自然继承该追踪器作为其人机交互界面。

- [Bitbucket Cloud](https://support.atlassian.com/bitbucket-cloud/docs/api-request-limits/)：Atlassian 的 Git 托管平台，与 Jira 及 Bitbucket Pipelines 配套使用。
- [Azure DevOps (Azure Repos)](https://learn.microsoft.com/en-us/azure/devops/integrate/concepts/rate-limits)：在同一个组织下集成 Repos、Boards、Pipelines 和 Entra 身份体系，因此同样可填满全部四个槽位。
- [AWS CodeCommit](https://aws.amazon.com/blogs/devops/aws-codecommit-returns-to-general-availability/)：附带 IAM 身份体系的纯 Git 托管平台；需搭配外部工单追踪器与 CI。

### 自托管 Git 托管平台（Self-hosted git hosts）

运行在用户自有基础设施上的 Git 托管平台，通常与编排器和执行器部署在同一网络中。速率限制由运维人员自主设定，上限取决于硬件能力。用户需自行负责其所填补的每一个槽位的升级、备份与高可用保障。

**适用场景**：代码必须留在内网或物理隔离（air-gapped）环境中、用户希望零按席位收费，或 SaaS API 限额卡住了高频运行的软件工厂。Forgejo 和 Gitea 适合小团队，内置工单系统及兼容 GitHub Actions 的 CI；GitLab 自托管版和 GitHub Enterprise Server 适合中大型组织，并保留了各自的 Apps 与服务账号能力。

- [Forgejo](https://forgejo.org/2026-10-release-v17-0/)：社区治理、轻量级，自带 Forgejo Actions。
- [Gitea](https://about.gitea.com/)：轻量级，自带 Gitea Actions；也提供托管版本。
- [GitLab self-managed](https://about.gitlab.com/install/) 与 [GitHub Enterprise Server](https://docs.github.com/en/enterprise-server@latest)：部署在用户自有基础设施上的完整平台。

### 评审优先与去中心化 Git 托管平台（Review-first and decentralised git hosts）

其评审模型不同于传统的「分支 + PR」形态：例如基于单次提交的补丁集（patchsets）加投票标签，或跨用户自建节点的联邦式仓库。大多数软件工厂工具链默认面向 PR 模型，因此通常需要自行编写更多胶水代码。在 Gerrit 中，自动化检查运行会通过机器人账号投 `Verified` 票，人类则投 `Code-Review` 票。

**适用场景**：团队原本就采用这种评审工作流，或相比生态丰富度更看重去中心化联邦架构。

- [Gerrit](https://www.gerritcodereview.com/)：基于标签投票的补丁集评审；Android 和 Chromium 采用的模型。
- [Tangled](https://blog.tangled.org/ci/)：基于 AT Protocol 的 Git 托管平台，支持堆叠式 PR（stacked PRs）并自带 CI 执行器。

### Agent 原生 Git 托管平台（Agent-native git hosts）

围绕「Agent 作为主要代码作者」构建的新一代 Git 托管平台：支持高吞吐提交、用服务端直读替代克隆仓库，以及按 Agent 归属署名。截至 2026-10，整个品类尚处于早期阶段，门禁能力和速率限制可能尚未公开：请直接向厂商核实。

**适用场景**：软件工厂需要针对同一个大型仓库发起大量并发运行，且克隆耗时或 API 限额成为主要瓶颈。建议先在单个仓库的镜像上试点，并保留 GitHub 作为兜底方案。

- [Cursor Origin](https://cursor.com/origin)：由 Graphite 团队打造，支持 GitHub 同步以及带签名的 PR、评审与推送 Webhook。
- [GitLab next-gen SCM](https://about.gitlab.com/blog/gitlab-next-gen-scm/)：重构后的 GitLab 底层架构，提供免克隆的 Agent API。

### 面向运行的 Git 存储（Git storage for runs）

无界面（headless）、API 优先的 Git 仓库服务，可按需批量创建数千个仓库：仅提供分支、提交与 diff 能力，不含 PR、评审或门禁机制。它们只填补半个槽位，按每次运行签发短生命周期的单仓库令牌。

**适用场景**：各次运行需要廉价的临时工作仓库或 Fork（例如每张工单一个 Fork、存放 Agent 的工作状态），而最终 PR 仍提交到上述某类完整 Git 托管平台上。

- [Cloudflare Artifacts](https://www.cloudflare.com/product/artifacts/)：运行在 Workers 上的 Git 兼容存储；可按任务从基线快速 Fork。
- [Pierre code.storage](https://code.storage/docs)：白标 Git API，支持临时分支。

## 深入调研

围绕以下问题逐一核查每个候选产品：

1. **触发器**：哪些事件（PR 开启、推送、提交评审、添加标签、检查结束）能以 Webhook 形式送达编排器？投递是否带有签名校验？
2. **身份体系**：每次运行能否以专用的机器人（bot）或应用（app）身份操作？这决定了运行操作是否可归因、自动评审运行能否批准另一个身份提交的 PR，以及一次运行的 push 是否会触发下一次运行。
3. **门禁机制**：必需检查（required checks）、必需审批（required approvals）和分支保护在用户当前套餐和仓库可见性下是否可用？机器人是否可加入绕过名单（bypass list）？
4. **速率限制**：所有执行器上的所有运行共享多少 API 额度？按什么维度计量（installation、token、user、workspace）？如何扩容？
5. **覆盖槽位**：同一产品还同时覆盖了工单追踪器、编排器、执行器和可观测性平台中的哪些槽位？

请优先从一手资料中查找答案：REST API 与 Webhook 参考文档、速率限制说明页、定价与套餐对比页、访问令牌或应用开发文档，以及更新日志（changelog）或发布说明（release notes）。

最容易过时的信息：Beta 与 Preview 状态（整个 Agent 原生与 Git 存储品类均如此）、速率限制具体数值、哪个套餐解锁门禁功能，以及因收购、关停和重启导致的可用性变动。例如截至 2026-10，AWS CodeCommit 已重新向新客户开放，而 Bitbucket Data Center 仅作为与 Cloud 绑定的混合许可出售。

## 长期存在的坑

在设计依赖以下机制前，请逐项核实其是否依然成立：

- **GitHub 的 `GITHUB_TOKEN` 会中断触发链。**由内置 Actions 令牌引发的事件不会启动新的 workflow 运行（`workflow_dispatch` 和 `repository_dispatch` 除外），因此若一次运行使用该令牌 push，会悄无声息地阻断下一次运行。请从第一天起就为运行分配 GitHub App 身份。
- **门禁功能往往需要付费套餐。**截至 2026-10，GitHub 私有仓库的 rulesets 需要 Pro、Team 或 Enterprise；GitLab 审批规则需要 Premium；Bitbucket 强制合并检查需要 Premium。
- **速率限制按身份计量，且机器人身份类型会改变限额。**截至 2026-10，GitHub App installation 的限额为每小时 5,000 次请求，而 `GITHUB_TOKEN` 仅为 1,000 次；Bitbucket 用户令牌停留在基础额度，而访问令牌（access tokens）可扩容；Azure DevOps 则根据机器人的访问级别提升其额度。
- **套件型追踪器意味着两条事件流。**编排器必须自行关联并汇聚 Git 托管平台与工单追踪器双边的事件。
