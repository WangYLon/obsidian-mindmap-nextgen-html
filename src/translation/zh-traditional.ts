export default {
  commands: {
    unpinned: '打開『非固定模式』思維導圖',
    pinned: '打開『固定模式』思維導圖',
    openMindmap: '打開思維導圖',
    exportHtml: '匯出思維導圖為 HTML',
    exportAllHtml: '批次匯出 #mindmap 筆記為 HTML',
  },

  mindmapModal: {
    placeholder: '打開思維導圖 —— 輸入以搜尋筆記',
    emptyState: '暫無帶 #mindmap 標籤的筆記。輸入可搜尋全部筆記。',
    noMatches: '沒有匹配的筆記',
    confirmTitle: '"{name}" 沒有 #mindmap 標籤',
    confirmBody: '該筆記不包含 #mindmap 標籤，仍然打開為思維導圖嗎?',
    openAnyway: '仍然打開',
    cancel: '取消',
  },
  htmlExportPicker: {
    placeholder: '匯出思維導圖為 HTML —— 輸入以搜尋筆記',
    emptyState: '暫無帶 #mindmap 標籤的筆記。輸入可搜尋全部筆記。',
    noMatches: '沒有匹配的筆記',
  },
  menu: {
    export: {
      html: '匯出為 HTML',
    },
    collapseAll: '摺疊所有',
    toolbar: {
      toolbar: '工具欄',
      show: '顯示',
      hide: '隱藏',
    },
    pin: {
      pin: '固定',
      unpin: '取消固定',
    }
  },
  fileSettingsButton: '文件級別設置',
  blockSettingsButton: '代碼框級別設置',
  htmlExportToolbar: {
    fit: '適應視窗',
    expandAll: '全部展開',
    collapseAll: '全部摺疊',
    fullscreen: '全螢幕',
    exitFullscreen: '退出全螢幕',
    print: '列印',
  },
  batchExportModal: {
    title: '批次匯出思維導圖',
    description: '從 {count} 篇帶 #mindmap 標籤的筆記中選擇要匯出的筆記，儲存到 {folder}：',
    search: '篩選',
    searchPlaceholder: '輸入以篩選筆記',
    selected: '已選 {count} 項',
    selectAll: '全選',
    clearSelection: '清空',
    noMatches: '沒有匹配的筆記',
    export: '匯出',
    cancel: '取消',
  },
  notices: {
    htmlExportLocalizeFailed: '離線資源下載失敗，匯出的 HTML 將改用 CDN 連結。',
    noActiveFile: '沒有可匯出的 Markdown 檔案。',
    exportAllEmpty: '沒有找到帶 #mindmap 標籤的筆記。',
    exportAllDone: '已匯出 {count} 個 HTML 檔案到 {folder}。',
    exportAllPartial: '已匯出 {count} 個 HTML 檔案到 {folder}，{failed} 個失敗。',
    exportAllFailed: '匯出 HTML 失敗：{error}',
    htmlExportCustomFontMissing: '已開啟自訂字體，但未設定字體檔案路徑，將改用 Obsidian 正文字體。',
    htmlExportCustomFontUnsupported: '不支援的字體檔案類型（支援 .woff2、.woff、.ttf、.otf），將改用 Obsidian 正文字體。',
    htmlExportCustomFontFailed: '讀取自訂字體檔案失敗，將改用 Obsidian 正文字體。',
  },
  fontPicker: {
    placeholder: '選擇庫中的字體檔案',
    emptyState: '庫中沒有找到支援的字體檔案',
  },
  folderPicker: {
    placeholder: '選擇資料夾',
    emptyState: '沒有找到資料夾',
  },
  settings: {
    explanations: {
      file: [
        '要調整單個文件的設置，請點擊',
        '按鈕(位於Markdown或Mindmap標籤右上角)',
      ],
      codeBlock: [
        '要修改每個代碼塊的設置，請將鼠標懸停在上面並點擊',
        '右上角的按鈕',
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
        heading: '字體粗細',
        subHeading: '單位（像素）'
      },
      htmlExport: {
        heading: 'HTML 匯出',
        subHeading: '匯出 HTML 檔案的設定',
      },
      markmap: {
        heading: 'Markmap 設置',
        subHeading: '調整Markmap繪製思維導圖的細節',
      },
    },
    settings: {
      splitDirection: {
        name: '分割方向',
        description: '打開思維導圖時分割窗口的方向',
        horizontal: '水平',
        vertical: '垂直',
      },
      highlight: {
        name: '高亮內聯思維導圖',
        description: '使用高對比背景顏色用於內聯思維導圖',
      },
      titleAsRootNode: {
        name: '使用標題作為根節點',
        description: '啟用後，思維導圖的根節點將使用文檔的標題',
      },
      coloring: {
        name: '配色方案',
        depth: '基於深度的配色',
        branch: '基於分支的配色',
        single: '單色配色',
        description: {
          branch: '在分支配色模式下，顏色是隨機選擇的',
          depth: '在基於深度的配色模式下，分支根據其在思維導圖中的深度著色',
          single: '在單色模式下，所有分支都是相同的顏色'
        },
      },
      depth1Color: {
        name: '深度1顏色',
        description: '思維導圖第一層級的顏色',
      },
      depth2Color: {
        name: '深度2顏色',
        description: '思維導圖第二層級的顏色',
      },
      depth3Color: {
        name: '深度3顏色',
        description: '思維導圖第三層級的顏色',
      },
      defaultColor: {
        singleName: '顏色',
        name: '默認顏色',
        description: '思維導圖第四層級及以上的顏色',
      },
      colorFreezeLevel: {
        name: '顏色凍結層級',
        description: '超過凍結層級的子分支將使用其上級節點的顏色',
        placeholder: '示例: 3'
      },
      depth1Thickness: '深度1',
      depth2Thickness: '深度2',
      depth3Thickness: '深度3',
      defaultThickness: '默認',
      htmlImageWidth: {
        name: 'HTML 匯出圖片寬度',
        description: '匯出 HTML 時, 未設定寬度的圖片使用的預設寬度(像素)',
        placeholder: '範例: 300',
      },
      htmlExportTheme: {
        name: 'HTML 匯出主題',
        description: '匯出的 HTML 檔案使用的主題, 顏色取自你的 Obsidian 主題',
        light: '亮色',
        dark: '暗色',
        auto: '自動（跟隨 Obsidian 主題）',
      },
      htmlExportLocalize: {
        name: '本地化資源（離線可用）',
        description: '匯出時下載 d3、markmap、KaTeX 與 highlight.js 並內嵌到 HTML 中，產生的頁面斷網也能開啟；匯出時需要連網。',
      },
      htmlExportFolder: {
        name: 'HTML 匯出位置',
        description: '所有 HTML 匯出（單個和批次）儲存到的倉庫資料夾；不存在時會自動建立。留空則使用 "mindmap-html"。',
        placeholder: '範例：mindmap-html',
        choose: '選擇資料夾',
      },
      htmlExportCustomFont: {
        name: '自訂正文字體',
        description: '在倉庫中選擇一個字體檔案用於匯出的 HTML（會嵌入檔案，換機器也能正常顯示）。關閉則使用 Obsidian 正文字體。支援 .woff2/.woff/.ttf/.otf。',
        current: '當前字體：{path}',
        notSet: '未設定（使用 Obsidian 正文字體）',
        chooseVault: '從庫中選擇',
      },
      nodeMinHeight: {
        name: '節點最小高度',
        description: '思維導圖節點的最小高度',
        placeholder: '示例: 16',
      },
      lineHeight: {
        name: '節點文本行高',
        description: '思維導圖節點文本的行高',
        placeholder: '示例: 1em',
      },
      spacingVertical: {
        name: '垂直間距',
        description: '思維導圖節點之間的垂直間距',
        placeholder: '示例: 5',
      },
      spacingHorizontal: {
        name: '水平間距',
        description: '思維導圖節點之間的水平間距',
        placeholder: '示例: 80',
      },
      paddingX: {
        name: '水平內邊距',
        description: '思維導圖節點內容前的間距',
        placeholder: '示例: 8',
      },
      initialExpandLevel: {
        name: '初始展開層級',
        description: '設置思維導圖的初始展開層級。0表示所有節點摺疊, '
                   + '1表示只有根節點展開, 以此類推。要展開所有節點，設置為-1',
        placeholder: '示例: 2',
      },
      animationDuration: {
        name: '動畫時長',
        description: '摺疊/展開一個節點時的動畫時長',
        placeholder: '示例: 500',
      },
      maxWidth: {
        name: '最大寬度',
        description: '每個節點的最大寬度。0表示無限制',
        placeholder: '示例: 130',
      },
    },
  },
}
