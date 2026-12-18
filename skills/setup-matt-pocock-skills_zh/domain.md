# 领域文档（Domain Docs）

本文件规定工程类技能在探索代码库时，应如何读取和遵循本仓库的领域文档。

## 探索代码前，先读取以下文档

- 仓库根目录下的 **`GLOSSARY.md`**，或者
- 若仓库根目录存在 **`GLOSSARY-MAP.md`**：它指向每个上下文各自的 `GLOSSARY.md`，请读取与当前主题相关的每一份术语表。
- **`docs/adr/`**：读取与即将改动区域相关的 ADR。在多上下文仓库中，还需检查 `src/<context>/docs/adr/` 下针对特定上下文的架构决策。

如果上述文件不存在，**静默继续即可**。不要提醒它们缺失，也不要建议提前创建它们。`/domain-modeling_zh` 技能（通过 `/grill-with-docs_zh` 和 `/improve-codebase-architecture_zh` 触发）会在术语或架构决策真正落地时按需懒创建这些文件。

## 目录结构

单上下文仓库（绝大多数仓库）：

```
/
├── GLOSSARY.md
├── docs/adr/
│   ├── 0001-event-sourced-orders.md
│   └── 0002-postgres-for-write-model.md
└── src/
```

多上下文仓库（根目录存在 `GLOSSARY-MAP.md`）：

```
/
├── GLOSSARY-MAP.md
├── docs/adr/                          ← 系统级架构决策
└── src/
    ├── ordering/
    │   ├── GLOSSARY.md
    │   └── docs/adr/                  ← 特定上下文的架构决策
    └── billing/
        ├── GLOSSARY.md
        └── docs/adr/
```

## 遵循术语表的词汇

当你的产出提及领域概念时（无论是在工单标题、重构提案、排查假设还是测试名称中），都必须使用 `GLOSSARY.md` 中定义的规范术语。不要漂移到术语表明确规避的同义词上。

如果你需要的概念尚未出现在术语表中，这是一个信号：要么你正在引入项目并不使用的生造词（请重新斟酌），要么这里确实存在领域词汇缺口（请记录下来，留给 `/domain-modeling_zh` 补充）。

## 显式标出 ADR 冲突

如果你的方案或产出与现有 ADR 相矛盾，必须明确将其暴露出来，切勿悄无声息地覆盖：

> _与 ADR-0007（事件溯源订单）冲突，但值得重新讨论，因为……_
