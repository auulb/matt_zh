# 执行器（Runners）

> 调研于 2026-10，不保证仍为最新状态。请以此建立全局认知，随后自行调研当前选项：产品、定价、限额与测试版状态变化很快。

执行器必须是**一次性的（disposable）**：每次运行都在全新机器上启动，结束后不留下任何状态。有五种类型可以填补该槽位，它们的核心差异在于谁掌控 Agent 循环（agent loop）以及谁掌控底层机器：

| 类型 | Agent 循环归属 | 机器归属 | 同时可填补的槽位 |
| --- | --- | --- | --- |
| CI 执行器（CI runner） | 自有，运行在 CI job 内 | CI 厂商或自有 | 编排器、可观测性平台 |
| MicroVM API | 自有，运行在编排器或执行器内 | 服务商 | 无 |
| 一体化 Agent 平台（Bundled agent platform） | 厂商 | 厂商 | 部分编排器、可观测性平台 |
| 自带工作节点（Bring-your-own worker） | 厂商 | 自有 | 部分编排器、可观测性平台 |
| 自有 VPS 或容器（Own VPS or containers） | 自有 | 自有 | 无 |

执行器选型可以按任务/运行粒度混搭：例如评审运行使用廉价的 CI 执行器，而实现运行使用 MicroVM，这是非常常见的设计。

## CI 执行器（CI runners）

每个 CI job 启动一台全新的 VM 或 Pod，由 Git 托管平台自带的工作流引擎拉起；Agent CLI 只是该 job 中的一个步骤。编排器通过工作流触发条件（issue、PR、定时计划、手动触发）启动运行，并通过并发组（concurrency group）防止两次运行同时操作同一张工单。托管执行器天然具备一次性特征；自托管执行器则通过临时模式（ephemeral mode）实现——每个 job 对应一个 Pod，结束后销毁。按分钟计费。

**适用场景**：Git 托管平台为 GitHub 或 GitLab，且所有触发器都是 Git 托管平台事件或定时器：workflow 文件本身充当编排器，运行页面充当可观测性平台，一款产品即可填满三个槽位。

