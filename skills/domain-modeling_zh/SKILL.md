---
name: domain-modeling_zh
description: "[中文] 构建并打磨项目的领域模型。用于讨论代码库术语、编写或修改 GLOSSARY.md（术语表），以及记录或更新架构决策记录（ADR）。"
disable-model-invocation: true
---

# 领域建模（Domain Modeling）

在设计过程中主动构建并持续打磨项目的领域模型。这是一项*主动*实践：质疑含糊术语、构造边界场景、并在概念和决策定型的那一刻立即把它们写入术语表和 ADR。（仅仅*读取* `GLOSSARY.md` 来查词汇并不属于本 skill——那是任何 skill 顺手就能做的一行习惯。本 skill 专用于你在**修改和塑造**领域模型，而非仅仅消费它的时候。）

## 文件结构

大多数仓库只包含单一的 [限界上下文（bounded context）](https://martinfowler.com/bliki/BoundedContext.html)（DDD 意义上的概念）：

```
/
├── GLOSSARY.md
├── docs/
│   └── adr/
│       ├── 0001-event-sourced-orders.md
│       └── 0002-postgres-for-write-model.md
└── src/
```

如果根目录下存在 `GLOSSARY-MAP.md`，则说明该仓库包含多个限界上下文。地图文件指明了每个上下文所在的位置：

```
/
├── GLOSSARY-MAP.md
├── docs/
│   └── adr/                          ← 系统级全局决策
├── src/
│   ├── ordering/
│   │   ├── GLOSSARY.md
│   │   └── docs/adr/                 ← 上下文专属决策
│   └── billing/
│       ├── GLOSSARY.md
│       └── docs/adr/
```

按需延迟创建文件（Create files lazily）：只在真正有内容要写时才建。如果尚无 `GLOSSARY.md`，等第一个术语敲定时再创建；如果尚无 `docs/adr/`，等需要记录第一份 ADR 时再创建。

## 会话期间的实践准则

### 对照术语表提出质疑

当用户使用的术语与 `GLOSSARY.md` 中现有定义冲突时，立即点出来：「你的术语表把『取消（cancellation）』定义为 X，但你刚才听起来指的是 Y。到底以哪个为准？」

### 打磨模糊用词

当用户使用了含糊或一词多义的词汇时，提出精准的标准术语：「你一直在说『账户（account）』——你指的是客户（Customer）还是用户（User）？这两者是不同的概念。」

### 用具体场景做压力测试

在讨论领域实体之间的关系时，构造具体业务场景对其进行压力测试。主动设想能够探测边界条件的案例，倒逼用户把概念之间的界限说清楚。

### 与现有代码交叉核对

当用户陈述某项机制的工作方式时，核对实际代码是否与之吻合。如果发现矛盾，直接摆上台面：「你的代码里取消操作是整单取消 Order，但你刚才说支持部分取消。以哪个为准？」

### 随手即时更新 GLOSSARY.md

每当一个术语达成一致，当场就更新 `GLOSSARY.md`。不要攒到最后一起补：随敲定随记录。格式规范遵循 [GLOSSARY-FORMAT.md](./GLOSSARY-FORMAT.md)。

`GLOSSARY.md` 必须完全不含任何实现细节。切勿把 `GLOSSARY.md` 当成需求 Spec、草稿本或实现决策存放处——它只是一份纯粹的术语表，别无他用。

### 克制地提议创建 ADR

只有当以下三条**全部满足**时，才提议新建一份 ADR：

1. **难以逆转（Hard to reverse）**：日后反悔修改的代价相当可观
2. **缺乏背景时会令人困惑（Surprising without context）**：未来的读者看到代码会纳闷「当初怎么会这么设计？」
3. **真实权衡的结果（The result of a real trade-off）**：当时确实存在多个可行的备选方案，而你们出于明确原因选择了其中一个

只要缺少其中任何一条，就不要写 ADR。格式规范遵循 [ADR-FORMAT.md](./ADR-FORMAT.md)。
