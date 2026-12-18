# 好测试与坏测试

## 好测试

**集成风格（Integration-style）**：通过真实接口测试，而不是 Mock 内部组件。

```typescript
// 好：测试可观测的外部行为
test("user can checkout with valid cart", async () => {
  const cart = createCart();
  cart.add(product);
  const result = await checkout(cart, paymentMethod);
  expect(result.status).toBe("confirmed");
});
```

特征：

- 测试用户或调用方真正关心的行为
- 只使用公共 API
- 内部重构时依然稳健通过
- 描述“做什么（WHAT）”，而非“怎么做（HOW）”
- 每个测试聚焦一个逻辑断言

## 坏测试

**实现细节测试（Implementation-detail tests）**：与内部结构紧密耦合。

```typescript
// 差：测试内部实现细节
test("checkout calls paymentService.process", async () => {
  const mockPayment = jest.mock(paymentService);
  await checkout(cart, payment);
  expect(mockPayment.process).toHaveBeenCalledWith(cart.total);
});
```

危险信号：

- Mock 内部协作者
- 测试私有方法
- 断言调用次数或调用顺序
- 外部行为未变，一重构测试就失败
- 测试名称描述的是“怎么做（HOW）”而非“做什么（WHAT）”
- 绕过接口、通过外部旁路验证状态

```typescript
// 差：绕过接口直接查库验证
test("createUser saves to database", async () => {
  await createUser({ name: "Alice" });
  const row = await db.query("SELECT * FROM users WHERE name = ?", ["Alice"]);
  expect(row).toBeDefined();
});

// 好：通过公共接口验证结果
test("createUser makes user retrievable", async () => {
  const user = await createUser({ name: "Alice" });
  const retrieved = await getUser(user.id);
  expect(retrieved.name).toBe("Alice");
});
```

**同义反复测试（Tautological tests）**：期望值复述了实现逻辑本身，因此测试天生必过。

```typescript
// 差：期望值采用与被测代码相同的方式重新计算
test("calculateTotal sums line items", () => {
  const items = [{ price: 10 }, { price: 5 }];
  const expected = items.reduce((sum, i) => sum + i.price, 0);
  expect(calculateTotal(items)).toBe(expected);
});

// 好：期望值是一个独立的已知字面量
test("calculateTotal sums line items", () => {
  expect(calculateTotal([{ price: 10 }, { price: 5 }])).toBe(15);
});
```
