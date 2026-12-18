---
name: implement_zh
description: "[中文] 根据已有的需求规格（Spec）或一组工单（Tickets）来具体实现功能。"
disable-model-invocation: true
---

根据用户在 Spec 或工单中描述的内容实现相应功能。

如果用户传入了工单编号或引用，先从 issue tracker 中拉取该工单（及其关联的 Spec，如有），并在开工前说明工单标题。如果引用存在歧义，先向用户确认。

尽可能在预先约定的接缝（seam）处，读取同级目录下的 [`../tdd_zh/SKILL.md`](../tdd_zh/SKILL.md) 并遵循 `tdd_zh` 流程进行开发。

开发过程中定期运行类型检查和单个测试文件，结束前运行一次完整测试套件。

完成后，将改动提交（commit）到当前分支。

随后读取同级目录下的 [`../code-review_zh/SKILL.md`](../code-review_zh/SKILL.md)，按 `code-review_zh` 流程审查本次会话产生的所有提交，并将审查后的修复结果以新提交的形式追加在顶部。