起步参考：
- [GitHub Actions](https://docs.github.com/en/actions/reference/limits)：全 GitHub 软件工厂的默认之选；另见[定价文档](https://docs.github.com/en/billing/reference/actions-runner-pricing)。
- [Claude Code GitHub Action](https://code.claude.com/docs/en/github-actions)：将 Claude Code 作为工作流步骤运行。
- [GitLab hosted runners](https://docs.gitlab.com/ci/runners/hosted_runners/linux/)：每个 job 分配一台临时 VM。
- [Actions Runner Controller](https://docs.github.com/en/actions/concepts/runners/actions-runner-controller)：自托管方案，在用户自己的 Kubernetes 上按 job 启动临时 Pod。

## MicroVM APIs

通过一次 SDK 调用，在约一秒内创建一台隔离的 MicroVM（厂商常称之为「sandbox / 沙箱」）；编排器向其中执行命令，或在其内部启动 Agent CLI。按 vCPU 和内存的秒数计费。编排器为每次运行新建一台、结束后立即销毁，并设置超时时间作为兜底。厂商通常也提供持久化特性（暂停/恢复、快照、持久化卷）；软件工厂只应将其用作缓存，而把跨运行的记忆保留在工单追踪器、Git 托管平台和编排器中。

**适用场景**：软件工厂拥有独立编排器（自建服务、队列），需要大量短生命周期的并发运行且不想运维机器。横向比较时重点关注最大运行耗时、并发上限以及等待模型响应期间是否计费：截至 2026-10，Vercel 仅按活跃 CPU 计费，因此等待模型推理的时间几乎免费。

起步参考：[E2B](https://e2b.dev/pricing)、[Daytona](https://www.daytona.io/pricing)、[Modal Sandboxes](https://modal.com/docs/guide/sandboxes)、[Vercel Sandbox](https://vercel.com/docs/vercel-sandbox/pricing)。

## 一体化 Agent 平台（Bundled agent platforms）

自带执行器的托管编程 Agent：厂商为每次运行分配全新的 VM 或容器，在其中运行厂商自有的 Agent 循环，并推送分支或提交 PR。运行结束后只有分支得以留存。运行可通过 Git 托管平台或工单追踪器中的 @ 提及或指派、聊天消息、定时计划或 HTTP 调用启动，因此该平台填补了大部分编排器职责；其会话记录视图则填补了可观测性平台槽位。费用通常打包在席位/订阅内，或按次计费。

**适用场景**：用户希望活动部件越少越好，并且认可该厂商的 Agent 表现。请务必确认其触发器覆盖用户所使用的工单追踪器。

起步参考：
- [Claude Code cloud](https://code.claude.com/docs/en/claude-code-on-the-web)，搭配 [scheduled tasks](https://code.claude.com/docs/en/routines) 实现 cron、API 与 GitHub 事件触发。
- [Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview)：API 优先架构；针对指定环境创建运行并流式接收事件。
- [Codex cloud](https://developers.openai.com/codex/cloud)：每个任务分配一个独立容器。
- [Copilot coding agent](https://docs.github.com/en/copilot/concepts/agents/coding-agent/about-coding-agent)：将 issue 指派给 Copilot 即可触发；其底层执行器为 GitHub Actions runner。

## 自带工作节点（Bring-your-own worker）

一体化平台保留了它的 Agent 循环与运行队列，但具体的工具调用落在用户自托管的工作节点（worker）上执行。工作节点主动向厂商发起出站轮询，认领一次运行、执行完毕后退出：形态上与自托管 CI 执行器如出一辙。一次性保障由用户自行负责：将工作节点运行在 Kubernetes 或 MicroVM API 之上，确保每次运行获得全新磁盘。成本为厂商席位或用量费加上用户自有机器费用。

**适用场景**：用户想采用一体化 Agent 平台，但运行必须访问内网、数据必须留在自有机器上，或需要专用硬件。

起步参考：[Claude Code self-hosted environments](https://code.claude.com/docs/en/self-hosted-environments)、[Cursor self-hosted pool](https://cursor.com/docs/cloud-agent/self-hosted-pool)、[Copilot coding agent on ARC](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/customize-the-agent-environment)。

## 自有 VPS 或容器（Own VPS or containers）

用户租用或自管的机器，每次运行启动一个全新容器（或机器）：宿主机可以连续运行数月，而容器只存活一次运行。最大运行耗时完全由编排器设定的截止时间决定。一次性保障通过 `docker run --rm`、配置了 `ttlSecondsAfterFinished: 0` 的 Kubernetes Job，或在结束时销毁机器来实现；任何缓存都放在下一次运行视为「可有可无」的路径下。费用为包月固定价，或按运行秒数计费。

**适用场景**：单次运行耗时长、负载稳定或计算密集、小时单价是主要考量，或已有服务器正在托管编排器。

起步参考：[Fly Machines](https://docs.fly.io/machines/overview)（[定价](https://docs.fly.io/about/pricing)）、[Hetzner Cloud](https://www.hetzner.com/cloud/) 加 Docker、[Kubernetes Jobs](https://kubernetes.io/docs/concepts/workloads/controllers/job/)。

## 深入调研

### 决定该槽位选型的核心问题

结合软件工厂的实际运行需求，逐一核查每个候选方案：

1. **编排器如何启动它？**是通过工作流触发器、SDK 调用、@ 提及、HTTP 请求，还是由工作节点认领厂商队列？这是否与设计中已选定的编排器契合？
2. **最大运行耗时和并发上限是多少？**查清各套餐档位的默认超时时间、硬性上限以及触发上限后的行为，对照设计中最长的单次运行与最高并发峰值。
3. **成本结构是什么？**按分钟、按 vCPU 与内存秒数、仅按活跃 CPU、按次、按席位还是按月固定计费？等待模型响应的时间是否计费？模型 Token 费用是含在价格内还是另计？
4. **如何实现一次性保障？**默认全新环境、通过临时标志位开启，还是依赖编排器自行销毁清理？提供了哪些持久化特性，设计上能否将它们严格限定为缓存？
5. **一次运行能访问什么网络与密钥？**是否支持私有网络访问、出站防火墙或白名单，密钥如何注入执行器，以及还有谁能读取这些密钥？
6. **还同时填补了哪些其他槽位？**统计其能直接读取的触发器作为编排器覆盖度，并将其运行页面或会话记录视图作为可观测性平台覆盖度。

### 信息来源

- 厂商的**限额/配额页面（limits / quotas）**和**定价页面**，而非营销首页。
- 创建调用的 **SDK 或 API 参考文档**：查看超时、生命周期和网络参数。
- **安全与网络文档**：查看防火墙、白名单与密钥管理机制。
- **更新日志或发布说明**：核查 Beta、Preview 与 GA 状态，以及套餐门控（Team、Enterprise）。
- 对于 CI 执行器，查阅 Git 托管平台的**计费文档**。

### 最容易过时的信息

- **价格与免费额度。**例如截至 2026-10，GitHub 曾宣布对自托管执行器按分钟收费，随后又宣布推迟。
- **Beta、Preview 与抢先体验状态**，以及各套餐解锁的功能。截至 2026-10，Claude Managed Agents 与 Claude Code self-hosted environments 均处于 Beta 阶段。
- 各套餐档位的**默认超时时间与最大运行耗时**。
- 一体化平台的**触发器集成范围**：支持从哪些工单追踪器和聊天工具启动运行。
- **启动耗时**，厂商公布的通常只是宣传数据；若对启动速度敏感，请亲自实测。

上述品类特征（谁掌控循环、谁掌控机器、填补了哪些槽位）变化非常缓慢；相比文档中的任何具体数字，应更信赖这些底层结构特征。
