---
name: setup-ts-deep-modules_zh
description: "[中文] 在 TypeScript 仓库中接入 dependency-cruiser，将每个包约束为深度模块，把实现细节隐藏在子目录中并仅通过入口文件暴露。由用户主动触发。"
disable-model-invocation: true
---

# 配置 TypeScript 深度模块（Setup TS Deep Modules）

让本仓库中的每一个包（package）都成为一个**深度模块（deep module）**：把丰富的行为藏在一个精简的接口背后。一个包的对外公开表面是它的**入口文件（entry points）**（即位于该包根目录下的文件），而它子目录中的所有内容一律对外隐藏。本技能会安装 [dependency-cruiser](https://github.com/sverweij/dependency-cruiser)，配置规则使入口文件成为唯一的外部访问途径，并实际验证这些规则确实生效。

关于核心词汇（深度模块 deep module、接口 interface、接缝 seam、深度 depth），请先读取同级目录下的 [`../codebase-design_zh/SKILL.md`](../codebase-design_zh/SKILL.md) 并全程使用 `codebase-design_zh` 的术语体系。

## 本方案强制约束的目录形态

```
src/packages/
  <name>/
    index.ts        ← 入口文件（公开）。外部代码从此导入。
    client.ts       ← 另一个入口文件。一个包可以暴露多个入口。
    lib/            ← 内部实现：对外部隐藏，包内文件可自由互相导入。
    tests/          ← 就近存放的测试与夹具（属于子目录，因此同样私有）。
```

公开表面是包的**根目录文件**，而不仅仅局限于某一个指定的 `index.ts`。按照约定，内部实现放在 `lib/`，测试放在 `tests/`，从而让每个包都具有一致的双子目录形态。但规则本身是通用的：*任意*子目录中的*任何*文件都是私有的，因此以后新增子目录时完全不需要修改配置。

四条规则，级别全部为 `error`：

1. **入口边界（Entry-point boundary）**：包外部的代码（应用层代码或其他包）只能导入该包的入口文件（其根目录文件），绝不允许导入其子目录中的任何文件。
2. **包内自由（Intra-package freedom）**：同一个包内部的文件可以自由互相导入。
3. **测试必须经由入口文件（Tests through the entry points）**：`<pkg>/tests/` 下的文件可以导入任意包的入口文件以及自己 `tests/` 下的测试夹具（fixtures），但绝不能导入任何包的子目录内部实现（哪怕是自己这个包的内部实现也不行）。跨包的集成测试完全允许；深层导入（deep imports）一律禁止。
4. **禁止循环依赖（No cycles）**：不允许存在任何依赖环。

**多入口文件，而非 Barrel 文件。** 因为公开表面是包的*所有*根目录文件，一个包可以暴露若干个小而清晰的入口文件（`index.ts`、`client.ts`、`server.ts`），而不必把所有东西都塞进一个庞大的 `index.ts`。不鼓励使用将整棵子树重新导出的 Barrel 文件；请保持入口文件精简，并将实现细节隐藏在子目录中。

分层依赖（规定哪些包可以依赖哪些包）属于*另一个*关注点，因此在配置文件中仅保留为一段注释占位，留待当前仓库按需填写。

## 执行步骤

### 1. 探测项目环境

- **包管理器**：存在 `pnpm-lock.yaml` → pnpm；存在 `yarn.lock` → yarn；存在 `bun.lockb` → bun；否则使用 npm。后续所有命令均使用探测到的包管理器（`pnpm` / `yarn` / `npm run` / `bunx`）。
- **包根目录（Packages root）**：若存在 `src/` 则使用 `src/packages`，否则使用 `packages`。如果仓库明显已经采用其他目录约定，先向用户确认。
- **已有配置**：检查是否存在 `.dependency-cruiser.*` 文件。如果已经存在，**切勿**直接覆盖：应将这四条规则和相关选项合并进去，并向用户说明你新增了哪些内容。

**完成标志：** 已明确包管理器、包根目录，以及是否已有现存配置。

### 2. 安装 dependency-cruiser

使用探测到的包管理器将 `dependency-cruiser` 安装为开发依赖（`devDependency`）。

**完成标志：** `dependency-cruiser` 已写入 `devDependencies`。

### 3. 编写配置文件

将 [`dependency-cruiser.config.cjs`](./dependency-cruiser.config.cjs) 复制到仓库根目录并命名为 `.dependency-cruiser.cjs`。将 `PACKAGES_ROOT` 修改为第 1 步探测到的目录路径。规则基于路径深度且与扩展名无关，因此其余部分无需调整。

**完成标志：** `.dependency-cruiser.cjs` 已存在、其中的 `PACKAGES_ROOT` 配置正确，且四条禁止规则全部就位。

### 4. 接入项目检查流程

- 添加一条 `lint:boundaries` 脚本：`depcruise <packages-root>`（或 `depcruise src`）。
- 将其整合进仓库的总览检查命令中——也就是原本已经用来跑类型检查的那个脚本（例如 `check` / `ci` / `validate`）。**不要**改动 `tsconfig`，也不要添加路径别名（path aliases）。
- 如果仓库还没有总览检查脚本，则添加 `lint:boundaries`，并提醒用户将其加入 CI。

**完成标志：** `lint:boundaries` 脚本已存在，且会随类型检查所属的同一命令一起运行。

### 5. 创建示例包脚手架

创建一个可提交到仓库的 `<packages-root>/example/` 作为“直接复制即可”的模板：

- `index.ts` 作为入口文件，导出一个函数并委托给内部文件来实现（让这个包直观呈现为*深度*模块，而不是一层简单透传）。
- `lib/impl.ts`：位于**子目录**中的内部文件，由 `index.ts` 导入，外部无法直接触达。
- `tests/example.test.ts` **只**导入 `../index`（入口文件），并针对公开函数做断言。

告知用户这是一个起始模板，可以复制使用，也可以按需删除。

**完成标志：** 示例包已创建，通过根目录入口文件暴露行为，并将 `impl` 隐藏在子目录中。

### 6. 验证规则确实有效（Prove the rules bite）

这是整个技能的最终验收标准：一份遇到违规却不会报错的配置毫无价值。

1. 运行 `lint:boundaries`。在干净的示例包上必须**通过**。
2. 临时在 `tests/example.test.ts` 中加入一条深层导入（例如 `import { thing } from "../lib/impl"`）。再次运行 `lint:boundaries`；它必须**失败**并报出 `tests-through-entrypoints`。
3. 撤销刚才的深层导入。再运行一次，此时必须恢复**通过**。

**完成标志：** 你亲眼观察到了“通过 → 因深层导入而失败 → 撤销后再次通过”的完整过程。如果第 2 步没有报错，说明规则尚未正确接通，必须在收尾前修复。如果运行结果报告扫描了 0 个模块（0 modules cruised），说明当前 `dependency-cruiser` 无法解析项目使用的 TypeScript 版本：可运行 `npx depcruise --info` 查看支持的版本范围。

### 7. 将约定写入文档

在**包目录内**编写一份 `README.md`（`<packages-root>/README.md`，紧挨着它所规范的各个包），内容涵盖：`src/packages/<name>/` 目录布局（入口文件位于根目录、`lib/` 存放实现、`tests/` 存放测试）、“只能通过包的入口文件（根目录文件）导入”，以及如何运行 `lint:boundaries`。务必明确**劝阻 Barrel 文件**：提倡暴露多个小型入口文件，而不是通过单个 index 文件重新导出整棵子树。篇幅控制在“复制即用的目录结构片段 + 每条规则各一段说明”即可。

然后，在仓库的 Agent 指令文件（优先 `CLAUDE.md`，若不存在则用 `AGENTS.md`，两者都不存在则新建 `AGENTS.md`）中添加一条指向该 README 的**上下文指针（context pointer）**。一行即可，例如：`各个包均为深度模块：在新增或导入包之前，请先阅读 [src/packages/README.md](./src/packages/README.md)。`正是这行指针能让 Agent 主动发现边界规则，而不至于一脚踩坑。

**完成标志：** `<packages-root>/README.md` 已创建且明确劝阻 Barrel 文件，并且仓库的 `CLAUDE.md`/`AGENTS.md` 已链接到它。

## 补充说明

- 配置中的 `$1` 反向引用（dependency-cruiser 的分组匹配）是实现“包内可访问自身内部实现、外部则不行”的关键。切勿将其展平拆成按包逐个硬编码的规则。
- 公开与私有由**路径深度**决定：包根目录下的文件是入口文件；任何子目录中的文件都是私有的。惯例上子目录分为 `lib/`（实现）和 `tests/`（测试），但规则并未硬编码这两个目录名：任何子目录都是私有的，所以新增子目录永远不需要改配置。要新增入口文件，只需在包根目录新建一个文件即可（不要用 Barrel）。
- 包的结构是**扁平的**：包根目录下只有一层直接子目录代表各个包。包内部的实现可以按需任意嵌套；但一个包内部不得再嵌套另一个包。
- 请使用 `.cjs`（而非 `.js`），以确保配置中的 `module.exports` 即便在 `"type": "module"` 的仓库中也能正常工作。
