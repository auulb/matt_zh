# 可观测性平台（Observability platforms）

> 调研于 2026-10，不保证仍为最新状态。请以此建立全局认知，随后自行调研当前选项：产品、定价、限额与测试版状态变化很快。

用于填补可观测性平台槽位——或者决定有意留空（「无」）的选型指南。不同类型按**人类需要在一次运行内部看到什么**来划分：运行日志、Agent 链路追踪（将每次模型调用和工具调用记录为一条 span），或将该链路追踪与用户系统的其余部分串联起来。自托管与 SaaS 的选择横跨后三种类型。当需要让某次运行根据可观测性平台发现的异常采取行动时，请将该平台设为工单来源：由监控器创建工单，再由运行读取该工单。

## 执行器如何接入

所有类型都通过以下五种接入方式（hook）之一接收数据。在填补该槽位时，请同时写明所用产品与接入方式。

- **框架原生 OTel（Harness OTel）**：Agent 运行框架自身导出 OpenTelemetry 数据。Claude Code 与 Claude Agent SDK 通过 `CLAUDE_CODE_ENABLE_TELEMETRY=1` 及 `OTEL_*` 环境变量启用（提示词与工具输出为可选开启）；Codex CLI 则在 `config.toml` 中配置 `[otel]` 区块。（[Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/observability)、[Claude Code](https://code.claude.com/docs/en/monitoring-usage)、[Codex config](https://developers.openai.com/codex/config-advanced)）
- **平台推送（Platform push）**：由模型平台代为推送链路追踪，例如 Claude Managed Agents 向 Claude Console 中配置的 OTLP 目标推送。（[Claude docs](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api)）
- **SDK 包装器（SDK wrapper）**：在执行器代码中加一行调用，例如 LangSmith 的 `configure_claude_agent_sdk()`。
- **Hook 插件（Hook plugin）**：由 Claude Code Hook 在每次 Stop 时读取会话记录（transcript）并上报，例如 Langfuse 的 Claude Code 插件。
- **网关代理（Gateway）**：将执行器的模型 base URL 指向一个带日志记录的代理。执行器侧零代码改动，但只能看到模型调用：运行框架内部的工具调用对其不可见。

OpenTelemetry 是通用传输协议：框架原生 OTel 与平台推送可以对接任意 OTLP 后端。GenAI 语义约定（`invoke_agent`、`chat`、`execute_tool` 等 span）仍在演进收敛中，因此 span 名称可能会随版本变动。（[OTel GenAI agent spans](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-agent-spans)）

## 类型 1：无（执行器或编排器产品已展示足够信息）

**形态**：人类直接在执行器或编排器自带界面中查看每次运行：例如 CI 运行页面、沙箱仪表盘，或作为运行产物（artifact）保存的 Agent 会话记录。无需额外开发接入钩子，自托管程度与执行器一致，且费用已包含在执行器成本中。

**适用场景**：每天只有少量运行、由单人盯盘，关注的问题仅仅是「失败了吗？打印了什么？」。大多数软件工厂都从这里起步，直到需要跨运行检索、按运行汇总 Token 与费用，或需要超过执行器默认期限的数据留存时，才会向更高形态演进。

**起步参考**：[GitHub Actions run logs](https://docs.github.com/en/organizations/managing-organization-settings/configuring-the-retention-period-for-github-actions-artifacts-and-logs-in-your-organization)、[E2B sandbox logs and metrics](https://e2b.dev/docs)、[Daytona sandbox telemetry](https://www.daytona.io/docs/en/observability/otel-collection/)、[OpenAI Agents SDK traces](https://openai.github.io/openai-agents-python/tracing/)。许多沙箱产品本身支持通过 OTLP 转发这些数据，这正是平滑迁移到类型 2 的路径。

**核实要点**：各执行器产品的日志留存天数；部分沙箱留存时间极短（截至 2026-10，Daytona 仅保留 3 天）。

## 类型 2：LLM 与 Agent 链路追踪平台

**形态**：专为 Agent 链路追踪设计的后端：将每次运行呈现为由模型调用与工具调用构成的树状结构，附带 Token 成本、提示词与会话视图，通常还叠加了评测（evals）与数据集功能。

**适用场景**：人类需要在大量运行中追问「Agent 当时为什么这么做？」；复盘运行或人类需要横向对比多次运行；需要按单次运行汇总 Token 消耗。自托管开源方案可将完整会话记录留在内部环境。

**类型特征**：支持框架原生 OTel、SDK 包装器或 Hook 插件，通常也支持平台推送。按数据量计费，而 Agent 运行往往产生大量 span（每次工具调用即产生一条 span），因此应按「每次运行」而非「每次请求」做预算。

**起步参考**：[Langfuse](https://langfuse.com/pricing) 与 [Arize Phoenix](https://phoenix.arize.com)（开源，支持自托管）、[LangSmith](https://www.langchain.com/pricing-langsmith)、[Braintrust](https://www.braintrust.dev/pricing)。

**核实要点**：免费额度上限、计费单位（trace、span、unit 或 GB；Braintrust 已于 2026-03 切换为按 GB 计费）、哪个套餐解锁自托管，以及当前归属权与维护状态。

## 类型 3：通用 APM 与日志后端

**形态**：用户现有的可观测性技术栈（涵盖所有服务的日志、指标与分布式链路追踪），额外提供 Agent 或 LLM 视图。

**适用场景**：团队已经为该平台付费；需要将软件工厂的运行与业务应用自身的链路追踪串接起来（Agent SDK 会透传 `TRACEPARENT`，使一次运行嵌套在调用方的链路追踪内）；或者已有的监控器工单来源本就从该平台读取数据。

**类型特征**：框架原生 OTel 可直连厂商的 OTLP 端点。按 GB、事件数或主机数计费，因此软件工厂的数据量在已有大盘账单中微不足道，但若专门为此新购一套则可能带来意料之外的开销。

**起步参考**：[Datadog Agent Observability](https://www.datadoghq.com/product/llm-observability/)、[Grafana Cloud](https://grafana.com/pricing/)、[Honeycomb](https://www.honeycomb.io/pricing)、[SigNoz](https://signoz.io/pricing/)（开源）。

**核实要点**：Agent 视图处于 GA 还是 Preview 状态、为哪些运行框架提供了官方接入指南，以及免费额度体量。

## 类型 4：带请求日志的 LLM 网关

**形态**：架设在执行器与模型提供商之间的代理，记录每一次请求和响应，并附带模型路由、密钥管理、预算控制与缓存能力。

**适用场景**：用户希望为每次运行设置花费上限，或为多个执行器统一管理密钥库，日志记录是顺带获得的能力；或者所用运行框架本身不具备导出能力。它只能看到模型调用，因此若需观测工具调用，需与类型 2 或类型 3 搭配使用。

**起步参考**：[LiteLLM Proxy](https://docs.litellm.ai/docs/proxy/logging)（开源，可将日志转发至 Langfuse 或 OTel）、[Portkey](https://portkey.ai/pricing)。

**核实要点**：SaaS 版本的按请求计费单价，以及产品是否仍在积极维护（截至 2026-10，Helicone 在被收购后已进入维护模式）。

## 深入调研

围绕决定该槽位选型的核心问题，逐一核查每个候选产品：

1. **执行器或编排器自身是否已经展示得足够清晰？**将人类的实际需求（跨运行检索、单次运行成本、留存周期）与运行页面或沙箱仪表盘已有能力进行对比。若已满足，则有意选择「无」。
2. **Agent 运行框架如何导出链路追踪？**先确认所用框架支持上述五种接入方式中的哪几种，再核对目标产品能接收哪几种。确认工具调用是否作为独立 span 上报，以及提示词与工具输出是否需要显式开启。
3. **是否支持自托管？**核查开源协议、哪个套餐允许自托管，以及部署依赖。当会话记录必须留在内网时，这是决定性因素。
4. **成本模型是什么？**明确计费单位、免费额度，并按「每次工具调用产生一条 span」估算单次运行消耗，再乘以日均运行次数。
5. **数据留存多久？**对照各套餐的留存天数，评估出现运行故障时人类通常需要回溯多远。

**信息来源**：厂商定价页（计费单位、套餐、留存期）；厂商针对具体运行框架的集成文档；运行框架自身的监控文档（导出哪些数据、哪些标志位处于 Beta）；OpenTelemetry GenAI 语义约定；产品的代码仓库（协议与发版活跃度）；厂商的更新日志或博客（归属权变动）。

**最容易过时的信息**：免费额度与价格；Beta 与 Preview 标志位（Claude Code 链路追踪导出、Console 平台推送、厂商 Agent 视图）；归属权与维护状态；计费单位；留存天数；GenAI span 命名规范。
