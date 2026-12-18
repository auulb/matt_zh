# GLOSSARY.md 格式规范

## 结构模板

```md
# {上下文名称}

{用一两句话说明这个限界上下文是什么、它为什么存在。}

## 领域语言（Language）

**订单（Order）**：
{用一两句话给出该术语的精准定义}
_避免使用（Avoid）_：采购（Purchase）、交易（Transaction）

**账单（Invoice）**：
在履约交付后，就某笔 **订单（Order）** 向对应 **客户（Customer）** 发出的付款请求。
_避免使用（Avoid）_：票据（Bill）、付款单（Payment request）

**客户（Customer）**：
发起 **订单（Order）** 的个人或组织。
_避免使用（Avoid）_：委托方（Client）、买家（Buyer）、账户（Account）
```

## 编写规则

- **鲜明立场，不和稀泥。** 当同一个概念存在多个叫法时，选定最准确的那一个，把其余同义词统统列在 `_避免使用（Avoid）_`（或 `_Avoid_`）下面。
- **定义保持精炼。** 最多一到两句话。定义它*是什么*，而不是描述它*能干什么*。
- **在定义中加粗引用的其他术语。** 当一条定义提到术语表里的另一个术语时，将其写为 `**订单（Order）**`（或 `**Order**`），让前后语境自然交代二者之间的关系。
- **只收录专属于本项目上下文的术语。** 通用编程概念（如 timeout、错误类型、工具模式）即便项目里大量使用，也不应放进术语表。新增条目前先问自己：这是本业务上下文独有的概念，还是通用编程概念？只收录前者。
- **自然聚类时再分小标题。** 当术语自然分成若干簇时，用子标题分组；如果所有术语都属于同一个高度内聚的领域，直接用扁平列表即可。

## 单上下文仓库 vs 多上下文仓库

**单上下文（大多数仓库）：** 在仓库根目录放一份 `GLOSSARY.md`。

**多上下文：** 在仓库根目录放一份 `GLOSSARY-MAP.md`，列出所有上下文、它们各自的存放路径，以及上下文之间的协作关系：

```md
# Glossary Map（术语表地图）

## 上下文列表（Contexts）

- [Ordering](./src/ordering/GLOSSARY.md)：接收并追踪客户订单
- [Billing](./src/billing/GLOSSARY.md)：生成账单并处理收款
- [Fulfillment](./src/fulfillment/GLOSSARY.md)：管理仓库拣货与物流发货

## 上下文关系（Relationships）

- **Ordering → Fulfillment**：Ordering 发布 `OrderPlaced` 事件；Fulfillment 消费该事件并启动拣货
- **Fulfillment → Billing**：Fulfillment 发布 `ShipmentDispatched` 事件；Billing 消费该事件并生成账单
- **Ordering ↔ Billing**：共享 `CustomerId` 与 `Money` 类型定义
```

本 skill 会自动推断当前仓库适用哪种结构：

- 若存在 `GLOSSARY-MAP.md`，读取它以定位各个上下文
- 若只存在根目录下的 `GLOSSARY.md`，则为单上下文结构
- 若两者均不存在，则在第一个术语敲定时按需延迟创建根目录 `GLOSSARY.md`

当仓库存在多个上下文时，自动推断当前话题归属哪一个；如果不明确，直接向用户确认。
