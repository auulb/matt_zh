# Skill 机制说明（Skill mechanics）

本文档是 [`writing-for-agents_zh`](SKILL.md) 中专门针对 Skill 的分支：聚焦于当文档形态为 Skill 时有哪些专属差异（frontmatter、调用方式选择以及路由型 Skill）。其余所有通用写作原则均见主文档 `SKILL.md`。

## 调用方式（Invocation）

共有两种选择，本质上是在两种负载之间做权衡：

- **模型自动调用（model-invoked）**的 Skill 保留面向模型的 `description`，从而允许 Agent 自主触发它，也允许其他 Skill 调用它。你依然可以手动输入名称来调用它：模型自动调用始终*包含*用户手动触达的能力；加上 `description` 只会增加 Agent 自主发现的路径，绝不会剥夺人类的手动入口。这份 `description` 就是该 Skill 的顶层上下文指针，且强制常驻上下文：用永久的上下文负载，换取可自动发现性。此外，一份纯参考性质的模型自动调用 Skill 也是存放共享参考资料的合适去处：其他 Skill 可以通过调用它来读取，使多个 Skill 共用的参考信息集中在单一位置。实现机制：不设置 `disable-model-invocation`，并撰写面向模型的 `description` 列出各触发分支（完整适用 `SKILL.md` 中的指针撰写规则）。
- **用户手动调用（user-invoked）**的 Skill 会把 `description` 从 Agent 的感知范围中剥离：只有人类手动输入它的名称才能调用它，其他任何 Skill 都无法触发它。它带来的上下文负载为零，但会消耗人类的认知负载——你本人成了索引，必须记得它的存在。实现机制：设置 `disable-model-invocation: true`；此时 `description` 变为面向人类阅读的一句话摘要，去掉面向模型的触发分支列表。

只有当 Agent 必须能够自主找到该 Skill，或者另一个 Skill 必须调用它时，才选择模型自动调用。如果它永远只需要人工手动触发，就设为 user-invoked，彻底免去上下文负载。

如果两份 user-invoked 的 Skill 共同需要同一份参考资料，这份资料既不能放在前者里，也不能放在后者里：因为都没有暴露给模型的 `description`，它们互相无法调用。请将其下沉为 Skill 系统之外的一份普通文件，作为任意 Skill 都可以指向的外部参考。

## 按调用方式拆分（Splitting by invocation）

这是拆分原则中面向调用方式的一维（按序列拆分见 `SKILL.md`）：当你拥有一个足够独立的引导词、希望它能单独触发某项能力（而且是你真正在提示词里会用到的触发词），或者有其他 Skill 必须能够触达它时，就可以将其拆分为一个独立的模型自动调用 Skill。每拆出一个，都要为其新增的常驻 `description` 支付上下文负载，因此这份“可被独立触达的能力”必须值回票价。

## 路由型 Skill（Router skills）

当 user-invoked 的 Skill 越积越多、超出人类记忆上限时，堆积起来的认知负载可以通过**路由型 Skill（router skill）**来化解：创建一个 user-invoked 的总入口 Skill，在其中列出其余各 Skill 的名称及各自的适用场景，这样人类只需要记住这一个 Skill，而不必记住几十个。注意，它只能给出建议提示，绝无法替你直接触发它们：因为 user-invoked Skill 对模型不可见，除了人类手动输入之外，没有任何机制能直接触发它们。
