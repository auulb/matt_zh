---
name: scaffold-exercises_zh
description: "[中文] 生成包含章节、练习题、参考答案和解析且可通过 Lint 检查的课程练习目录脚手架。"
disable-model-invocation: true
---

# 生成课程练习脚手架（Scaffold Exercises）

创建能够通过 `pnpm ai-hero-cli internal lint` 检查的练习目录结构，随后使用 `git commit` 提交。

## 目录命名规范

- **章节（Sections）**：位于 `exercises/` 下的 `XX-section-name/`（例如 `01-retrieval-skill-building`）
- **练习（Exercises）**：位于对应章节下的 `XX.YY-exercise-name/`（例如 `01.03-retrieval-with-bm25`）
- 章节编号 = `XX`，练习编号 = `XX.YY`
- 名称统一采用短横线命名法（dash-case：全小写、连字符分隔）

## 练习子目录类型（Exercise variants）

每个练习至少需要包含以下子目录之一：

- `problem/` — 供学员作答的工作区，包含 TODO 标记
- `solution/` — 参考答案实现
- `explainer/` — 概念讲解材料，不含 TODO 标记

创建占位脚手架（stubbing）时，除非计划中另有指定，否则默认使用 `explainer/`。

## 必需文件

每个子目录（`problem/`、`solution/`、`explainer/`）都需要包含一个 `readme.md`，并满足：

- **不能为空**（必须有实际内容，哪怕只有一行标题也可以）
- 不能包含失效链接

创建占位脚手架时，生成一个仅含标题与简介的最小化 readme：

```md
# Exercise Title

Description here
```

如果该子目录包含代码，则还必须包含一个 `main.ts`（超过 1 行）。不过对于占位脚手架而言，仅包含 readme 的练习是合法的。

## 工作流

1. **解析计划** — 提取章节名称、练习名称及子目录类型
2. **创建目录** — 使用 `mkdir -p` 创建每个路径
3. **创建占位 readme** — 为每个类型子目录创建一个带标题的 `readme.md`
4. **运行 Lint** — 执行 `pnpm ai-hero-cli internal lint` 进行校验
5. **修复报错** — 迭代修正直至 Lint 全部通过

## Lint 规则摘要

检查工具（`pnpm ai-hero-cli internal lint`）会校验以下规则：

- 每个练习都包含规定的子目录（`problem/`、`solution/`、`explainer/`）
- 至少存在 `problem/`、`explainer/` 或 `explainer.1/` 之一
- 主子目录中存在 `readme.md` 且内容非空
- 不得包含 `.gitkeep` 文件
- 不得包含 `speaker-notes.md` 文件
- readme 中不得包含失效链接
- readme 中不得包含 `pnpm run exercise` 命令
- 除非是纯 readme 练习，否则每个子目录必须包含 `main.ts`

## 移动/重命名练习

重新编号或移动练习时：

1. 使用 `git mv`（不要用 `mv`）重命名目录，以保留 Git 历史记录
2. 更新数字前缀以维持顺序一致
3. 移动完成后重新运行 Lint 检查

示例：

```bash
git mv exercises/01-retrieval/01.03-embeddings exercises/01-retrieval/01.04-embeddings
```

## 示例：根据计划生成占位脚手架

给定如下计划：

```
Section 05: Memory Skill Building
- 05.01 Introduction to Memory
- 05.02 Short-term Memory (explainer + problem + solution)
- 05.03 Long-term Memory
```

执行目录创建：

```bash
mkdir -p exercises/05-memory-skill-building/05.01-introduction-to-memory/explainer
mkdir -p exercises/05-memory-skill-building/05.02-short-term-memory/{explainer,problem,solution}
mkdir -p exercises/05-memory-skill-building/05.03-long-term-memory/explainer
```

随后创建占位 readme：

```
exercises/05-memory-skill-building/05.01-introduction-to-memory/explainer/readme.md -> "# Introduction to Memory"
exercises/05-memory-skill-building/05.02-short-term-memory/explainer/readme.md -> "# Short-term Memory"
exercises/05-memory-skill-building/05.02-short-term-memory/problem/readme.md -> "# Short-term Memory"
exercises/05-memory-skill-building/05.02-short-term-memory/solution/readme.md -> "# Short-term Memory"
exercises/05-memory-skill-building/05.03-long-term-memory/explainer/readme.md -> "# Long-term Memory"
```
