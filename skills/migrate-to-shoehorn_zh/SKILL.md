---
name: migrate-to-shoehorn_zh
description: "[中文] 将测试文件中的 `as` 类型断言迁移为 `@total-typescript/shoehorn`，用于构造安全的局部测试数据。"
disable-model-invocation: true
---

# 迁移至 Shoehorn（Migrate to Shoehorn）

## 为什么要使用 shoehorn？

`shoehorn` 让你能够在测试中只传入局部数据，同时依然通过 TypeScript 类型检查。它用类型安全的替代方案取代 `as` 类型断言。

**仅限测试代码使用。** 切勿在生产代码中使用 shoehorn。

在测试中使用 `as` 存在以下问题：

- 开发者平时被训练成尽量不要使用 `as`
- 必须手动指定目标类型
- 为了传入故意构造的错误数据，不得不写双重断言（`as unknown as Type`）

## 安装

```bash
npm i @total-typescript/shoehorn
```

## 迁移模式

### 只需少量属性的大型对象

迁移前：

```ts
type Request = {
  body: { id: string };
  headers: Record<string, string>;
  cookies: Record<string, string>;
  // ...20 more properties
};

it("gets user by id", () => {
  // Only care about body.id but must fake entire Request
  getUser({
    body: { id: "123" },
    headers: {},
    cookies: {},
    // ...fake all 20 properties
  });
});
```

迁移后：

```ts
import { fromPartial } from "@total-typescript/shoehorn";

it("gets user by id", () => {
  getUser(
    fromPartial({
      body: { id: "123" },
    }),
  );
});
```

### `as Type` → `fromPartial()`

迁移前：

```ts
getUser({ body: { id: "123" } } as Request);
```

迁移后：

```ts
import { fromPartial } from "@total-typescript/shoehorn";

getUser(fromPartial({ body: { id: "123" } }));
```

### `as unknown as Type` → `fromAny()`

迁移前：

```ts
getUser({ body: { id: 123 } } as unknown as Request); // wrong type on purpose
```

迁移后：

```ts
import { fromAny } from "@total-typescript/shoehorn";

getUser(fromAny({ body: { id: 123 } }));
```

## 各自适用场景

| 函数 | 适用场景 |
| --- | --- |
| `fromPartial()` | 传入局部数据，且传入部分依然受类型检查约束 |
| `fromAny()` | 传入故意构造的错误类型数据（同时保留自动补全） |
| `fromExact()` | 强制传入完整对象（方便日后与 `fromPartial` 互换） |

## 工作流

1. **收集需求** — 询问用户：
   - 哪些测试文件中的 `as` 类型断言带来了困扰？
   - 是否存在仅关心少量属性的大型对象？
   - 是否需要为了测试错误处理而传入故意构造的错误类型数据？

2. **安装并迁移**：
   - [ ] 安装：`npm i @total-typescript/shoehorn`
   - [ ] 查找包含 `as` 断言的测试文件：`grep -r " as [A-Z]" --include="*.test.ts" --include="*.spec.ts"`
   - [ ] 将 `as Type` 替换为 `fromPartial()`
   - [ ] 将 `as unknown as Type` 替换为 `fromAny()`
   - [ ] 添加来自 `@total-typescript/shoehorn` 的 import 语句
   - [ ] 运行类型检查进行验证
