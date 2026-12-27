import { getLanguage } from 'obsidian'

const locale = getLanguage()
const isBritish = locale === 'en-GB'
const color = isBritish ? 'colour' : 'color'
const Color = isBritish ? 'Colour' : 'Color'

export default {
  commands: {
    unpinned: 'Open unpinned mindmap',
    pinned: 'Open pinned mindmap',
    openMindmap: 'Open mindmap',
    exportHtml: 'Export mindmap as HTML',
    exportAllHtml: 'Batch export #mindmap notes as HTML',
  },

  mindmapModal: {
    placeholder: 'Open mindmap — type to search notes',
    emptyState: 'No notes tagged #mindmap yet. Type to search all notes.',
    noMatches: 'No matching notes',
    confirmTitle: '"{name}" has no #mindmap tag',
    confirmBody: 'This note does not contain the #mindmap tag. Open it as a mindmap anyway?',
    openAnyway: 'Open anyway',
    cancel: 'Cancel',
  },
  htmlExportPicker: {
    placeholder: 'Export mindmap as HTML — type to search notes',
    emptyState: 'No notes tagged #mindmap yet. Type to search all notes.',
    noMatches: 'No matching notes',
  },
  menu: {
    export: {
      html: 'Export as HTML',
    },
    collapseAll: 'Collapse all',
    toolbar: {
      toolbar: 'toolbar',
      show: 'Show',
      hide: 'Hide',
    },
    pin: {
      pin: 'Pin',
      unpin: 'Unpin',
    }
  },
  fileSettingsButton: 'Edit mindmap settings',
  blockSettingsButton: 'Edit block settings',
  htmlExportToolbar: {
    fit: 'Fit',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit fullscreen',
    print: 'Print',
  },
  batchExportModal: {
    title: 'Batch export mindmaps',
    description: 'Choose any of the {count} notes tagged #mindmap to export as HTML into {folder}:',
    search: 'Filter',
    searchPlaceholder: 'Type to filter notes',
    selected: '{count} selected',
    selectAll: 'Select all',
    clearSelection: 'Clear',
    noMatches: 'No matching notes',
    export: 'Export',
    cancel: 'Cancel',
  },
  notices: {
    htmlExportLocalizeFailed: 'Failed to download offline assets; the exported HTML will use the CDN instead.',
    noActiveFile: 'No active Markdown file to export.',
    exportAllEmpty: 'No notes tagged #mindmap were found.',
    exportAllDone: 'Exported {count} HTML files to {folder}.',
    exportAllPartial: 'Exported {count} HTML files to {folder}; {failed} failed.',
    exportAllFailed: 'Failed to export HTML: {error}',
    htmlExportCustomFontMissing: 'Custom font is enabled, but no font file is set; using the Obsidian body font instead.',
    htmlExportCustomFontUnsupported: 'Unsupported font file type (use .woff2, .woff, .ttf or .otf); using the Obsidian body font instead.',
    htmlExportCustomFontFailed: 'Failed to read the custom font file; using the Obsidian body font instead.',
  },
  fontPicker: {
    placeholder: 'Select a font file from your vault',
    emptyState: 'No supported font files found in this vault',
  },
  folderPicker: {
    placeholder: 'Select a folder',
    emptyState: 'No folders found',
  },
  settings: {
    explanations: {
      file: [
        'To adjust settings for an individual file, click the',
        'button in the top-right corner of a Markdown or Mindmap tab.',
      ],
      codeBlock: [
        'To modify settings for each code block, hover over it and click the',
        'button that appears in the top-right corner.',
      ],
    },
    level: {
      global: 'global',
      file: 'file',
      codeBlock: 'codeBlock',
    },
    sectionHeadings: {
      coloring: `${Color}ing`,
      thickness: {
        heading: 'Thickness',
        subHeading: 'Measured in pixels'
      },
      htmlExport: {
        heading: 'HTML export',
        subHeading: 'Settings for the exported HTML file',
      },
      markmap: {
        heading: 'Markmap settings',
        subHeading: 'Settings for adjusting how Markmap draws the mindmaps',
      },
    },
    settings: {
      splitDirection: {
        name: 'Split direction',
        description: 'Direction to split the window when opening a mindmap',
        horizontal: 'Horizontal',
        vertical: 'Vertical',
      },
      highlight: {
        name: 'Highlight inline mindmap',
        description: `Use a contrasting background ${color} for inline mindmaps`,
      },
      titleAsRootNode: {
        name: 'Use title as root node',
        description: 'When on, the root node of the mindmap will be the title of the document',
      },
      coloring: {
        name: `${Color}ing approach`,
        depth: `Depth-based ${color}ing`,
        branch: `Branch-based ${color}ing`,
        single: `Single ${color}`,
        description: {
          branch: `In branch mode, ${color}s are chosen at random`,
          depth: `In depth mode, branches are ${color}ed based on their depth in the mindmap`,
          single: `In single ${color} mode, all branches are the same ${color}`
        },
      },
      depth1Color: {
        name: `Depth 1 ${color}`,
        description: `${Color} for the first level of the mindmap`,
      },
      depth2Color: {
        name: `Depth 2 ${color}`,
        description: `${Color} for the second level of the mindmap`,
      },
      depth3Color: {
        name: `Depth 3 ${color}`,
        description: `${Color} for the third level of the mindmap`,
      },
      defaultColor: {
        singleName: Color,
        name: `Default ${color}`,
        description: `${Color} for the fourth level and beyond`,
      },
      colorFreezeLevel: {
        name: `${Color} freeze level`,
        description: `All child branches will use the ${color} of their ancestor node beyond the freeze level`,
        placeholder: 'Example: 3'
      },
      depth1Thickness: 'Depth 1',
      depth2Thickness: 'Depth 2',
      depth3Thickness: 'Depth 3',
      defaultThickness: 'Default',
      htmlImageWidth: {
        name: 'HTML export image width',
        description: 'Default width in pixels for images in the exported HTML when no width is set on the image',
        placeholder: 'Example: 300',
      },
      htmlExportTheme: {
        name: 'HTML export theme',
        description: 'Theme used by the exported HTML file, using colors from your Obsidian theme',
        light: 'Light',
        dark: 'Dark',
        auto: 'Auto (follow Obsidian theme)',
      },
      htmlExportLocalize: {
        name: 'Localize resources (offline)',
        description: 'Download d3, markmap, KaTeX and highlight.js at export time and embed them into the HTML, so the exported file works without internet. Exporting requires a network connection.',
      },
      htmlExportFolder: {
        name: 'HTML export location',
        description: 'Vault folder where all HTML exports (single and batch) are saved. The folder is created if it does not exist. Leave empty to use "mindmap-html".',
        placeholder: 'Example: mindmap-html',
        choose: 'Choose folder',
      },
      htmlExportCustomFont: {
        name: 'Custom body font',
        description: 'Use a font file from your vault for the exported HTML; the file is embedded so it works on other machines. Leave off to use your Obsidian body font. Supported: .woff2, .woff, .ttf, .otf.',
        current: 'Current font: {path}',
        notSet: 'Not set (using Obsidian body font)',
        chooseVault: 'Choose from vault',
      },
      nodeMinHeight: {
        name: 'Node Min Height',
        description: 'Minimum height for the mindmap nodes',
        placeholder: 'Example: 16',
      },
      lineHeight: {
        name: 'Node Text Line Height',
        description: 'Line height for content in mindmap nodes',
        placeholder: 'Example: 1em',
      },
      spacingVertical: {
        name: 'Vertical Spacing',
        description: 'Vertical spacing of the mindmap nodes',
        placeholder: 'Example: 5',
      },
      spacingHorizontal: {
        name: 'Horizontal Spacing',
        description: 'Horizontal spacing of the mindmap nodes',
        placeholder: 'Example: 80',
      },
      paddingX: {
        name: 'Horizontal padding',
        description: 'Leading space before the content of mindmap nodes',
        placeholder: 'Example: 8',
      },
      initialExpandLevel: {
        name: 'Initial expand level',
        description: 'Sets the initial depth of the mindmap. 0 means all nodes are collapsed, '
                   + '1 means only the root node is expanded, etc. To expand all nodes, set this to -1',
        placeholder: 'Example: 2',
      },
      animationDuration: {
        name: 'Animation duration',
        description: 'The animation duration when folding/unfolding a node',
        placeholder: 'Example: 500',
      },
      maxWidth: {
        name: 'Max width',
        description: 'The max width of each node. 0 for no limit',
        placeholder: 'Example: 130',
      },
    },
  },
}
