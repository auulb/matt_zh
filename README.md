# Matt Pocock Skills 中文镜像 (`*_zh`)

本仓库是 [`mattpocock/skills`](https://github.com/mattpocock/skills) 的完整中文镜像，共包含 **39 个 skill**（72 个 Markdown 文档、38 个 `agents/openai.yaml`、4 个原样保留的脚本/配置文件），统一以 `<原名>_zh` 命名，可与本机原有英文原版双语共存。

- **上游基线**：[`61703f8f`](https://github.com/mattpocock/skills/commit/61703f8f71d668e40369940cc95e0d758d02e67b)（`main` · v`1.3.2` · `2026-12-17 09:23:43 +0000`）
- **触发策略**：全部 39 个 `*_zh` 均设置 `disable-model-invocation: true`（零常驻上下文占用，仅在输入 `/<skill>_zh` 时按需加载），且所有跨 skill 调用已改写为闭环指向 `*_zh` 并附显式同级路径 `../<name>_zh/SKILL.md`。
- **安装目标**：默认通过符号链接（symlink）安装到 Antigravity 全局技能目录 `~/.gemini/config/skills/`，不会修改或覆盖任何原有英文版 skill。

## 快速使用

```bash
# 1. 一键安装全部 39 个 *_zh 软链到 ~/.gemini/config/skills/
./scripts/install.sh

# 2. 校验全部 39 个 skill 文件、Frontmatter、跨 skill 闭环引用与本地软链
node scripts/verify.mjs --check-install

# 3. 如需安全卸载（仅删除指向本仓库的 *_zh 软链，绝不碰英文原版或其他目录）
./scripts/uninstall.sh
```

自定义安装目录时可通过 `TARGET_DIR` 覆盖（例如 `TARGET_DIR=~/.agents/skills ./scripts/install.sh`）。

## 仓库结构

```text
matt_zh/
├── skills/<name>_zh/      # 全部 39 个扁平存放的中文镜像 skill（保证 ../<name>_zh/SKILL.md 始终可达）
├── scripts/
│   ├── install.sh         # 幂等创建软链到 ~/.gemini/config/skills/
│   ├── uninstall.sh       # 安全卸载本仓库创建的软链
│   └── verify.mjs         # 全量自动化校验（Frontmatter、中文完整度、闭环链接、软链状态）
├── manifest.json          # 上游 commit、分组映射与文件清单
├── LICENSE                # MIT License（保留上游 Matt Pocock 署名）
└── README.md              # 本速查手册
```

## 39 个中文镜像 Skill 速查表

不知道该用哪个时，直接输入 `/ask-matt_zh` 获取中文路由推荐。

### 工程工作流（Engineering，20 个，正式版）

覆盖需求澄清、架构设计、TDD、代码审查、Bug 诊断、文档建模与 PR 交付全流程。

| 斜杠命令 | 上游原名 | 说明 | 文档数 |
| :--- | :--- | :--- | :---: |
| `/ask-matt_zh` | `ask-matt` | 根据你的当前场景推荐最合适的 skill 或工作流（本仓库技能的路由导航）。 | 2 |
| `/code-review_zh` | `code-review` | 从指定基线（commit、分支、tag 或 merge-base）开始，从「代码规范」和「需求规格（Spec）」两个维度并行评审代码变更，并对比输出审查报告。 | 1 |
| `/codebase-design_zh` | `codebase-design` | 深度模块（Deep Modules）设计的共享词汇与原则。用于设计或优化模块接口、寻找模块深化机会、确定边界切分、提升可测试性或 AI 可导航性。 | 3 |
| `/diagnosing-bugs_zh` | `diagnosing-bugs` | 针对疑难 Bug 和性能回退的系统化排查循环。当遇到报错、功能异常、测试失败或性能变慢时使用。 | 1 |
| `/domain-modeling_zh` | `domain-modeling` | 构建并打磨项目的领域模型。用于讨论代码库术语、编写或修改 GLOSSARY.md（术语表），以及记录或更新架构决策记录（ADR）。 | 3 |
| `/grill-with-docs_zh` | `grill-with-docs` | 通过高强度追问式访谈打磨方案或设计，并在过程中同步生成架构决策记录（ADR）和术语表（Glossary）文档。 | 1 |
| `/implement_zh` | `implement` | 根据已有的需求规格（Spec）或一组工单（Tickets）来具体实现功能。 | 1 |
| `/implement-spec_zh` | `implement-spec` | 将 /to-spec_zh 和 /to-tickets_zh 产出的规格与工单落地为代码实现。 | 1 |
| `/improve-codebase-architecture_zh` | `improve-codebase-architecture` | 扫描代码库寻找模块深化与架构改进机会，生成可视化 HTML 报告，并针对你选中的方向展开追问打磨。 | 2 |
| `/pr_zh` | `pr` | 用于撰写清晰规范的 Pull Request（PR）正文。 | 2 |
| `/prototype_zh` | `prototype` | 快速构建一次性原型来验证设计问题，例如确认状态模型、交互逻辑是否合理，或探索 UI 呈现效果。 | 3 |
| `/research_zh` | `research` | 基于高可信度的一手资料调研问题，并将结论整理为仓库中的 Markdown 文档。 | 1 |
| `/retro_zh` | `retro` | 对本次编程会话进行复盘总结（Retrospective）。 | 1 |
| `/setup-matt-pocock-skills_zh` | `setup-matt-pocock-skills` | 为当前仓库初始化 Matt Pocock 工程技能配置：设置 issue tracker、分诊标签体系及领域文档目录结构（首次使用前运行一次）。 | 6 |
| `/tdd_zh` | `tdd` | 测试驱动开发（TDD）：以「红-绿-重构」循环先写测试再实现功能或修复 Bug，或编写集成测试。 | 3 |
| `/to-spec_zh` | `to-spec` | 直接将当前对话内容综合整理为一份规格说明书（Spec）并发布到项目 issue tracker（不进行额外访谈）。 | 1 |
| `/to-tickets_zh` | `to-tickets` | 将计划、Spec 或当前对话拆解为一组带阻塞依赖关系的「曳光弹式（tracer-bullet）」工单，并发布到已配置的追踪系统。 | 1 |
| `/triage_zh` | `triage` | 将 Issue 和外部 PR 按分诊状态机推进：完成分类、验证、必要时追问，并编写可直接交给 Agent 执行的任务简报。 | 3 |
| `/wayfinder_zh` | `wayfinder` | 当一项工作过大（单次 Agent 会话装不下）时，在 issue tracker 上将其规划为共享的「决策工单地图」，逐个消解直至路径清晰。 | 1 |
| `/wizard_zh` | `wizard` | 生成一个交互式 Bash 向导，引导人类逐步完成只有人能做的操作（如配置基础设施、填写密钥/CI Secrets、操作陌生第三方后台或一次性迁移切换）。不要用于 Agent 自己能完成的步骤。 | 1 |

### 效率与思考（Productivity，7 个，正式版）

覆盖深度追问、会话交接、交互式学习、问卷生成与 Agent 文档编写。

| 斜杠命令 | 上游原名 | 说明 | 文档数 |
| :--- | :--- | :--- | :---: |
| `/grill-me_zh` | `grill-me` | 通过高强度追问式访谈，反复打磨你的方案或设计。 | 1 |
| `/grilling_zh` | `grilling` | 围绕计划、决策或想法对用户进行深度追问，用于压力测试思考盲区。 | 1 |
| `/handoff_zh` | `handoff` | 将当前对话压缩整理为一份交接文档，方便另一个 Agent 接着继续工作。 | 1 |
| `/teach_zh` | `teach` | 在当前工作区内，由浅入深地向你教授一个新的技能或概念。 | 4 |
| `/to-questionnaire_zh` | `to-questionnaire` | 把当前无法独立拍板的决策转化为一份结构化问卷，方便发给他人填写确认。 | 1 |
| `/wait-what_zh` | `wait-what` | 停一下，刚才那条消息没讲清楚——换种方式重新表达一遍。 | 1 |
| `/writing-for-agents_zh` | `writing-for-agents` | 为 Agent 撰写文档的指南，适用于创建或编辑 Skills，以及修改 AGENTS.md 或 CLAUDE.md。 | 2 |

### 实验与写作（In-Progress，9 个，实验版）

包含写作流、文档站审计、自动化软件工厂、TS 深模块架构检查与 Chief-of-Staff 调度。

| 斜杠命令 | 上游原名 | 说明 | 文档数 |
| :--- | :--- | :--- | :---: |
| `/claude-handoff_zh` | `claude-handoff` | 将当前对话交接给一个全新的后台 Agent，立即接着继续处理任务。 | 1 |
| `/ea_zh` | `ea` | 你的个人行政助理（Executive Assistant）：把任何事交给它，它会记住学到的经验，且无需你手动管理上下文。 | 1 |
| `/loop-me_zh` | `loop-me` | 针对你想在当前工作区中构建的工作流，通过追问访谈帮你梳理并明确规格（Spec）。 | 1 |
| `/perfect-docs_zh` | `perfect-docs` | 定义开源库文档站的理想状态（快速上手、Learn 教程、Guides 指南与 Reference 参考、单一事实来源、按学习图谱顺序编排、源码校验代码示例、完整导出覆盖、严格交叉链接与重定向）。用于撰写、重构或审计文档站，决定某段文档的归属位置，或添加让文档与代码保持一致的自动化检查。 | 7 |
| `/setup-ts-deep-modules_zh` | `setup-ts-deep-modules` | 在 TypeScript 仓库中接入 dependency-cruiser，将每个包约束为深度模块，把实现细节隐藏在子目录中并仅通过入口文件暴露。由用户主动触发。 | 1 |
| `/software-factory_zh` | `software-factory` | 用于设计「软件工厂（Software Factory）」的共享术语与架构语言，明确其运行的任务与对接的服务。 | 6 |
| `/writing-beats_zh` | `writing-beats` | 写作收敛阶段：将原始素材编排成一条连贯的节拍（Beats）叙事流，并在每个关键概念被依赖前先给出扎实铺垫。 | 1 |
| `/writing-fragments_zh` | `writing-fragments` | 写作发散阶段：先挖掘和收集原始灵感碎片，暂不急于搭建结构。 | 1 |
| `/writing-shape_zh` | `writing-shape` | 写作塑形阶段：将原始素材逐段打磨成一篇完整文章。 | 1 |

### 杂项工具（Misc，3 个）

包含 Claude Code Git 防护钩子、Shoehorn 迁移与练习脚手架。

| 斜杠命令 | 上游原名 | 说明 | 文档数 |
| :--- | :--- | :--- | :---: |
| `/git-guardrails-claude-code_zh` | `git-guardrails-claude-code` | 为 Claude Code 配置安全钩子（Hooks），在执行危险 git 命令（如 push、reset --hard、clean、branch -D 等）前进行拦截。 | 1 |
| `/migrate-to-shoehorn_zh` | `migrate-to-shoehorn` | 将测试文件中的 `as` 类型断言迁移为 `@total-typescript/shoehorn`，用于构造安全的局部测试数据。 | 1 |
| `/scaffold-exercises_zh` | `scaffold-exercises` | 生成包含章节、练习题、参考答案和解析且可通过 Lint 检查的课程练习目录脚手架。 | 1 |

## 翻译与本地化约定

- **忠实还原**：完整翻译全部 72 个 `.md` 文件（含 `argument-hint` 与辅助参考文档），忠实保留原版工作流与方法论；4 个脚本/配置文件原样保留确保可执行逻辑零风险。
- **术语策略**：保留业内通用英文术语（TDD、ADR、PRD、PR、Mock、Deep Module、Red-Green-Refactor 等）与代码/CLI 命令，叙述与模板全面采用地道中文。
- **受保护标识符**：Issue 标签（`wayfinder:research`、`wayfinder:prototype`、`wayfinder:grilling`、`wayfinder:task`、`ready-for-agent` 等）与项目内约定路径（`docs/agents/*.md`、`GLOSSARY.md`、`docs/adr/`）保持英文原样，确保与英文原版共用同一套仓库文档结构。
- **两处本土化适配**：`wait-what_zh`（ASD-STE100 简化技术语言）与 `perfect-docs_zh/style.md` 已本土化为简明直白的中文表达原则。

## License

基于上游 [mattpocock/skills](https://github.com/mattpocock/skills)（MIT License）制作中文镜像，详见 [LICENSE](LICENSE)。
