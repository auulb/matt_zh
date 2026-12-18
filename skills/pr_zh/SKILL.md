---
name: pr_zh
description: "[中文] 用于撰写清晰规范的 Pull Request（PR）正文。"
disable-model-invocation: true
metadata:
  credits:
    skill: show-me
    author: Dex Horthy
    organisation: Humanlayer
    url: "https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md"
---

使用以下模板撰写 PR 正文：

```markdown
## Summary

<架构图、diff 简图或树状图>

## Evidence

- **Before:** <截图 / 命令输出 / 失败的测试运行结果>
  **After:** <截图 / 命令输出 / 通过的测试运行结果>

## Merge Danger

**Door:** <单向门（one-way）或双向门（two-way）>

<可选：补充说明>

**Blast Radius:** <一词或极简短语概括影响范围>

<可选：合并后可能引发的连锁影响>
```

## 各章节说明

跳过一切寒暄铺垫，行文力求精炼。使用用户 `GLOSSARY.md` 中的领域语言。

### Summary（变更摘要）

选用能把核心要点讲清楚的最小视图。

- 用伪代码展示逻辑或算法：

```text
on(save)
  if content is unchanged
    return cached result
  write new content
  return fresh result
```

- 用调用树展示运行时控制流：

```text
submitForm
  createSession
    persistPrompt
    launchAgent
  navigateToSession
```

- 用组件树展示 UI 结构，并标出关键的状态与模块边界：

```text
<SessionPage> (apps/example/src/routes/session.tsx)
  useSessionEvents()
  <SessionToolbar>
    <RunSkillButton> (packages/ui)
```

- 用浅层文件树展示文件职责或大范围重构：

```text
src/
├── commands/       # 解析用户操作
├── sessions/       # 持有会话状态
└── transport/      # 发送 API 请求
```

- 用 Mermaid 展示组件交互、控制流或数据流：

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Daemon
    User->>UI: choose command
    UI->>Daemon: send expanded prompt
    Daemon-->>UI: stream result
```

- 当重点在于“改了什么”且周围结构原本就存在时，使用 `diff`，并让 diff 的形态与主题匹配。

组件变更示例：

```diff
 <SessionPage>
   useSessionEvents()
   <SessionToolbar>
+    <RunSkillButton />
   <SessionTimeline>
+    <SkillResultCard />
```

文件目录结构变更示例：

```diff
 src/
 ├── commands/
+│   └── show-me.ts       # 展开斜杠命令
 ├── sessions/
-└── transport.ts
+└── transport/
+    ├── client.ts
+    └── stream.ts
```

调用树或调用栈变更示例：

```diff
 submitForm
   createSession
     persistPrompt
+    expandSkillMention
     launchAgent
-  navigateToSession
+  navigateToSession
+    subscribeToEvents
```

状态或控制流变更示例：

```diff
 on(save)
-  write content
+  if content is unchanged
+    return cached result
+  write new content
+  invalidate cache
```

- 当大部分代码都是新增的、省略上下文会掩盖归属权或执行顺序、或者评审者需要一个可直接复制的目标形态时，展示完整代码块：

```ts
function expandSkill(command: string): string {
  const skillName = command.slice(1);
  return `use the ${skillName} skill`;
}
```

#### 排布指导

把每一张视觉图紧挨着它所支撑的简短说明放置。只保留回答当前问题或澄清当前讨论选项所必需的调用、文件、props、状态与边界。

你可以只用其中一种视图，也可以组合使用几种，但几乎不可能全部用上。根据实际情况判断，不要把评审者淹没在信息里。

### Evidence（验证证据）

提供改动确实生效的具体证据，并呈现变更前与变更后的对比。

截图属于 S 级证据——只要环境支持且改动涉及视觉变化，优先提供截图。

基于实际执行的证据属于 A 级证据，例如测试结果、控制台输出。可以用伪代码展示那个从“原本失败”变为“现在通过”的具体测试用例。

### Merge Danger（合并风险）

说明这次变更是单向门（one-way door）还是双向门（two-way door）。双向门可以轻松走回头路，单向门则不行。回滚成本低的 PR 风险更低；涉及破坏性操作或难以逆转的决策则属于单向门。

爆炸半径（Blast Radius）指本次 PR 引入变更的潜在影响面或波及范围。尽量考虑所有可能性，例如布局偏移（layout shift）、破坏下游调用方兼容性、移动端响应式异常等。
