export default {
  commands: {
    unpinned: '打开‘非固定模式’思维导图',
    pinned: '打开‘固定模式’思维导图',
    openMindmap: '打开思维导图',
    exportHtml: '导出思维导图为 HTML',
    exportAllHtml: '批量导出 #mindmap 笔记为 HTML',
  },

  mindmapModal: {
    placeholder: '打开思维导图 —— 输入以搜索笔记',
    emptyState: '暂无带 #mindmap 标签的笔记。输入可搜索全部笔记。',
    noMatches: '没有匹配的笔记',
    confirmTitle: '"{name}" 没有 #mindmap 标签',
    confirmBody: '该笔记不包含 #mindmap 标签，仍然打开为思维导图吗?',
    openAnyway: '仍然打开',
    cancel: '取消',
  },
  htmlExportPicker: {
    placeholder: '导出思维导图为 HTML —— 输入以搜索笔记',
    emptyState: '暂无带 #mindmap 标签的笔记。输入可搜索全部笔记。',
    noMatches: '没有匹配的笔记',
  },
  menu: {
    export: {
      html: '导出为 HTML',
    },
    collapseAll: '折叠所有',
    toolbar: {
      toolbar: '工具栏',
      show: '显示',
      hide: '隐藏',
    },
    pin: {
      pin: '固定',
      unpin: '取消固定',
    }
  },
  fileSettingsButton: '文件级别设置',
  blockSettingsButton: '代码框级别设置',
  htmlExportToolbar: {
    fit: '适应窗口',
    expandAll: '全部展开',
    collapseAll: '全部折叠',
    fullscreen: '全屏',
    exitFullscreen: '退出全屏',
    print: '打印',
  },
  batchExportModal: {
    title: '批量导出思维导图',
    description: '从 {count} 篇带 #mindmap 标签的笔记中选择要导出的笔记，保存到 {folder}：',
    search: '筛选',
    searchPlaceholder: '输入以筛选笔记',
    selected: '已选 {count} 项',
    selectAll: '全选',
    clearSelection: '清空',
    noMatches: '没有匹配的笔记',
    export: '导出',
    cancel: '取消',
  },
  notices: {
    htmlExportLocalizeFailed: '离线资源下载失败，导出的 HTML 将改用 CDN 链接。',
    noActiveFile: '没有可导出的 Markdown 文件。',
    exportAllEmpty: '没有找到带 #mindmap 标签的笔记。',
    exportAllDone: '已导出 {count} 个 HTML 文件到 {folder}。',
    exportAllPartial: '已导出 {count} 个 HTML 文件到 {folder}，{failed} 个失败。',
    exportAllFailed: '导出 HTML 失败：{error}',
    htmlExportCustomFontMissing: '已开启自定义字体，但未设置字体文件路径，将改用 Obsidian 正文字体。',
    htmlExportCustomFontUnsupported: '不支持的字体文件类型（支持 .woff2、.woff、.ttf、.otf），将改用 Obsidian 正文字体。',
    htmlExportCustomFontFailed: '读取自定义字体文件失败，将改用 Obsidian 正文字体。',
  },
  fontPicker: {
    placeholder: '选择库中的字体文件',
    emptyState: '库中没有找到支持的字体文件',
  },
  folderPicker: {
    placeholder: '选择文件夹',
    emptyState: '没有找到文件夹',
  },
  settings: {
    explanations: {
      file: [
        '要调整单个文件的设置，请点击',
        '按钮(位于Markdown或Mindmap标签右上角)',
      ],
      codeBlock: [
        '要修改每个代码块的设置，请将鼠标悬停在上面并点击',
        '右上角的按钮',
      ],
    },
    level: {
      global: '全局',
      file: '文件',
      codeBlock: '代码块',
    },
    sectionHeadings: {
      coloring: '配色',
      thickness: {
        heading: '字体粗细',
        subHeading: '单位（像素）'
      },
      htmlExport: {
        heading: 'HTML 导出',
        subHeading: '导出 HTML 文件的设置',
      },
      markmap: {
        heading: 'Markmap 设置',
        subHeading: '调整Markmap绘制思维导图的细节',
      },
    },
    settings: {
      splitDirection: {
        name: '分割方向',
        description: '打开思维导图时分割窗口的方向',
        horizontal: '水平',
        vertical: '垂直',
      },
      highlight: {
        name: '高亮内联思维导图',
        description: '使用高对比背景颜色用于内联思维导图',
      },
      titleAsRootNode: {
        name: '使用标题作为根节点',
        description: '启用后，思维导图的根节点将使用文档的标题',
      },
      coloring: {
        name: '配色方案',
        depth: '基于深度的配色',
        branch: '基于分支的配色',
        single: '单色配色',
        description: {
          branch: '在分支配色模式下，颜色是随机选择的',
          depth: '在基于深度的配色模式下，分支根据其在思维导图中的深度着色',
          single: '在单色配色模式下，所有分支都是相同的颜色'
        },
      },
      depth1Color: {
        name: '深度1颜色',
        description: '思维导图第一层级的颜色',
      },
      depth2Color: {
        name: '深度2颜色',
        description: '思维导图第二层级的颜色',
      },
      depth3Color: {
        name: '深度3颜色',
        description: '思维导图第三层级的颜色',
      },
      defaultColor: {
        singleName: '颜色',
        name: '默认颜色',
        description: '思维导图第四层级及以上的颜色',
      },
      colorFreezeLevel: {
        name: '颜色冻结层级',
        description: '超过冻结层级的子分支将使用其上级节点的颜色',
        placeholder: '示例: 3'
      },
      depth1Thickness: '深度1',
      depth2Thickness: '深度2',
      depth3Thickness: '深度3',
      defaultThickness: '默认',
      htmlImageWidth: {
        name: 'HTML 导出图片宽度',
        description: '导出 HTML 时, 未设置宽度的图片使用的默认宽度(像素)',
        placeholder: '示例: 300',
      },
      htmlExportTheme: {
        name: 'HTML 导出主题',
        description: '导出的 HTML 文件使用的主题, 颜色取自你的 Obsidian 主题',
        light: '亮色',
        dark: '暗色',
        auto: '自动（跟随 Obsidian 主题）',
      },
      htmlExportLocalize: {
        name: '本地化资源（离线可用）',
        description: '导出时下载 d3、markmap、KaTeX 与 highlight.js 并内嵌到 HTML 中，生成的页面断网也能打开；导出时需要联网。',
      },
      htmlExportFolder: {
        name: 'HTML 导出位置',
        description: '所有 HTML 导出（单个和批量）保存到的仓库文件夹；不存在时会自动创建。留空则使用 "mindmap-html"。',
        placeholder: '示例：mindmap-html',
        choose: '选择文件夹',
      },
      htmlExportCustomFont: {
        name: '自定义正文字体',
        description: '在仓库中选择一个字体文件用于导出的 HTML（会嵌入文件，换机器也能正常显示）。关闭则使用 Obsidian 正文字体。支持 .woff2/.woff/.ttf/.otf。',
        current: '当前字体：{path}',
        notSet: '未设置（使用 Obsidian 正文字体）',
        chooseVault: '从库中选择',
      },
      nodeMinHeight: {
        name: '节点最小高度',
        description: '思维导图节点的最小高度',
        placeholder: '示例: 16',
      },
      lineHeight: {
        name: '节点文本行高',
        description: '思维导图节点文本的行高',
        placeholder: '示例: 1em',
      },
      spacingVertical: {
        name: '垂直间距',
        description: '思维导图节点之间的垂直间距',
        placeholder: '示例: 5',
      },
      spacingHorizontal: {
        name: '水平间距',
        description: '思维导图节点之间的水平间距',
        placeholder: '示例: 80',
      },
      paddingX: {
        name: '水平内边距',
        description: '思维导图节点内容前的间距',
        placeholder: '示例: 8',
      },
      initialExpandLevel: {
        name: '初始展开层级',
        description: '设置思维导图的初始展开层级。0表示所有节点折叠, '
                   + '1表示只有根节点展开, 以此类推。要展开所有节点，设置为-1',
        placeholder: '示例: 2',
      },
      animationDuration: {
        name: '动画时长',
        description: '折叠/展开一个节点时的动画时长',
        placeholder: '示例: 500',
      },
      maxWidth: {
        name: '最大宽度',
        description: '每个节点的最大宽度。0表示无限制',
        placeholder: '示例: 130',
      },
    },
  },
}
