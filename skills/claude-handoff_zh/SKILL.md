---
name: claude-handoff_zh
description: "[中文] 将当前对话交接给一个全新的后台 Agent，立即接着继续处理任务。"
argument-hint: "下一个会话将用于处理什么任务？"
disable-model-invocation: true
---

为当前对话撰写一份交接摘要，使一个全新的 Agent 能够无缝接手继续工作。将摘要保存到用户操作系统的临时目录中，然后以该摘要作为初始提示词启动一个后台 Agent：`claude --bg --name "<描述性名称>" -- "$(cat <摘要文件路径>)"`。通过文件传参可以避免 Shell 执行摘要中的反引号或展开 `$` 变量。该后台 Agent 会在当前工作目录中启动并立即返回；用户可通过 `claude agents` 管理它。

务必通过 `-n`/`--name` 传入一个具有描述性的名称（例如 `--name "修复登录 Bug"`）；它会设置任务列表、会话选择器和终端标题中显示的会话名称。

在摘要中包含一个“推荐使用的 Skills（suggested skills）”章节，指明下一个 Agent 应使用哪些技能（通过 Skill 工具调用，或对设置了 `disable-model-invocation: true` 的 `*_zh` 技能指明读取其 `SKILL.md`）。

不要重复抄录已经记录在其他产物（Spec、计划、ADR、Issue、Commit、Diff 等）中的内容，直接以文件路径或 URL 引用即可。

务必脱敏并移除所有敏感信息，例如 API Key、密码或个人身份信息（PII），因为该摘要将直接作为新 Agent 的提示词。

如果用户在调用时传入了参数，将其视为对下一个会话核心关注点的说明，并据此定制交接摘要的内容。
