# HTML 报告格式规范

架构评审结果渲染为操作系统临时目录下的单个自包含 HTML 文件。Tailwind 和 Mermaid 均通过 CDN 引入。Mermaid 擅长稳定可靠地渲染图状结构；手工构建的 div 与内联 SVG 擅长呈现更具编辑感与图解感的视觉内容（如体量对比图、分层剖面图）。请把两者结合起来使用：不要事无巨细都依赖 Mermaid，否则整份报告会显得千篇一律。

## 基础脚手架

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Architecture review for {{repo name}}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script type="module">
      import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
      mermaid.initialize({ startOnLoad: true, theme: "neutral", securityLevel: "loose" });
    </script>
    <style>
      /* 轻量自定义样式层，补充 Tailwind 不便直接表达的细节：
         虚线接缝、手绘感箭头等 */
      .seam { stroke-dasharray: 4 4; }
      .leak { stroke: #dc2626; }
      .deep { background: linear-gradient(135deg, #0f172a, #1e293b); }
    </style>
  </head>
  <body class="bg-stone-50 text-slate-900 font-sans">
    <main class="max-w-5xl mx-auto px-6 py-12 space-y-12">
      <header>...</header>
      <section id="candidates" class="space-y-10">...</section>
      <section id="top-recommendation">...</section>
    </main>
  </body>
</html>
```

## 页眉（Header）

展示仓库名、日期以及一份紧凑的图例：实线框 = 模块（module），虚线 = 接缝（seam），红色箭头 = 泄漏（leakage），粗深色框 = 深模块（deep module）。不要写引言段落，直接进入候选方案。

## 候选方案卡片（Candidate card）

由图表来挑大梁。文字务必精炼直白，自然而然地使用来自 `codebase-design_zh`（[`../codebase-design_zh/SKILL.md`](../codebase-design_zh/SKILL.md)）的术语，不搞虚头巴脑的客套。

每个候选方案对应一个 `<article>` 元素：

- **标题（Title）**：简短有力，直接点明深化动作（例如“收拢 Order 接入管线”）。
- **徽章行（Badge row）**：推荐强度徽章（`Strong` = 祖母绿 emerald、`Worth exploring` = 琥珀黄 amber、`Speculative` = 灰蓝 slate），附带一个依赖类别标签（`in-process`、`local-substitutable`、`ports & adapters`、`mock`）。
- **涉及文件（Files）**：等宽字体列表，使用 `font-mono text-sm`。
- **改造前 / 改造后对比图（Before / After diagram）**：整张卡片的视觉核心。两列并排展示。具体模式见下文。
- **问题（Problem）**：一句话，直指痛点。
- **方案（Solution）**：一句话，说明改什么。
- **收益（Wins）**：要点列表，每条简洁有力（英文不超过 6 个词，中文约 8–14 字），例如“测试只面对一个接口”、“定价逻辑不再泄漏”、“删掉 4 个浅封装”。
- **ADR 提示框（ADR callout）**（若适用）：琥珀色调提示框中的单行说明。

不要写大段解释文字。如果一张图必须配一整段话才能看懂，那就重画这张图。

## 图表模式

为每个候选方案挑选最贴合的模式，并注意混搭。不要让每一张图都长得一样——多样性本身就是报告可读性的一部分。

### Mermaid 流程图（处理依赖关系 / 调用流的得力工具）

当你要表达的核心意思是“X 调 Y、Y 调 Z，看看这一团乱麻”时，使用 Mermaid `flowchart` 或 `graph`。给它包一层 Tailwind 风格的卡片边框，避免显得像硬生生空降进页面的违和块。使用 `classDef` 把泄漏边标红、把深模块标深。时序图（sequence diagram）非常适合展示“改造前 6 次往返，改造后 1 次调用”。

```html
<div class="rounded-lg border border-slate-200 bg-white p-4">
  <pre class="mermaid">
    flowchart LR
      A[OrderHandler] --> B[OrderValidator]
      B --> C[OrderRepo]
      C -.leak.-> D[PricingClient]
      classDef leak stroke:#dc2626,stroke-width:2px;
      class C,D leak
  </pre>
</div>
```

### 手工绘制方框与箭头（当 Mermaid 自动排版和你作对时）

用带边框和标签的 `<div>` 表示模块，用绝对定位覆盖在相对定位容器之上的内联 SVG `<line>` 或 `<path>` 绘制箭头。当你想让“改造后”的图示呈现出“一个粗边框深模块把灰显的内部细节全包在里面”的厚重感时，选这种画法——Mermaid 很难画出恰当的视觉分量。

### 分层剖面图（Cross-section，适合展示层级过浅的“千层饼”）

把水平色带纵向堆叠（`h-12 border-l-4`），呈现一次调用穿越的层数。改造前：6 个什么也没干的薄层；改造后：1 条厚实的色带，标注整合后的核心职责。

### 体量对比图（Mass diagram，适合展示“接口和实现一样宽”）

每个模块用两个矩形表示：一个代表接口暴露面积，一个代表内部实现体量。改造前：接口矩形几乎和实现矩形一样高（浅模块）；改造后：接口矩形很矮，实现矩形很高（深模块）。

### 调用图折叠（Call-graph collapse）

改造前：用嵌套方框画出函数调用树；改造后：整棵树折叠进同一个方框中，原本暴露的调用关系作为淡化显示的内部细节收拢其中。

## 视觉样式指南

- 偏向杂志编辑风（editorial），而不是企业后台仪表盘风。留足呼吸感与留白。标题可选衬线体（`font-serif` 与 stone/slate 色系很搭）。
- 克制用色：只选一种强调色（祖母绿 emerald 或靛蓝 indigo），再配红色表示泄漏、琥珀色表示警告。
- 图表高度控制在约 320px，让改造前 / 改造后两栏无需滚动即可舒展地并排阅读。
- 图表内部的模块标签使用 `text-xs uppercase tracking-wider`，让它们看起来像工程原理图，而不是 UI 按钮。
- 仅引入 Tailwind CDN 和 Mermaid ESM 两个脚本。报告其余部分完全静态：不写应用脚本，除了 Mermaid 自身渲染外不加任何交互逻辑。

## 首选推荐区块（Top recommendation section）

一张更醒目的大卡片。包含候选方案名称、一句话说明推荐理由，以及跳转到对应候选卡片的锚点链接。仅此而已。

## 行文语气

直白简练，但架构层面的名词和动词必须严格取自 `codebase-design_zh`（[`../codebase-design_zh/SKILL.md`](../codebase-design_zh/SKILL.md)）。追求简洁绝不是术语漂移的借口。

**必须精确使用**：module（模块）、interface（接口）、implementation（实现）、depth（深度）、deep（深）、shallow（浅）、seam（接缝）、adapter（适配器）、leverage（杠杆率）、locality（局部性）。

**绝不混用替代词**：不用 component（组件）、service（服务）、unit（单元）替代 module；不用 API、signature（签名）替代 interface；不用 boundary（边界）替代 seam；当你指的就是模块时，不用 layer（层）、wrapper（包装器）替代 module。

**契合风格的示范表达**：

- “Order 接入模块过于浅薄：接口复杂度几乎与实现相当。”
- “定价逻辑跨越接缝发生了泄漏。”
- “深化方案：一个接口，一处测试面。”
- “两个适配器证明接缝真实存在：生产环境走 HTTP，测试环境走内存实现。”

**收益要点（Wins bullets）**必须用术语表里的概念来点明收益，例如：*“局部性：Bug 收敛至单一模块内”*、*“杠杆率：一个接口服务 N 处调用方”*、*“接口收缩；实现层吸收掉零散封装”*。不要写*“更易于维护”*或*“代码更整洁”*，因为这些空话不在术语表里，也立不住脚。

不要模棱两可，不要清嗓子铺垫，不要说“值得注意的是……”。能写成要点的句子就写成要点，能删掉的要点就果断删掉。在自己造新词之前，先看看 `codebase-design_zh` 术语表里有没有现成的准确词汇。
