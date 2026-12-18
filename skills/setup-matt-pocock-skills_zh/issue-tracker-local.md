# Issue tracker: 本地 Markdown（Local Markdown）

本仓库的工单和规格说明书（Spec）以 Markdown 文件形式存放在 `.scratch/` 目录下。

## 操作约定

- 每个功能独占一个目录：`.scratch/<feature-slug>/`
- 规格说明书路径为 `.scratch/<feature-slug>/spec.md`
- 实现工单采用一单一个文件的形式，存放在 `.scratch/<feature-slug>/issues/<NN>-<slug>.md`，从 `01` 开始编号，绝不合并写成单个工单总表文件
- 分诊状态记录在每个工单文件顶部的 `Status:` 行中（具体角色字符串见 `triage-labels.md`）
- 评论与讨论记录追加在文件底部的 `## Comments` 标题下

## 当技能说“发布到 issue tracker”时

在 `.scratch/<feature-slug>/` 下创建新文件（如目录不存在则一并创建）。

## 当技能说“获取相关工单”时

直接读取指定路径的文件。用户通常会直接提供文件路径或工单编号。

## 寻路操作（Wayfinding operations）

供 `/wayfinder_zh` 使用。**地图（map）**是一个主文件，每个**子工单（child）**对应一个独立文件。

- **地图（Map）**：`.scratch/<effort>/map.md`（正文包含 Notes / Decisions-so-far / Fog）。
- **子工单（Child ticket）**：`.scratch/<effort>/issues/NN-<slug>.md`，从 `01` 开始编号，正文中写明待解问题。用 `Type:` 行记录工单类型（`research`/`prototype`/`grilling`/`task`）；用 `Status:` 行记录状态（`claimed`/`resolved`）。
- **阻塞依赖（Blocking）**：在文件顶部写明 `Blocked by: NN, NN`。当列出的每一个文件状态均为 `resolved` 时，该工单即解除阻塞。
- **前沿工单（Frontier）**：扫描 `.scratch/<effort>/issues/` 下所有未关闭、未阻塞且未被认领的文件；按编号最小者优先。
- **认领（Claim）**：在开始任何工作前，将 `Status:` 改为 `claimed` 并保存文件。
- **解决（Resolve）**：在 `## Answer` 标题下追加结论，将 `Status:` 改为 `resolved`，然后在 `map.md` 的 `## Decisions so far` 标题下追加一条上下文指针（要点摘要 + 链接）。
