# 项目交接文档 — Mindmap NextGen (HTML Export)

> 最后更新:2026-12-27
> 用途:让下一轮接手的模型/开发者快速掌握:目标、已验证的决策、当前状态、待办、约束和操作入口。
> 详细技术复盘见本文档"关键约束"与第 6 节;CI/CD 教学笔记 `GITHUB-ACTIONS-NOTES.md` 已移出工作区(不在本仓库)。

---

## 1. 项目目标

基于 [verocloud/obsidian-mindmap-nextgen](https://github.com/verocloud/obsidian-mindmap-nextgen) 的 Obsidian 插件 fork,目标:

1. **HTML 导出**:右键导图 Tab → "Export as HTML",生成独立、交互式(可折叠/缩放)的 HTML,内容与 Obsidian 内渲染一致(公式、嵌入块、图片、字体、callout 样式)。
2. **`Open mindmap` 命令**:命令面板直接选择带 `#mindmap` 标签的笔记打开固定式导图(无需先打开笔记),输入时模糊搜索全部笔记,无标签时确认后强行打开。
3. **可发布**:fork 到个人仓库并按 Obsidian 插件规范发布(已完成 v2.2.0 发布)。

**当前已发布 v2.2.0,包含第 6 节的暗色主题、离线本地化、HTML 导出设置项重组,以及工具栏、导出命令/批量导出、字体、打印、资源缓存、导出位置与自动定位等全部功能。**

---

## 2. 已确认决策(含理由与被否决选项)

**决策 1:导出格式只保留 HTML,移除 PNG/SVG。**
理由:PNG/SVG 经多轮方案均不满足要求(文字截断、公式错乱、黑块、样式丢失、html-to-image 不可用);HTML 的公式/交互/嵌入/字体全部验证满意,用户明确"对现在的导出结果挺满意的"。
被否决的选项:纯 SVG 降级方案(foreignObject → text/image,公式显示 LaTeX 源码、样式简化,用户嫌丑);基于 HTML 渲染的 iframe + html-to-image 方案(用户反馈"完全不可用")。

**决策 2:HTML 导出采用"独立 HTML + CDN 渲染"路线,而不是序列化 Obsidian DOM 或内联全部样式。**
理由:独立 HTML 不依赖 Obsidian 样式体系,公式、折叠、缩放、嵌入全部可用;序列化 DOM 需要内联 Obsidian 样式,was 多轮失败(样式丢失、字体、katex 双份)。
被否决的选项:序列化 Obsidian DOM + 递归内联计算样式(SVG 路线,已失败);纯 SVG 元素(第 1 条)。

**决策 3:嵌入块内容用 `embeds` 数组(markdown 原文、base64 编码注入 `<script>`)传递,页面内用 markmap 自带 markdown-it 渲染,而不是 data-md/data-html 属性,也不是 Obsidian MarkdownRenderer。**
理由:data-md 属性含换行会破坏 markdown-it 解析(整个页面语法错误);Obsidian 的 `MarkdownRenderer.renderMarkdown` 在导出时返回空内容(component 生命周期问题,已尝试 `component.load()` 无效);base64 数组彻底避开转义问题。
被否决的选项:`<mmng-embed data-md="...">`(换行解析失败);`data-html`(同上);Obsidian MarkdownRenderer(返回空)。

**决策 4:块引用提取规则——独立 id 行向上扩展、行尾 id 向下扩展、向下只含更深缩进(排除同级)。**
理由:Obsidian 真实写法多种:ad-note 的 `^id` 是独立行(块在上方);`内容 ^id` 是行尾 id(块从该行开始);嵌套列表子项缩进更深,同级列表项属于另一个块。多轮 bug 后逐一验证。
被否决的选项:固定向上扩展(首行 id 会把上方整棵列表包含进来);固定向下扩展(会把同级 2./3. 也包含进来)。

**决策 5:callout 样式通过"探针 `.callout` 元素 + getComputedStyle"在导出时提取 Obsidian 真实样式。**
理由:用户要求与 Obsidian 外观协调;手写样式不协调。
被否决的选项:手写固定 `.mmng-callout` 样式(用户反馈"有点不协调")。

**决策 6:正文字体跟随 Obsidian 的 `--font-text-override`(fallback `--font-text` / body fontFamily)。**
理由:用户要求导出字体使用 Obsidian 正文字体;且用户以后可能改字体。
被否决的选项:固定字体;不处理字体。

**决策 7:图片 `![[img|w]]` 与 `[[img|w]]` 一律转 base64 直接预览(不再 hover),宽度优先级 `|参数` > 全局 `htmlImageWidth` 设置。**
理由:用户反馈 hover 浮层图片固定 300px 不随缩放;用户接受"直接 base64 预览"的备选方案。
被否决的选项:`[[img]]` hover 预览(页面缩放不跟随);不内嵌 base64(app:// 协议导出后不可用)。

**决策 8:`Open mindmap` 命令:标签匹配去掉 `#` 后比较 `mindmap`,同时检查 inline tag 与 frontmatter tags;空输入显示 #mindmap 笔记,输入时搜索全部笔记;无标签弹确认框;以普通标签页打开(不分屏)。**
理由:用户明确需求(标签固定 mindmap、输入不限定标签、无标签确认、普通标签页)。
被否决的选项:只匹配 inline tags(用户 frontmatter 标签漏掉);严格匹配 `#mindmap` 字符串(格式差异不匹配);`FuzzySuggestModal`(空输入/有输入无法动态换数据源);分屏打开(用户要求普通标签页)。

**决策 9:发布流程用 fork + GitHub Actions Release(`softprops/action-gh-release@v2`),插件改名并改 id。**
理由:旧 action(create-release@v1 / upload-release-asset@v1)已弃用;fork 保留原项目历史与归属;用户选择新插件 id/name/version。
被否决的选项:手动网页发布(可接受但非自动);保留原插件 id(与原版冲突,社区库会拒);沿用旧 action(失效)。

**决策 10:版本从 2.0.0 → 2.1.0(2.0.0 tag 已用过,2.1.0 为本次小更新)。**
理由:用户指定。
被否决的选项:重复使用 v2.0.0。

**决策 11:HTML 导出主题 `htmlExportTheme` 支持 `light`/`dark`/`auto`,默认 `light`;颜色取 Obsidian 主题色。**
理由:用户要求(2026-12-26);`auto` 跟随导出时 Obsidian 当前主题;配色通过临时切换 body 的 `theme-light`/`theme-dark` 类后读取 `--background-primary`、`--text-normal` 等主题变量,并同时提取对应主题的 callout 样式。
被否决的选项:硬编码两套颜色(不与 Obsidian 主题联动);仅提取当前主题(无法强制导出另一种主题)。

**决策 12:导出图片用 `<span><img …></span>` 包裹,并禁用导出页文字选中。**
理由:图片独占行首时,`<img>` 会被 markdown-it 当成 HTML block,把紧随其后的嵌套列表行吞进同一节点(表现为多个子分支挤在一行);包一层内联 `<span>` 后列表结构正常。禁用 `user-select` 是为了让拖动画布直接平移而不是选中文字。
被否决的选项:仅改缩进/只把 tab 换成空格(治标不治本,且破坏代码块缩进)。

**决策 13:嵌入块中的 `ad-<type>` admonition 围栏改为逐行解析,不再用固定正则。**
理由:旧正则要求 `ad-xxx` 后紧跟换行且只有 3 个反引号;围栏行尾带空格(如 `ad-note` 后多一个空格)时匹配失败,整个块退化为代码块文本(表格也不渲染)。新解析器允许围栏行前后空白、缩进、3+ 个反引号,并解析 `title:`/`collapse:`/`icon:`/`color:` 元数据行。
被否决的选项:只给旧正则补 `\s*`(仍无法处理缩进围栏和 4+ 反引号)。

**决策 14:HTML 导出本地化采用"导出时 fetch 并内联"方案 A;KaTeX 字体内嵌(仅 woff2);默认关闭。**
理由:用户确认(2026-12-26)。方案 A 满足"导出的 HTML 断网可看",且不增大插件体积;导出当下需联网。字体内嵌保证离线公式字形一致;默认关闭保持兼容与文件体积。实现上除五个 CDN 常量外,还内联 markmap 动态依赖的 highlight.js(脚本+CSS),本地化时跳过 `getUsedAssets` 运行时加载;fetch 失败时 `Notice` 提示并回退 CDN。下载后的资源还会按版本签名缓存到插件目录 `html-export-assets.cache.json`,首次导出后后续即使断网也能复用缓存。
被否决的选项:方案 B 打包进插件(main.js +约 2MB,用户未选);不内嵌字体(离线字形可能变化);默认开启(文件变大、导出依赖网络)。

**决策 15:清理已失效的截图设置;导出页加工具栏;新增导出命令与批量导出。**
理由:PNG/SVG 移除后 `screenshotBgColor`/`screenshotBgStyle`/`screenshotTextColor`/`screenshotTextColorEnabled` 已无渲染用途,删除可避免设置界面与 README 误导;导出 HTML 增加"适应窗口/全部展开/全部折叠/全屏/打印"按钮;命令面板新增单文件导出与批量导出。批量导出通过 Modal 勾选笔记(不再在 Modal 里输入目标文件夹),目标文件夹统一来自"HTML 导出位置"设置;写入仓库文件夹而非连续触发浏览器下载;同名文件覆盖,同一批重名自动加 `-2` 后缀。
被否决的选项:保留截图设置仅隐藏(代码继续堆积);批量导出用连续浏览器下载(易被浏览器拦截、用户难找到文件)。

**决策 16:导出正文字体追加固定 fallback 栈;新增"自定义正文字体"设置(默认关闭,用选择器而非手输路径);打印自动适配整页。**
理由:Obsidian 正文字体只是本机字体名,换机器会回退;追加系统 fallback 栈保证可读。自定义字体从仓库读取(`app.vault.adapter.readBinary`)并 base64 内嵌,支持 woff2/woff/ttf/otf;"从库中选择"用 Obsidian `SuggestModal` 文件选择器;库外字体不再提供自动导入,用户需自行复制到仓库后再选;未设字体/类型不支持/读取失败时 Notice 并回退 Obsidian 字体。开启自定义字体时先用 `document.fonts.load` 等字体就绪再 `setData`,避免按回退字体测量尺寸。打印时通过 `beforeprint` 把 SVG 切到覆盖全部内容的 viewBox 并移除缩放 transform,`afterprint` 恢复,避免手动缩放才能整页显示。
被否决的选项:只加 fallback 不做自定义字体(用户要求两者都要);只把打印按钮改为 `mm.fit()`(仍会按屏幕比例裁剪,不解决整页问题);让用户手输字体路径(用户觉得麻烦)。

**决策 17:导出命令流程向"打开思维导图"对齐;批量导出改为勾选。**
理由:单文件导出命令打开 `MindmapSuggestModal`(空输入列 #mindmap 笔记、输入时搜索全部笔记、实时模糊查询),选中后导出;批量导出打开自定义 Modal,列出 #mindmap 笔记并带复选框、实时筛选、全选/清空、已选计数,未选中时导出按钮禁用;目标文件夹统一取自设置"HTML 导出位置"。不再自动导出全部 #mindmap 笔记。
被否决的选项:命令直接导出当前活动文件(用户觉得流程怪);批量导出全部标签笔记(笔记太多)。

**决策 18:导出后自动在系统文件管理器中定位导出文件(不打开文件)。**
理由:单文件与批量导出都写入选定的仓库文件夹后,用 `FileSystemAdapter.getFullPath` + `shell.showItemInFolder` 定位文件(批量选第一个成功文件;失败/移动端回退 `app.showInFolder` 或跳过);不会打开文件本身。
被否决的选项:依赖浏览器下载后猜测文件名/目录(不可靠);直接打开导出文件(用户明确只要选中)。

**决策 19:新增"HTML 导出位置"设置,所有 HTML 导出统一写入该仓库文件夹。**
理由:用户要求(2026-12-27)。`htmlExportFolder` 默认 `mindmap-html`;设置项可手动输入路径,也可用 `VaultFolderSuggestModal` 选库内文件夹;`writeHtmlToVault` 负责创建不存在的文件夹,单文件按 basename 覆盖,批量保留批内重名 `-2` 规则。单文件导出不再走浏览器下载/系统 Downloads,`downloadBlob` 与 Downloads 直写逻辑已删除。
被否决的选项:保留浏览器下载(拿不到路径且与批量导出位置不一致);批量 Modal 内再单独选文件夹(用户要求和单个统一走设置)。

---

## 3. 当前状态

**代码(分支 `main`,tag `v2.2.0` 指向 release commit `68c4b49`;`cce8d94` 之后的所有本地提交已 push 到 origin `WangYLon/obsidian-mindmap-nextgen-html`,本文档的最终同步提交在 tag 之后;Git 记录见第 9 节):**

- ✅ HTML 导出(菜单:Export as HTML;菜单项只剩这一项导出)
  - markdown 预处理:`preprocessMarkdown`(图片 base64 + 宽度、嵌入块 → `<mmng-embed data-index>` + embeds 数组、`bulletifyBareEmbeds`、普通 wikilink → a)
  - 块提取:`extractBlock`(独立 id 向上 / 行尾 id 向下 / 更深缩进子项 / 同级排除 / 标题引用 / 整文件)
  - callout:导出时 `extractCalloutCss()` 探针提取;ad-note 围栏 → callout div(`renderEmbedMd`)
  - 字体:`extractTextFont()` 读 `--font-text-override`
  - 模板:CDN `d3@7` + `markmap-view@0.18.12` + `markmap-lib@0.18.12` + `katex@0.16.18`(同步加载 katex)
  - 导出模块懒加载:`renderer-tab` 里 `await import('src/rendering/screenshot')`
- ✅ `Open mindmap` 命令(`mindmapnextgen:open-by-tag`):`MindmapSuggestModal` + `ConfirmOpenMindmapModal`(`src/views/mindmap-suggest.ts`),翻译三语言,普通标签页打开(`leafManager.new(file, true)`)
- ✅ 发布流程:`.github/workflows/release.yml` → `softprops/action-gh-release@v2`,`permissions: contents: write`,`pnpm install --no-frozen-lockfile`,上传 zip + 三件套
- ✅ 版本文件:`manifest.json` id=`obsidian-mindmap-nextgen-html`, name=`Mindmap NextGen (HTML Export)`, version=`2.2.0`;`versions.json` 含 `"2.2.0": "1.0.0"`
- ✅ v2.2.0 Release 已由 Actions 成功创建(assets:zip / main.js / manifest.json / styles.css;Actions run `52078596642`,release 页 https://github.com/WangYLon/obsidian-mindmap-nextgen-html/releases/tag/v2.2.0)
- ✅ 验证脚本:`test-embed-e2e.mjs`(mock Obsidian 的预处理+块提取+markmap 转换全链)、`test-preprocess.mjs`(纯函数);`test-export.mjs` 是旧 PNG/SVG 方案(纯 SVG/iframe)的验证脚本,已过时但仍存在;`pnpm test`(vitest)当前有 1 个既有失败(`parse-internal-links.test.ts` 中带空格的 Markdown 链接),与导出无关
- ✅ README 已重写为完整文档:功能、安装、命令、HTML 导出细节(位置/定位/工具栏/主题/字体/离线缓存/嵌入块/打印/限制)、设置、开发架构与发布流程、已知测试状态;并新增 `README-zh.md` 中文对应版本,两份文档顶部互相链接
- ✅ HTML 导出亮暗主题:`htmlExportTheme: 'light' | 'dark' | 'auto'`,默认 `light`;导出时按目标主题读取 Obsidian 主题变量(`--background-primary`、`--text-normal`、`--code-background` 等)生成 `--mmng-*` / `--markmap-*` 配色,并提取该主题下的 callout 样式;嵌入块的 pre/code/table/callout 回退样式改用主题变量
- ✅ 设置项:新增"HTML 导出"小节(`SectionHtmlExportHeading`),`htmlImageWidth` 从"截图"小节移入,并新增 HTML 导出主题下拉;三语言文案已补
- ✅ 修复:导出页禁用文字选中(拖动画布直接平移);图片改为 `<span><img></span>` 包裹,修复图片项下的嵌套列表被合并成一个节点的问题;`test-embed-e2e.mjs` 增加对应回归断言
- ✅ 修复:嵌入块内 `ad-<type>` admonition 围栏改为逐行解析(允许围栏行尾空格、缩进、更长围栏),带 `title:` 与表格的 ad-note 现在能正常渲染为 callout + 表格;`buildEmbed` 的围栏探测也允许行首空白
- ✅ HTML 导出本地化:`htmlExportLocalize: boolean`,默认 `false`;开启后导出时 fetch 并内联 `d3@7`、`markmap-view@0.18.12`、`markmap-lib@0.18.12`、`katex@0.16.18`(css + js + woff2 字体内嵌)与 `highlight.js@11.11.1`(js+css);本地化时跳过运行时 `getUsedAssets`;fetch 失败 `Notice` 提示并回退 CDN
- ✅ 设置项:HTML 导出主题 + 本地化开关均在"HTML 导出"小节;三语言文案与 notice 已补
- ✅ 清理失效截图设置:移除 `screenshotBgColor`/`screenshotBgStyle`/`screenshotTextColor`/`screenshotTextColorEnabled` 及其设置 UI、翻译、README 引用
- ✅ 导出 HTML 工具栏:适应窗口 / 全部展开 / 全部折叠 / 全屏(可切换文案)/ 打印,三语言标签
- ✅ 导出命令与批量导出:`mindmapnextgen:export-html`(先打开与 Open mindmap 一致的笔记选择器,选中后导出)、`mindmapnextgen:export-all-html`(带复选框/实时筛选/全选清空的笔记多选 Modal,导出到仓库文件夹,默认 `mindmap-html`)
- ✅ 本地化资源持久缓存:按版本签名缓存到插件目录 `html-export-assets.cache.json`;首次导出下载并写缓存,后续断网可直接复用;会话内另有内存 Promise 缓存避免批量重复读盘
- ✅ 导出后自动定位:单文件与批量导出写入仓库文件夹后,用系统文件管理器选中该文件(批量选中第一个成功文件);不打开文件本身
- ✅ HTML 导出位置设置:`htmlExportFolder` 默认 `mindmap-html`;可手动输入或通过文件夹选择器选取;所有单文件/批量/右键导出都写入此文件夹;文件夹不存在会自动创建
- ✅ 正文字体回退与自定义字体:导出 `font-family` 追加固定系统 fallback 栈;新增"自定义正文字体"设置(`htmlExportCustomFontEnabled` 默认 false),点击"从库中选择"用 Obsidian SuggestModal 选库内字体(库外字体需先复制进仓库);woff2/woff/ttf/otf base64 内嵌;失败回退 Obsidian 字体
- ✅ 打印适配:打印前临时用覆盖全部内容的 viewBox 替换缩放 transform,打印后恢复;工具栏打印按钮与 Ctrl+P 均生效
- ✅ 代码复查修正:单文件导出将渲染与写入统一包进 try/catch(右键菜单导出也能看到错误通知);两个导出命令的动态 import 增加 catch;`htmlExportFolder` 含 `..` 时回退默认,避免写出仓库;README / README-zh 顶部互链,并校验中文版目录锚点

**工作区**:代码与 README 已全部 push;本文档同步后工作区干净;`GITHUB-ACTIONS-NOTES.md` 已移出工作区(以 `git status` 为准)。

---

## 4. 未完成项(状态 / 依赖)

| # | 项目 | 状态 | 依赖 |
|---|---|---|---|
| 1 | HTML 导出暗色主题(dark/light 设置 + 画布/文字配色 + 嵌入块白字白底问题) | 已完成并手动验证 | 已确认:auto/light/dark,默认 light,用 Obsidian 主题色 |
| 2 | HTML 导出本地化/离线资源(localize 设置) | 已完成并手动验证(20 个 woff2 全部内嵌,断网可打开) | 方案 A(导出时 fetch)+ 内嵌字体 + 默认关闭;见 6.2 |
| 3 | 设置项重组:新建"HTML 导出"小节,移出 `htmlImageWidth` 并加入 dark/light、localize | 已完成 | 三语言翻译已补 |
| 4 | 截图设置(screenshotBgColor/screenshotTextColor 等)在 PNG 移除后已无实际用途 | 已完成 | 已按用户要求删除 |
| 5 | README 完善(补 Open mindmap 命令、导出截图、安装/发布说明) | 已完成(英文 + 中文) | `README.md` 与 `README-zh.md` 已覆盖全部功能与开发流程 |
| 6 | LICENSE 文件(仓库无 LICENSE) | 待确认 | 用户确认原项目许可;社区发布需要 |
| 7 | 提交 Obsidian 社区插件库(PR 到 obsidianmd/obsidian-releases) | 待做 | 5、6 完成 + 满足社区规范 |
| 8 | 版本 2.2.0(下一次发布) | 已完成并已发布 | manifest/versions 已升 2.2.0;tag v2.2.0;Actions Release 成功 |

---

## 5. 下一步建议

1. 主题、本地化、设置项重组、工具栏、导出命令/批量导出、字体 fallback/自定义字体、打印适配、导出位置/自动定位、资源持久缓存与 README 均已完成并验证;接下来补 LICENSE、准备社区发布。
2. **实现顺序**:已完成 v2.2.0 push/tag/Release;下一步补 LICENSE、准备提交 Obsidian 社区插件库。
3. 每次改导出模板后,注意"关键约束"里的转义规则,防止再次出现 `Invalid or unexpected token`。
4. 验证时至少覆盖:嵌套列表(同级排除)、ad-note callout、图片宽度、公式、暗色下的嵌入块可读性、离线打开(断网)渲染。
5. 后续发布:改 `manifest.json`/`versions.json` → `pnpm run build` → `git tag vX.Y.Z && git push origin vX.Y.Z`(Actions 自动发 Release)。

---

## 6. 新功能初步设想(仅设想,未动代码)

### 6.1 HTML 导出暗色主题(dark / light)

> **状态:已完成(未发布)**。最终实现:`htmlExportTheme: 'light' | 'dark' | 'auto'`,默认 `light`;`auto` 跟随导出时 Obsidian 主题;配色取 Obsidian 主题变量;在目标主题下提取 callout 样式。以下为原始设想,保留作背景。

**要解决的问题**:Obsidian 暗色主题下,嵌入块 `![[xxx]]` 的 callout 文字是白色,而导出 HTML 画布背景是白色 → 白字白底,不好看。用户希望可选 dark 或 light。

**初步设想**:
- 设置项 `htmlExportTheme: 'light' | 'dark'`(是否加 `auto` 待确认);默认建议 `light` 或 `auto`(待确认)。
- 导出时按选择注入主题:
  - light:画布背景白、文字深色(css `color` 与 `--markmap-*` 变量);
  - dark:画布背景深色、文字浅色;markmap 有 `.markmap-dark` 类(插件内 `isDarkMode` 时给 body 加过),导出 HTML 可复用:`<body class="markmap-dark">` 并注入对应背景/文字 CSS。
- **白字白底来源排查**:`extractCalloutCss()` 提取的是 **当前 Obsidian 主题**下的 callout 样式;暗色主题下 callout 文字为浅色,而模板背景未跟随 → 需确认(待确认)是 callout 文字色还是 markmap 文本色导致。可选做法:
  1. 导出主题与 Obsidian 当前主题解耦:根据 `htmlExportTheme` 固定两套颜色(最稳,但 callout 颜色可能与 Obsidian 视觉不完全一致);
  2. 导出时强制临时切换 Obsidian 主题再提取 callout 样式(复杂、闪烁,不推荐);
  3. 只覆盖文字色/背景,保留提取的 callout 边框色(折中,待评估)。
- 相关文件:`settings/filesystem.ts`(新字段+默认值)、`settings/components/pages.ts`(设置控件)、`translation/*`、`src/rendering/screenshot.ts`(模板背景/文字与 `.markmap-dark`)。

**待确认**:默认主题;是否提供 auto;暗色时背景/文字具体色值(用 Obsidian 主题色还是固定色)。

### 6.2 HTML 导出本地化(localize,离线可看)

> **状态:已完成(未发布)**。最终实现:方案 A(导出时 fetch 内联),内嵌 KaTeX woff2 字体,默认关闭;额外的 highlight.js(js+css)也已内联;本地化时跳过 `getUsedAssets`;fetch 失败会提示并回退 CDN。以下为原始设想,保留作背景。

**要解决的问题**:导出 HTML 目前引用 CDN(`d3@7`、`markmap-view@0.18.12/dist/browser/index.js`、`markmap-lib@0.18.12/dist/browser/index.iife.js`、`katex@0.16.18` 的 css+js),打开需联网。用户希望可选"本地化"后,资源直接嵌入 HTML,断网也能渲染。

**现有 CDN 常量**(`src/rendering/screenshot.ts` 顶部,版本与 `package.json` 同步):
`D3_CDN`、`MARKMAP_VIEW_CDN`、`MARKMAP_LIB_CDN`、`KATEX_VERSION`、`KATEX_CDN`,以及本地化时额外用到的 `HIGHLIGHT_VERSION`/`HIGHLIGHT_CDN`(highlight.js 11.11.1,与 markmap-lib 内置版本一致)。

**可选方案**:
- **方案 A(导出时 fetch 内联)**:导出时用 `fetch` 下载上述资源文本,替换 `<script src>`/`<link>` 为内联 `<script>`/`<style>`。优点:实现简单、不增大插件体积;缺点:导出当下仍需联网。
- **方案 B(打包进插件)**:把资源作为字符串/资源随插件打包入 `main.js`(webpack 资源导入或独立 chunk),完全离线导出。优点:离线导出也可用;缺点:`main.js`/插件体积增大、加载变慢,需评估资源体积;webpack 当前 `LimitChunkCountPlugin({ maxChunks: 1 })`(单 chunk),拆 chunk 需调整配置。
- 用户需求是"导出的 HTML 不联网也能看",**方案 A 已满足**(导出时联网,之后离线可看);是否要求"离线也能导出"待确认。

**需要一并处理**:
- **KaTeX 字体**:`katex.min.css` 内有 `fonts/*.woff2` 的 `@font-face` 相对路径。内联 css 时字体地址会失效 → 需把字体转 base64 嵌入 css(体积大)或接受字体回退(待确认)。
- **资源版本**:必须与 `package.json` 的 markmap/katex 版本一致;升级依赖时同步改。
- **体积**:d3(~280KB)+ markmap-view/lib(各数百 KB)+ katex css/js(~280KB)+ 字体(可选数 MB)→ 导出 HTML 可能增大数 MB。
- 相关文件:`src/rendering/screenshot.ts`(模板/常量)、`settings/filesystem.ts` + `pages.ts` + 翻译(设置开关)。

**待确认**:方案 A 还是 B;字体是否内嵌;开关默认值(建议默认关闭以保持兼容,待确认)。

### 6.3 设置项结构(用户要求)

新增 **"HTML 导出"设置小节**(原"截图"小节已删除),当前包含:

| 设置项 | 字段 | 说明 |
|---|---|---|
| HTML 导出位置 | `htmlExportFolder` | 仓库内文件夹,默认 `mindmap-html`;单文件/批量统一写入 |
| HTML 导出图片宽度 | `htmlImageWidth` | 全局图片默认宽度,默认 300 |
| HTML 导出主题 | `htmlExportTheme` | `light`/`dark`/`auto`,默认 `light` |
| 本地化资源 | `htmlExportLocalize` | boolean,默认 `false` |
| 自定义正文字体 | `htmlExportCustomFontEnabled` / `htmlExportCustomFontFile` | 默认关闭;仓库内字体路径,开启后内嵌 |

- 涉及:SectionHtmlExportHeading(新翻译)、HtmlImageWidth 迁移、新字段默认值(`settings/filesystem.ts`)、三语言文案。
- 原"截图"小节的 screenshotBgColor / screenshotTextColor 等设置已按决策 15 全部删除,设置面板现在只有"HTML 导出"小节。

---

## 7. 关键约束(踩过的坑,别再踩)

1. **导出 HTML 模板的转义规则**(`renderHtml` 模板字符串内):
   - 不能出现裸反引号(注释里也不行——```` ``` ```` 会提前终止模板字符串);
   - 模板 JS 里避免反斜杠转义序列(`\\s`、`\n` 等),用 `String.fromCharCode(96/10)`、`indexOf/slice` 替代;
   - 不要在 TS 模板字符串里直接写 `</script>`(webpack/esbuild 转义层数错乱 → 生成 HTML 的 script 不闭合 → `Invalid or unexpected token`);当前模板保持无转义的 `<script>`/`</script>` 写法(已验证成功,勿随意改)。
2. **块提取规则**:独立 id 行(`^id`)向上含上方块(代码块/列表);行尾 id(`内容 ^id`)从该行开始、向上不扩展;向下只含**缩进更深**的子项,同级列表项排除;边界=空行/标题/围栏代码块。
3. **嵌入内容**用 embeds 数组 + base64 注入(`JSON.parse(decodeURIComponent(escape(atob("..."))))`),标签只留 `data-index`;不要回到 data-md/data-html 属性(换行/转义问题)。
4. **katex 必须同步加载**:模板里 katex `<script>` 要在 markmap transform 之前(markmap-lib 数学插件在 transform 时同步调 `katex.renderToString`)。
5. **`replaceAsync` 必须串行 + 从后往前**(并发 `Promise.all` 会让 `visited` 误判循环引用)。
6. **图片**:base64 内嵌(Obsidian `app://` 导出后不可用);宽度 = `|参数` > `htmlImageWidth`。
7. **字体**:`extractTextFont()` 读 `--font-text-override` → `--font-text` → body fontFamily。
8. **CDN 版本**:`markmap-* 0.18.12`、`katex 0.16.18`、`highlight.js 11.11.1`,与 `package.json`/markmap-lib 内置版本同步;升级依赖时必须同步改模板常量。
9. **pnpm 11**:配置在 `pnpm-workspace.yaml`(`patchedDependencies` obsidian.patch、`overrides` callbag、`allowBuilds` esbuild);CI 里安装用 `pnpm install --no-frozen-lockfile`。
10. **webpack 配置**:用 `webpack.config.js`(不是 `.mts`,Node < 23.6 无法加载 .mts);构建命令 `pnpm run build`。
11. **插件标识**:id=`obsidian-mindmap-nextgen-html`;版本号 `manifest.json`/`versions.json`/git tag 三者必须一致。
12. **Release workflow**:`softprops/action-gh-release@v2` + `permissions: contents: write`(否则 403);tag 触发用的是 **tag 指向 commit 里的 workflow 文件** → 改 workflow 后需把 tag 移动到新 commit;workflow 被禁用时 push tag 不触发。
13. **Open mindmap 标签匹配**:同时查 `metadataCache.getFileCache().tags`(inline)与 `frontmatter.tags`,去掉 `#` 后与 `mindmap` 比较(大小写不敏感)。
14. **导出 HTML 的联网依赖**:默认模式仍走 CDN 需联网;开启 `htmlExportLocalize` 后资源全部内联、断网可看(导出当下需联网下载)。
15. **图片必须包在 `<span>` 里**:`<img>` 独占行首会被当成 HTML block,吞掉后面的嵌套列表项(子分支挤成一行);导出预处理已改为 `<span><img …></span>`。导出模板还设置了 `user-select: none`(含 `#mindmap *`),否则拖动会选中文字而不是平移画布。
16. **admonition 围栏解析不要回到固定正则**:围栏行尾空格、缩进、4+ 反引号都会让正则失配,导致整块变代码文本;当前 `convertAdmonitions` 逐行解析。模板 JS 里仍禁止出现裸反引号/反斜杠转义(注释里也不行)。
17. **本地化实现细节**:本地化时用 `fetch` 下载 d3/markmap/katex/highlight.js,KaTeX CSS 只保留 woff2 字体并转 base64(共 20 个),内联资产由 `inlineStyle`/`inlineScript` 拼进 `headAssetsHtml`,`inlineScript` 会把 `</script` 转义成 `<\/script`;页面里 `mmngLocalize=true` 时跳过 `getUsedAssets`,否则会重复从 CDN 加载 katex CSS/webfontloader。下载失败会 `Notice` 并回退 CDN。缓存文件为插件目录 `html-export-assets.cache.json`,签名包含缓存格式号与 d3/markmap/katex/highlight 版本;读写失败只 `console.warn`,不影响导出;不要塞进 `data.json`,避免每次保存设置都重写大文件。
18. **导出工具栏/命令**:展开/折叠全部直接修改 `mm.state.data` 上各节点的 `payload.fold` 后调用 `mm.renderData()`;批量导出通过 Modal 把 HTML 写入仓库文件夹默认 `mindmap-html`(同名覆盖、批内重名加 `-2`),不要改成连续触发浏览器下载。截图设置已删除,不要再从旧设置里读取。
19. **正文字体与打印**:导出字体必须是 `[自定义字体?, Obsidian 字体, 固定系统 fallback 栈]` 顺序;自定义字体用 `htmlExportCustomFontEnabled` + `htmlExportCustomFontFile`(仓库相对路径),用 `VaultFontSuggestModal` 选库内字体,库外字体需用户先复制进仓库,读取失败只 Notice 回退、不中断导出。打印依赖 `beforeprint` 设置 viewBox、`afterprint` 恢复,不要用 `mm.fit()` 代替(按屏幕比例会裁剪)。
20. **导出后定位**:所有导出都先写入选定仓库文件夹,再在桌面端用 `adapter.getFullPath` + `shell.showItemInFolder` 定位文件(批量只定位第一个成功文件);失败时 `app.showInFolder` 兜底,移动端跳过。不要改回纯浏览器下载,否则拿不到保存路径。
21. **HTML 导出位置**:`htmlExportFolder` 默认为 `mindmap-html`,空值按默认处理,包含 `..` 的越界路径回退默认;统一经由 `src/utilities/vault-export.ts` 的 `getHtmlExportFolder`/`ensureVaultFolder`/`writeHtmlToVault` 写入,单文件覆盖同名、批量批内重名加 `-2`。文件夹选择器是 `src/views/vault-folder-suggest.ts`;单文件导出也必须走这里。

---

## 8. 重要文件 / 命令 / 链接

### 关键文件
| 文件 | 作用 |
|---|---|
| `src/rendering/screenshot.ts` | **核心**:HTML 导出(`downloadHtml`、`preprocessMarkdown`、`buildEmbed`、`extractBlock`、`extractCalloutCss`、`extractTextFont`、`extractThemeCss`、`renderHtml`、`convertAdmonitions`、`loadLocalizedAssets`、`inlineKatexCss`、CDN 常量) |
| `src/rendering/renderer-tab.ts` | 保存 markdown/file/设置;`downloadHtml`(动态 import 导出模块) |
| `src/export/export-commands.ts` | 新增:命令面板单人导出(复用笔记选择器)、批量导出多选 Modal(复选框/筛选/文件夹)、写入仓库文件夹与去重 |
| `src/rendering/custom-font-picker.ts` | 新增:库内字体 SuggestModal(仅列出仓库内字体) |
| `src/utilities/file-reveal.ts` | 新增:Electron `shell.showItemInFolder`、仓库文件定位(`app.showInFolder` 兜底) |
| `src/utilities/vault-export.ts` | 新增:HTML 导出位置读取/文件夹创建/写入仓库(单文件与批量共用) |
| `src/views/vault-folder-suggest.ts` | 新增:库内文件夹选择 SuggestModal |
| `src/views/mindmap-tag.ts` | 新增:`hasMindmapTag`/`getMindmapFiles` 标签匹配工具(供 Suggest 与批量导出复用) |
| `src/views/view.ts` | 导图 Tab 右键菜单(仅 Export as HTML + 其他原有项) |
| `src/views/mindmap-suggest.ts` | `Open mindmap` 弹窗 + 无标签确认框 + 标签匹配/模糊搜索 |
| `src/views/leaf-manager.ts` | `leafManager.new(subject, asTab)`(asTab=true → 普通标签页) |
| `src/core/events.ts` | 命令注册(`commandOpenByTag` 等) |
| `src/views/event-listeners.ts` | 命令订阅(打开 SuggestModal) |
| `src/settings/filesystem.ts` | 全局设置默认值/类型(`htmlImageWidth` 等) |
| `src/settings/components/pages.ts` | 设置面板("HTML 导出"小节:导出位置、图片宽度、主题、本地化开关、自定义正文字体;原"截图"小节已删除) |
| `src/translation/{en,zh-simplified,zh-traditional}.ts` | 三语言文案(`menu.export.html`、`commands.openMindmap`、`mindmapModal` 等) |
| `manifest.json` / `versions.json` | 插件标识与版本(当前 2.2.0) |
| `.github/workflows/release.yml` | 自动发布(tag 触发) |
| `webpack.config.js` / `pnpm-workspace.yaml` | 构建/pnpm 11 配置 |
| `test-embed-e2e.mjs` / `test-preprocess.mjs` | 回归测试(mock Obsidian) |
| `README.md` | 完整英文用户/开发者文档:命令、HTML 导出细节、设置、架构、测试与发布 |
| `README-zh.md` | `README.md` 的简体中文对应版本,保持结构与内容同步 |
| `test-export.mjs` | 旧 PNG/SVG 方案验证脚本,已过时(可删除,待确认) |
| `GITHUB-ACTIONS-NOTES.md` | CI/CD 教学笔记(已移出工作区,不在本仓库) |

### 常用命令
```bash
pnpm install                          # 需 pnpm-workspace.yaml(pnpm 11)
pnpm run build                        # webpack --mode production → main.js
node test-embed-e2e.mjs               # 预处理/块提取/markmap 转换全链回归
node test-preprocess.mjs              # 纯函数回归
git tag v2.3.0 && git push origin v2.3.0   # 触发 Actions 发布(示例)
# 本沙箱环境 SSH 需绕过: GIT_SSH_COMMAND="ssh -F /dev/null" git push ...
```

### 链接
- 仓库:https://github.com/WangYLon/obsidian-mindmap-nextgen-html
- Releases:https://github.com/WangYLon/obsidian-mindmap-nextgen-html/releases
- Actions:https://github.com/WangYLon/obsidian-mindmap-nextgen-html/actions
- 原项目:https://github.com/verocloud/obsidian-mindmap-nextgen
- Markmap:https://markmap.js.org/ ;KaTeX:https://katex.org/
- `softprops/action-gh-release`:https://github.com/softprops/action-gh-release
- Obsidian 社区插件库:https://github.com/obsidianmd/obsidian-releases

---

## 9. Git 记录(本次开发相关 commit;更早为原项目 400+ 历史)

> 起点:`724172b pause for export feature`;`4e85292`、`e71dc10`、`f302ae1`、`23a9be7`、`539de13`、`22de81e`、`862a8e7`、`8dc642f`、`68c4b49` 已全部 push;tag `v2.2.0` 指向 `68c4b49`。
> `87750f7` 被 tag `v2.0.0`。

| commit | 主要涉及 |
|---|---|
| `724172b` pause for export feature | 导出功能第一版(三格式骨架)、`webpack.config.js`、`pnpm-workspace.yaml`、`EXPORT-WORK-NOTES.md`、`test-export.mjs`、`.npmrc` |
| `39d2849` opt HTML export feature | HTML 预处理(图片/嵌入)、`htmlImageWidth` 设置、测试脚本更新 |
| `80cc49d` only embed block export bug | 块嵌入修复(块提取、并发/转义问题),设置与翻译补充 |
| `447e69e` can render embed block except css | 嵌入块可渲染(纯 SVG 降级阶段的样式未统一);新增 `test-embed-e2e.mjs` |
| `290e19b` embed block for callout can render but uncoordinated | callout 渲染但样式不协调(样式提取) |
| `82484fd` nested list can be renderd but over lisst | 嵌套列表可渲染但提取越界(向下扩展) |
| `0a39cb5` HTML export basic feature done | HTML 导出基础完成(同级排除等) |
| `5e3c6f0` Solve the problem of nested list upward out of bounds | 区分独立 id 行/行尾 id,修复向上越界 |
| `a866f90` Discard png/svg... | 移除 PNG/SVG,仅保留 HTML(删 414 行) |
| `87750f7` ready to fork and push (tag v2.0.0) | manifest 改名/version 2.0.0、README、versions.json、EXPORT-WORK-NOTES 整理 |
| `4e12d89` Add 'Open mindmap' command | 新命令:标签选择/模糊搜索/无标签确认/普通标签页/翻译/空态 |
| `e07b3d2` Release 2.1.0: modernize release workflow | manifest/versions 2.1.0;release.yml → softprops/action-gh-release@v2 |
| `a1023ef` ci: add contents:write permission (tag v2.1.0) | workflow 增加 `permissions: contents: write`,修复 403 |
| `f91229e` Add HTML export theme options and fix export rendering | 亮暗主题、设置项重组、禁用文字选中、图片 span 修复、ad-note 围栏解析、回归断言 |
| `0d8102a` Add offline localization for HTML export | `htmlExportLocalize` 设置、fetch 内联 d3/markmap/katex(含字体)/highlight.js、跳过 `getUsedAssets`、失败回退 CDN |
| `cce8d94` Sync handover notes for theme and offline localization | 交接文档同步 |
| `4e85292` Improve HTML export: toolbar, fonts, print, and export pickers | 清理截图设置、工具栏、字体 fallback/自定义字体、打印整页适配、导出命令选择器与批量勾选 Modal、本地化资源缓存 |
| `e71dc10` Sync handover notes for export improvements | 交接文档同步 |
| `f302ae1` Add export folder setting, reveal in file manager, and asset cache | `htmlExportFolder` 设置与文件夹选择器、仓库文件夹写入、导出后定位、本地化资源持久缓存、README 重写 |
| `23a9be7` Update handover notes for export location and documentation | 交接文档同步 |
| `539de13` Harden export error handling and add Chinese README | `downloadHtml` 渲染/写入统一捕获、导出命令动态 import 捕获、新增 `README-zh.md`、中英文 README 互链 |
| `22de81e` Sync handover notes after final review | 交接文档同步 |
| `862a8e7` Harden HTML export folder path | 导出位置根路径处理、含 `..` 的越界路径回退默认 |
| `8dc642f` Update handover notes after final review pass | 交接文档同步 |
| `68c4b49` Release 2.2.0: bump manifest and update version docs | manifest/versions 升 2.2.0;README/README-zh 版本状态更新;tag v2.2.0 |

---

## 10. 给下一轮模型的启动提示

主题/本地化/设置项重组、工具栏、字体 fallback + 自定义字体选择器、打印整页适配、导出命令(复用笔记选择器) + 批量导出(复选框多选)、本地化资源持久缓存、导出后自动定位、HTML 导出位置设置、README(英文+中文)均已完成并验证,并已发布 v2.2.0(commit 已在 tag 之前 push,Release Actions 成功)。下一步:License、准备社区插件提交。发布前遵守第 7 节约束并复核 CDN 常量与 `package.json`/markmap 内置版本(d3@7、markmap 0.18.12、katex 0.16.18、highlight.js 11.11.1)。
