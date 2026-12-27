# Mindmap NextGen（HTML 导出）

[English](README.md) | 简体中文

一个使用 [Markmap](https://markmap.js.org/) 将笔记显示为思维导图的 Obsidian 插件。

本仓库是 [verocloud/obsidian-mindmap-nextgen](https://github.com/verocloud/obsidian-mindmap-nextgen) 的 fork。
它保留原有思维导图功能，并新增独立交互式 HTML 导出、`Open mindmap` 命令、导出命令、
离线/自包含导出、自定义正文字体、导出页面工具栏以及可配置的导出位置。

[![Release workflow](https://img.shields.io/github/actions/workflow/status/WangYLon/obsidian-mindmap-nextgen-html/release.yml?logo=github&style=for-the-badge)](https://github.com/WangYLon/obsidian-mindmap-nextgen-html/actions)
[![Latest release](https://img.shields.io/github/v/release/WangYLon/obsidian-mindmap-nextgen-html?style=for-the-badge&sort=semver)](https://github.com/WangYLon/obsidian-mindmap-nextgen-html/releases)

> **版本状态：** 最新已发布版本为 `v2.1.0`。当前 `main` 分支还包含下一批 HTML 导出改进
> （工具栏、离线资源缓存、自定义正文字体、导出位置、导出选择器、批量导出、打印布局等），
> 这些改动计划在下一个版本中发布。

## 目录

- [功能亮点](#功能亮点)
- [安装](#安装)
  - [从 Release 安装](#从-release-安装)
  - [从源码安装](#从源码安装)
- [使用](#使用)
  - [命令](#命令)
  - [“更多选项”菜单](#更多选项菜单)
  - [内联思维导图](#内联思维导图)
  - [打开思维导图命令](#打开思维导图命令)
  - [导出思维导图为 HTML](#导出思维导图为-html)
  - [批量导出 #mindmap 笔记](#批量导出-mindmap-笔记)
- [HTML 导出详解](#html-导出详解)
  - [导出内容](#导出内容)
  - [导出位置与在文件管理器中定位](#导出位置与在文件管理器中定位)
  - [导出工具栏](#导出工具栏)
  - [主题](#主题)
  - [正文字体与自定义字体](#正文字体与自定义字体)
  - [离线本地化与缓存](#离线本地化与缓存)
  - [嵌入块与 admonition](#嵌入块与-admonition)
  - [打印](#打印)
  - [限制](#限制)
- [其他功能](#其他功能)
  - [复选框](#复选框)
  - [LaTeX](#latex)
  - [语法高亮](#语法高亮)
  - [节点样式与折叠](#节点样式与折叠)
- [Frontmatter](#frontmatter)
- [设置](#设置)
  - [HTML 导出设置](#html-导出设置)
  - [着色方式](#着色方式)
  - [线条粗细](#线条粗细)
  - [高亮内联导图](#高亮内联导图)
  - [使用标题作为根节点](#使用标题作为根节点)
  - [Markmap 设置](#markmap-设置)
- [开发](#开发)
  - [环境要求](#环境要求)
  - [项目结构](#项目结构)
  - [HTML 导出管线](#html-导出管线)
  - [重要实现约束](#重要实现约束)
  - [测试](#测试)
  - [构建与发布](#构建与发布)
- [致谢](#致谢)

## 功能亮点

- **交互式思维导图视图**：支持 Markdown 笔记，支持固定（pinned）和非固定（unpinned）标签页。
- **独立 HTML 导出**：可在任意浏览器中打开，支持折叠/展开、平移和缩放。
- **HTML 导出工具栏**：适应窗口、全部展开、全部折叠、全屏、打印。
- **导出选择器与批量导出**：选择一个笔记，或勾选多个带 `#mindmap` 标签的笔记一起导出。
- **离线本地化**：可选地把 Markmap、d3、KaTeX（含字体）和 highlight.js 内联到导出的 HTML 中。
  本地化资源会按版本缓存。
- **主题支持**：`light`、`dark` 或 `auto`（跟随 Obsidian 当前主题），颜色取自 Obsidian 主题变量。
- **自定义正文字体**：使用 Obsidian 正文字体并附带跨平台回退字体栈，或嵌入仓库中的字体文件。
- **可配置的导出位置**：单文件导出、批量导出和右键菜单导出统一使用同一个仓库文件夹。
- **打开思维导图命令**：从命令面板选择 `#mindmap` 笔记，并直接以思维导图形式打开。

## 安装

### 从 Release 安装

1. 从 [最新 Release](https://github.com/WangYLon/obsidian-mindmap-nextgen-html/releases) 下载
   `main.js`、`manifest.json` 和 `styles.css`（或提供的 zip）。
2. 将这些文件放入：
   `<vault>/.obsidian/plugins/obsidian-mindmap-nextgen-html/`
3. 重新加载 Obsidian，并在“设置 → 第三方插件”中启用 **Mindmap NextGen (HTML Export)**。

插件 id 是 `obsidian-mindmap-nextgen-html`，因此可以与原版 Mindmap NextGen 插件同时安装，
不会冲突。

### 从源码安装

将仓库克隆到插件目录：

```bash
cd <vault>/.obsidian/plugins
git clone https://github.com/WangYLon/obsidian-mindmap-nextgen-html obsidian-mindmap-nextgen-html
cd obsidian-mindmap-nextgen-html
pnpm install
pnpm run dev
```

`pnpm run dev` 会以 watch 模式运行 webpack 并写入 `main.js`。当前构建使用 pnpm 11，
并依赖仓库中的 `pnpm-workspace.yaml`。发布流程使用 Node.js 23。

## 使用

### 命令

打开命令面板（Ctrl/Cmd+P）并搜索：

- **打开‘非固定模式’思维导图**（Open unpinned mindmap）——将当前活动笔记显示为思维导图，
  并跟随文件变化。
- **打开‘固定模式’思维导图**（Open pinned mindmap）——将思维导图固定到当前笔记。
- **打开思维导图**（Open mindmap）——打开一个列出 `#mindmap` 笔记的选择器。输入时会搜索所有
  Markdown 笔记。选择没有该标签的笔记时会先弹出确认。
- **导出思维导图为 HTML**（Export mindmap as HTML）——打开与上一条风格一致的选择器，选择笔记后
  导出为 HTML。
- **批量导出 #mindmap 笔记为 HTML**（Batch export #mindmap notes as HTML）——打开带复选框和
  实时筛选的多选对话框，然后导出选中的笔记。

### “更多选项”菜单

思维导图标签页右上角的菜单包含：

- **固定/取消固定**——将标签页固定到某个笔记，或跟随当前活动笔记。
- **导出为 HTML**——导出当前思维导图。
- **折叠所有**——折叠所有节点，只保留根节点可见。
- **显示/隐藏工具栏**——切换 Obsidian 内思维导图的 Markmap 工具栏。

### 内联思维导图

插入一个标记为 `markmap` 的代码块：

````markdown
```markmap
# Mindmap
## Mindmap
```
````

### 打开思维导图命令

`打开思维导图` 命令会列出带 `#mindmap` 标签的笔记（同时支持行内标签和 frontmatter 标签）。
开始输入后会搜索所有 Markdown 笔记。选择器对文件名和仓库相对路径都使用模糊子序列匹配。

没有该标签的笔记在打开前会弹出确认对话框。思维导图会以普通标签页打开，而不是分屏打开。

### 导出思维导图为 HTML

从命令面板打开选择器，或使用思维导图标签页菜单中的 **导出为 HTML**。笔记会被渲染为独立的
HTML 文件，保存到配置的导出文件夹中。每次导出时：

- 文件写入 **HTML 导出位置** 设置指定的文件夹。
- 系统文件管理器会打开并选中导出的文件（仅桌面端）。
- 如果同名文件已存在，将会被覆盖。因此重复导出同一笔记会更新同一个 HTML 文件。
- 导出不会保存当前缩放/平移状态；打开导出页面时会得到独立的交互式视图。

### 批量导出 #mindmap 笔记

批量命令会打开一个对话框，其中包含：

- 每个带 `#mindmap` 标签的笔记一行；
- 每行一个复选框；
- 实时筛选（按文件名或路径）；
- **全选**（当前可见行）和 **清空**（所有选择）；
- 已选数量；
- 从 HTML 导出位置设置读取的目标文件夹。

在至少选中一个笔记之前，导出按钮是禁用的。导出会逐个文件执行。同一批中文件名（basename）
相同的笔记会自动加上 `-2`、`-3` 等后缀。批量导出结束后，会在系统文件管理器中定位第一个成功写入
的文件。通知会显示导出数量、目标文件夹以及失败数量。

## HTML 导出详解

### 导出内容

生成的 HTML 是一个自包含页面，使用 Markmap 的浏览器构建重新创建思维导图。它包含：

- **交互式思维导图**——折叠/展开、平移、缩放。
- **数学公式**——使用 KaTeX 渲染。
- **嵌入块**——`![[note#^block]]`、`![[note#heading]]`、`![[note]]` 和
  `[[note#heading]]` 引用会以内联方式渲染。
- **Admonition 块**——嵌入内容中的 `ad-note` / `ad-<type>` 围栏会转换为 callout 风格的
  HTML（标题和内容），包括其中的表格和公式。
- **图片**——`![[image.png|width]]` 和 `[[image.png|width]]` 会变成 base64 内嵌的 `<img>`
  元素。宽度优先使用 `|width` 参数，否则使用 **HTML 导出图片宽度** 设置。
- **Callout 样式**——导出时插件会在目标主题下探测真实的 Obsidian `.callout` 元素，并复制其
  计算后的样式。
- **正文字体**——使用 Obsidian 当前正文字体，并附带固定的跨平台回退字体栈；也可以嵌入仓库中的
  自定义字体文件。
- **主题颜色**——背景、文字、链接、代码、边框和标记颜色都从 Obsidian 主题 CSS 变量读取。
- **工具栏与打印支持**——见下文。

### 导出位置与在文件管理器中定位

**HTML 导出位置** 设置是一个仓库相对文件夹，默认为 `mindmap-html`。可以直接输入路径，也可以
使用文件夹选择器选取；文件夹不存在时会自动创建。留空时使用默认值。

所有导出路径都使用该文件夹：

| 入口 | 输出 |
|---|---|
| 标签页菜单 → 导出为 HTML | `<folder>/<note basename>.html` |
| 命令面板 → 导出思维导图为 HTML | `<folder>/<note basename>.html` |
| 批量导出 | `<folder>/<note basename>.html`，同一批内重名加 `-2`、`-3` |
| 插件内部导出辅助函数 | 同样使用统一的写入逻辑 |

在桌面端，单文件导出完成后插件会调用 Electron 的 `shell.showItemInFolder` 定位写入的文件；
批量导出后会定位第一个成功写入的文件。在移动端，或 shell API 不可用时，会跳过定位。文件本身
不会被打开。

### 导出工具栏

导出页面右上角会显示一个小工具栏，包含：

- **适应窗口**——将整张思维导图适配到当前视口。
- **全部展开**——清除所有节点的 `fold` 状态并重新渲染。
- **全部折叠**——折叠所有节点。
- **全屏 / 退出全屏**——切换浏览器全屏。
- **打印**——打印整张思维导图（见 [打印](#打印)）。

按钮文案跟随 Obsidian 的语言设置。

### 主题

**HTML 导出主题** 设置有三个值：

- `light`——使用 Obsidian 亮色主题配色。
- `dark`——使用 Obsidian 暗色主题配色。
- `auto`——跟随导出时 Obsidian 当前使用的主题。

插件读取 CSS 变量和探测 callout 样式时，会临时给 document.body 加上目标的
`theme-light` / `theme-dark` 类，读取完成后立即恢复原来的类。

导出页面的 CSS 会设置 `--mmng-*` 颜色变量，并在 `#mindmap` 上覆盖 Markmap 变量，例如
`--markmap-text-color`、`--markmap-code-bg` 和 `--markmap-table-border`。因此亮色/暗色配色
会跟随 Obsidian 主题，而不是 Markmap 写死的颜色。

### 正文字体与自定义字体

默认情况下，导出页面使用从 Obsidian 的 `--font-text-override` / `--font-text` / 计算后的
正文字体读取到的字体，后面附带回退字体栈：

```css
-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial,
"Noto Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei",
"Noto Sans CJK SC", sans-serif
```

如果目标机器上没有原字体，浏览器会按这个字体栈回退。由于回退字体的度量不同，外观可能仍会有
差异，但页面保持可读。

**自定义正文字体** 设置默认关闭。开启后，点击 **从库中选择** 按钮选择仓库中已有的字体文件。
支持的后缀为 `.woff2`、`.woff`、`.ttf` 和 `.otf`。选中的文件会从仓库读取、转换为 base64，并
以 `@font-face` 规则内嵌。最终字体栈为：

```
[custom font], <Obsidian body font>, <fallback stack>
```

仓库外的字体必须先复制到仓库中。如果文件缺失、类型不支持或无法读取，插件会弹出通知，并回退到
Obsidian 正文字体。页面会在创建 Markmap 之前等待 `document.fonts.load()`，确保节点尺寸按内嵌
字体测量。

### 离线本地化与缓存

默认情况下，导出页面从 jsDelivr 加载 Markmap、d3、KaTeX 和 highlight.js。开启
**本地化资源（离线可用）** 后，导出的文件将不依赖网络。

开启后会下载并内联：

- `d3@7`（`dist/d3.min.js`）
- `markmap-view@0.18.12`（`dist/browser/index.js`）
- `markmap-lib@0.18.12`（`dist/browser/index.iife.js`）
- `katex@0.16.18`（`dist/katex.min.js` 和 `dist/katex.min.css`；CSS 引用的 woff2 字体也会
  下载并以 data URL 形式内嵌）
- `highlight.js@11.11.1`（`highlight.min.js` 和 `styles/default.min.css`）

这些下载发生在导出时，因此第一次本地化导出需要网络连接。下载后的资源会保留在会话内存中，同时
写入插件文件夹中的缓存文件：

```
<plugin folder>/html-export-assets.cache.json
```

缓存以签名区分，签名包含缓存格式版本和上述资源版本。只要任一版本变化，旧缓存就会被忽略并重新
下载。后续导出（同一会话或新的 Obsidian 会话）可以在断网时使用缓存。缓存读取或写入失败只会
记录警告，不会中断导出。

在导出页面中，`mmngLocalize = true` 时会跳过 Markmap 的 `getUsedAssets()` 运行时 CDN 加载，
因为页面已经内联了所需的一切。

### 嵌入块与 admonition

在思维导图中，如下链接：

```markdown
![[Some Note#^block-id]]
![[Some Note#heading]]
![[Some Note]]
[[Some Note#heading]]
```

会在导出时解析。被引用笔记的 Markdown 通过 `embeds` 数组传输，数组内容以 base64 编码，避免
换行和引号破坏页面。

块提取规则：

- 块末尾独立的 `^id` 行会向上扩展，包含上方的内容（例如围栏代码块）。
- 内容行末尾的 id（`content ^id`）从该行开始，不向上扩展。
- 向下扩展只包含缩进更深的行，同级列表项会被排除。

嵌入内容中的 `ad-<type>` 围栏会逐行解析并转换为 `.mmng-callout` 元素。解析器允许围栏行前后
有空白、缩进、三个或更多反引号，以及 `title:`、`collapse:`、`icon:`、`color:` 等元数据行。
ad-note 中的表格会通过页面的 Markdown 渲染器渲染。

### 打印

打印按钮（以及 Ctrl/Cmd+P）会利用 `beforeprint` 临时把 SVG 的 transform 替换为覆盖所有可见
内容的 viewBox，并移除缩放 transform。因此无论当前缩放/平移状态如何，打印页面都会包含完整的
当前思维导图。`afterprint` 会恢复交互式视图。打印 CSS 会隐藏工具栏。

### 限制

- 默认（非本地化）导出在打开时仍需要网络连接。
- 本地化导出会内嵌图片和字体，HTML 文件可能较大。
- 系统正文字体无法自动内嵌；如果需要跨机器完全一致的字体，请使用自定义字体设置，或打印成 PDF。
- 自定义字体选择器只列出仓库中的字体。
- 在系统文件管理器中定位文件仅支持桌面端。
- 主笔记正文中直接书写的 `ad-*` 围栏不会被导出流程转换；admonition 转换只应用于嵌入块内容。
- 导出页面的工具栏和打印视图不包含原 Obsidian 内的 Markmap 工具栏（搜索/颜色等）。

## 其他功能

### 复选框

复选框会显示在思维导图中：

```markdown
# Housework
## Main
- [x] Dishes
- [ ] Cleaning the bathroom
- [x] Change the light bulbs
- [ ] something else
## [x] Also works on titles
```

### LaTeX

用单美元符号包裹行内公式：

```markdown
$\frac{\partial f}{\partial t}$
```

或者使用两个美元符号表示多行公式：

```markdown
$$
\frac{\partial f}{\partial t}
$$
```

### 语法高亮

Markmap 使用 highlight.js 的样式。可以把与 highlight.js 兼容的 CSS 主题放入 Obsidian 的 CSS
代码片段文件夹，并在“设置 → 外观”中启用。例如，默认样式可以从这里下载：
https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.11.1/styles/

当内容包含代码块时，导出的 HTML 会自动包含 highlight.js。

### 节点样式与折叠

可以使用带 CSS 样式声明的内联 HTML 注释来设置单个节点的样式和折叠状态：

```markdown
# Project <!-- nodeColor: #663366 -->
## Risks <!-- bgColor: red; color: white; fold: this -->
- Item one
- Item two
## Goals <!-- nodeColor: #2e86de; fold: tree -->
### Short term
### Long term
```

支持的参数：

| 参数 | 作用 | 是否传播给子节点 |
|-----------|--------|------------------------|
| `nodeColor` | 分支线条/圆圈颜色 | 是 |
| `bgColor` | 节点标签背景色 | 否 |
| `color` | 节点标签文字颜色 | 否 |
| `fold: this` | 默认折叠该节点 | 否 |
| `fold: tree` | 默认折叠该节点及其所有后代 | 否 |

## Frontmatter

部分设置可以在每个文档的 frontmatter 中指定。设置后 frontmatter 优先于全局设置。

插件使用 Markmap 的设置，但 `extraJs` 和 `extraCss` 除外。示例：

```markdown
---
markmap:
  highlight: true
  titleAsRootNode: true
---
```

## 设置

### HTML 导出设置

这些设置位于插件设置中的 **HTML 导出** 下，作用于所有 HTML 导出。它们是全局设置，不能通过
单篇笔记的 frontmatter 设置。

| 设置 | 字段 | 默认值 | 说明 |
|---|---|---|---|
| HTML 导出位置 | `htmlExportFolder` | `mindmap-html` | 所有 HTML 导出的仓库文件夹。支持文件夹选择器；缺失的文件夹会自动创建。留空时使用默认值。 |
| HTML 导出图片宽度 | `htmlImageWidth` | `300` | 图片嵌入未指定 `\|width` 参数时的默认宽度。 |
| HTML 导出主题 | `htmlExportTheme` | `light` | `light`、`dark` 或 `auto`（导出时跟随 Obsidian 当前主题）。 |
| 本地化资源（离线可用） | `htmlExportLocalize` | `false` | 内联 d3、Markmap、KaTeX 和 highlight.js。首次导出需要联网，后续可使用插件缓存。 |
| 自定义正文字体 | `htmlExportCustomFontEnabled` / `htmlExportCustomFontFile` | `false` / 空 | 嵌入仓库中的字体文件。选择字体要求文件已在仓库中。 |

### 着色方式

有三种着色模式，可在全局或单个文档中设置：

- **按分支着色**：每条分支随机分配颜色。颜色冻结层级控制分支在超过该层级后保持祖先颜色。
- **按深度着色**：根据节点深度分配颜色；前三层分别有独立颜色设置。
- **单一颜色**：所有分支使用同一种颜色。

### 线条粗细

配置前三层的线条粗细，以及更深层级的默认粗细。

### 高亮内联导图

Frontmatter 设置：`highlight`。为内联思维导图添加对比背景。

### 使用标题作为根节点

Frontmatter 设置：`titleAsRootNode`。将笔记标题作为根节点，避免在文档顶部重复标题。

### Markmap 设置

插件设置中包含节点高度、行高、间距、水平内边距、初始展开层级、动画时长和最大宽度等选项，并与
Markmap 自身的选项处理配合使用。

## 开发

### 环境要求

- Obsidian 桌面端（文件管理器定位在桌面端使用 Electron；插件本身仍可安装在移动端）。
- Node.js（CI 工作流使用 Node 23）。
- pnpm 11，并使用仓库中的 `pnpm-workspace.yaml`。
- 一个用于开发模式安装插件的 Obsidian 仓库。

### 项目结构

| 路径 | 职责 |
|---|---|
| `src/core/entry.ts`、`src/core/main.ts`、`src/core/events.ts` | 插件生命周期、初始化、命令注册和共享事件。 |
| `src/rendering/renderer-common.ts` | Markmap `Transformer`、转换管线、资源加载和选项。 |
| `src/rendering/renderer-tab.ts` | 思维导图标签页状态与渲染；右键菜单导出的入口。 |
| `src/rendering/screenshot.ts` | HTML 导出核心：Markdown 预处理、块提取、主题/callout 探测、字体处理、本地化资源加载与缓存、HTML 模板、导出工具栏/打印、输出写入。 |
| `src/rendering/custom-font-picker.ts` | 仓库字体 `SuggestModal`。 |
| `src/export/export-commands.ts` | 命令面板导出流程、批量导出对话框和批量文件写入。 |
| `src/utilities/vault-export.ts` | 解析 `htmlExportFolder`、创建文件夹、把 HTML 写入仓库。 |
| `src/utilities/file-reveal.ts` | Electron `shell.showItemInFolder` 和仓库路径解析；`app.showInFolder` 兜底。 |
| `src/views/mindmap-suggest.ts` | `打开思维导图` 和单笔记导出共用的笔记选择器。 |
| `src/views/mindmap-tag.ts` | `#mindmap` 标签检测和模糊匹配工具。 |
| `src/views/vault-folder-suggest.ts` | 导出位置设置使用的仓库文件夹选择器。 |
| `src/settings/filesystem.ts` | 默认值、全局/文件/代码块设置类型、设置持久化。 |
| `src/settings/components/pages.ts` | 设置界面；HTML 导出小节在这里。 |
| `src/settings/components/SettingComponent.ts` | 可复用的设置控件封装。 |
| `src/translation/{en,zh-simplified,zh-traditional}.ts` | 界面文案。翻译对象必须保持与 `en` 相同的结构。 |
| `test-preprocess.mjs`、`test-embed-e2e.mjs` | 回归脚本；目前复制了 `screenshot.ts` 中的部分函数，以便不依赖 Obsidian 运行。 |
| `styles.css` | 插件界面样式，包括批量导出列表。 |

### HTML 导出管线

从高层看，`src/rendering/screenshot.ts` 中的 `downloadHtml` 会执行：

1. `preprocessMarkdown`：
   - 将 `![[images]]` / `[[images]]` 转换为 base64 `<img>`，并用内联 `<span>` 包裹（包裹可以
     防止图片在行首被解析为 HTML 块，从而吞掉后续的嵌套列表项）；
   - 将嵌入的笔记/块替换为 `<mmng-embed data-index="N">` 占位符，并把它们的 Markdown 收集到
     `embeds` 数组；
   - 处理 `bulletifyBareEmbeds` 和普通 wikilink。
2. 对于嵌入内容，`buildEmbed` 调用 `extractBlock` 从被引用笔记中提取指定的块或标题内容。
3. 读取目标 Obsidian 主题（`htmlExportTheme`），临时切换 body 的类以读取 CSS 变量和 callout
   样式。
4. 构建正文字体栈（自定义字体、Obsidian 正文字体、回退字体栈），如果启用了自定义字体则读取
   并内联。
5. 如果启用了 `htmlExportLocalize`，从内存/磁盘缓存加载本地化资源包，或下载并缓存。
6. 渲染 HTML 模板：
   - 内联或通过 CDN 加载 d3、Markmap、KaTeX 和 highlight.js；
   - 内嵌图片、嵌入内容、主题 CSS、callout CSS 和字体；
   - 包含工具栏和打印 CSS。
7. `writeHtmlToVault` 将文件写入 `htmlExportFolder`；桌面端随后调用 `revealVaultPath`。

在生成的页面中，主脚本会：

1. 创建 `markmap.Transformer` 并转换 Markdown。
2. 如果未启用本地化，加载使用的 Markmap 资源（`getUsedAssets`）。
3. 通过 Markdown-It 渲染 `<mmng-embed>` 占位符；`convertAdmonitions` 解析嵌入内容中的
   `ad-*` 围栏。
4. 初始化 Markmap，如有需要等待自定义字体，重新测量嵌入内容，并适应视口。
5. 绑定工具栏、全屏状态和打印 viewBox 逻辑。

批量导出会对每个选中的笔记执行同一个 `renderHtmlForExport`，然后通过同一个仓库导出辅助函数
写入所有结果。

### 重要实现约束

以下内容很容易被破坏，并且之前已经引发过 bug：

1. **模板转义**：在 `renderHtml` 的 TypeScript 模板字符串中，不要出现裸反引号（注释中也不行），
   并避免在模板 JavaScript 中使用反斜杠转义序列。反引号/换行/tab 使用 `String.fromCharCode`。
   保持现有的字面 `<script>`/`</script>` 写法；改动它可能导致脚本未闭合。
2. **图片**：导出时将 `<img>` 包在 `<span>` 中；行首图片会被当作 HTML 块并吞掉嵌套列表内容。
3. **嵌入内容**：通过 base64 的 `embeds` 数组和 `data-index` 属性传递 Markdown，不要把换行放进
   HTML 属性。
4. **`replaceAsync`**：必须从后向前串行执行，避免索引被破坏以及错误的循环引用检测。
5. **KaTeX 时机**：在 Markmap 转换 Markdown 之前同步加载 KaTeX。
6. **本地化**：资源已内联时必须跳过 `getUsedAssets`，否则页面会再次尝试从 CDN 加载。缓存
   格式或版本变化时需要更新缓存签名。
7. **主题**：`auto` 跟随导出时 Obsidian 当前主题。颜色和 callout 样式是在目标主题下探测的，
   不是硬编码的。
8. **导出位置**：所有导出路径都必须经过 `vault-export.ts`；文件夹路径是仓库相对路径，缺失时
   自动创建。
9. **定位文件**：只有桌面端支持定位文件。如果希望定位文件，不要改回只依赖浏览器下载的方式。
10. **打印**：不要用 `mm.fit()` 替代打印流程。导出使用覆盖所有内容的 viewBox，因此无论缩放
    状态如何都能完整打印。

### 测试

在仓库根目录运行：

```bash
npx tsc --noEmit -p tsconfig.json   # TypeScript 检查
pnpm run build                     # 生产构建
node test-embed-e2e.mjs            # 预处理/块提取/转换链路
node test-preprocess.mjs           # 纯预处理函数
pnpm test                          # vitest（已有单元测试）
```

JavaScript 回归脚本目前复制了 `screenshot.ts` 中选定的辅助函数。如果修改了图片包裹、块提取或
admonition 处理，请同时更新源码和对应的检查。

已知测试状态：撰写本文档时，`src/internal-links/parse-internal-links.test.ts` 中有一个既有
vitest 用例失败（URL 中含空格的 Markdown 链接），该失败与 HTML 导出无关。

### 构建与发布

开发构建：

```bash
pnpm install
pnpm run dev
```

发布构建：

```bash
pnpm install
pnpm run build
```

`.github/workflows/release.yml` 中的发布工作流由推送 tag 触发。打 tag 之前：

1. 更新 `manifest.json` 中的版本，并在 `versions.json` 中添加相同的版本/最低应用版本。确保
   tag、`manifest.json` 和 `versions.json` 保持一致。
2. 运行上面的构建和测试。
3. 提交改动。
4. 创建并推送 tag，例如：

```bash
git tag v2.2.0
git push origin v2.2.0
```

工作流会构建插件、创建 zip，并把 `main.js`、`manifest.json` 和 `styles.css` 附加到 GitHub
Release。插件 id 是 `obsidian-mindmap-nextgen-html`；tag 版本应遵循 `vX.Y.Z` 格式。

## 致谢

- 原插件：[verocloud/obsidian-mindmap-nextgen](https://github.com/verocloud/obsidian-mindmap-nextgen)
- Markmap：[markmap.js.org](https://markmap.js.org/)
- KaTeX：[katex.org](https://katex.org/)
- highlight.js：[highlightjs.org](https://highlightjs.org/)
- Obsidian：[obsidian.md](https://obsidian.md/)
