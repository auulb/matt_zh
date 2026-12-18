# 何时使用 Mock

只在**系统边界（system boundaries）**处使用 Mock：

- 外部 API（支付、邮件等）
- 数据库（视情况而定——更推荐使用测试数据库）
- 时间 / 随机数
- 文件系统（视情况而定）

不要 Mock 以下内容：

- 你自己的类 / 模块
- 内部协作者
- 任何由你掌控的代码

## 为可 Mock 性而设计

在系统边界处，把接口设计得易于 Mock：

**1. 使用依赖注入（Dependency Injection）**

将外部依赖作为参数传入，而不是在内部直接实例化：

```typescript
// 易于 Mock
function processPayment(order, paymentClient) {
  return paymentClient.charge(order.total);
}

// 难以 Mock
function processPayment(order) {
  const client = new StripeClient(process.env.STRIPE_KEY);
  return client.charge(order.total);
}
```

**2. 优先使用 SDK 风格接口，而非通用 fetcher**

为每个外部操作定义具名函数，而不是用一个带条件分支的通用函数：

```typescript
// 好：每个函数都可以独立 Mock
const api = {
  getUser: (id) => fetch(`/users/${id}`),
  getOrders: (userId) => fetch(`/users/${userId}/orders`),
  createOrder: (data) => fetch('/orders', { method: 'POST', body: data }),
};

// 差：Mock 时必须在里面写一堆条件判断
const api = {
  fetch: (endpoint, options) => fetch(endpoint, options),
};
```

SDK 风格接口的好处：
- 每个 Mock 只返回一种明确的数据结构
- 测试准备阶段不需要写条件分支逻辑
- 一眼就能看出测试覆盖了哪些端点
- 每个端点各自拥有完整的类型安全
