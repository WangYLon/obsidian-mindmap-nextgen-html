# Mindmap NextGen (HTML Export)

English | [简体中文](README-zh.md)

Obsidian plugin to view your notes as mindmaps using [Markmap](https://markmap.js.org/).

This repository is a fork of [verocloud/obsidian-mindmap-nextgen](https://github.com/verocloud/obsidian-mindmap-nextgen).
It keeps the original mindmap features and adds a standalone interactive HTML export,
an `Open mindmap` command, export commands, offline/self-contained exports, custom
body fonts, an export toolbar, and a configurable export folder.

[![Release workflow](https://img.shields.io/github/actions/workflow/status/WangYLon/obsidian-mindmap-nextgen-html/release.yml?logo=github&style=for-the-badge)](https://github.com/WangYLon/obsidian-mindmap-nextgen-html/actions)
[![Latest release](https://img.shields.io/github/v/release/WangYLon/obsidian-mindmap-nextgen-html?style=for-the-badge&sort=semver)](https://github.com/WangYLon/obsidian-mindmap-nextgen-html/releases)

> **Version status:** the latest published release is `v2.1.0`. The current `main`
> branch also contains the next set of HTML export improvements (toolbar, offline
> asset cache, custom body font, export location, export pickers, batch export,
> print layout, and more), which are intended for the next release.

## Table of contents

- [Highlights](#highlights)
- [Installation](#installation)
- [Usage](#usage)
  - [Commands](#commands)
  - ["More options" menu](#more-options-menu)
  - [Inline mindmaps](#inline-mindmaps)
  - [Open mindmap](#open-mindmap)
  - [Export mindmap as HTML](#export-mindmap-as-html)
  - [Batch export #mindmap notes](#batch-export-mindmap-notes)
- [HTML export in detail](#html-export-in-detail)
  - [What is exported](#what-is-exported)
  - [Export location and reveal in file manager](#export-location-and-reveal-in-file-manager)
  - [Export toolbar](#export-toolbar)
  - [Themes](#themes)
  - [Body font and custom fonts](#body-font-and-custom-fonts)
  - [Offline localization and cache](#offline-localization-and-cache)
  - [Embedded blocks and admonitions](#embedded-blocks-and-admonitions)
  - [Printing](#printing)
  - [Limitations](#limitations)
- [Other features](#other-features)
  - [Checkboxes](#checkboxes)
  - [LaTeX](#latex)
  - [Syntax highlighting](#syntax-highlighting)
  - [Per-node styling and folding](#per-node-styling-and-folding)
- [Frontmatter](#frontmatter)
- [Settings](#settings)
  - [HTML export settings](#html-export-settings)
  - [Coloring approaches](#coloring-approaches)
  - [Line thickness](#line-thickness)
  - [Highlight inline markmaps](#highlight-inline-markmaps)
  - [Use title as root node](#use-title-as-root-node)
  - [Markmap settings](#markmap-settings)
- [Development](#development)
  - [Requirements](#requirements)
  - [Project layout](#project-layout)
  - [HTML export pipeline](#html-export-pipeline)
  - [Important implementation constraints](#important-implementation-constraints)
  - [Testing](#testing)
  - [Building and releasing](#building-and-releasing)
- [Credits](#credits)

## Highlights

- **Interactive mindmap view** for Markdown notes, with pinned and unpinned tabs.
- **Standalone HTML export** that works in any browser, with fold/unfold, pan, and zoom.
- **HTML export toolbar**: fit, expand all, collapse all, fullscreen, and print.
- **Export picker and batch export**: choose one note, or check multiple `#mindmap`
  notes and export them together.
- **Offline localization**: optionally inline Markmap, d3, KaTeX (including fonts),
  and highlight.js into the exported HTML. Localized assets are cached per version.
- **Theme support**: `light`, `dark`, or `auto` (follow the current Obsidian theme),
  using colors read from Obsidian's theme variables.
- **Custom body font**: use the Obsidian body font with a cross-platform fallback
  stack, or embed a font file from the vault.
- **Configurable export location**: one vault folder for single, batch, and context
  menu exports.
- **Open mindmap** command: pick a `#mindmap` note from the command palette and open it
  directly as a mindmap.

## Installation

### From a release

1. Download `main.js`, `manifest.json`, and `styles.css` from the
   [latest release](https://github.com/WangYLon/obsidian-mindmap-nextgen-html/releases)
   (or the provided zip).
2. Put those files in:
   `<vault>/.obsidian/plugins/obsidian-mindmap-nextgen-html/`
3. Reload Obsidian and enable **Mindmap NextGen (HTML Export)** in
   Settings → Community plugins.

The plugin id is `obsidian-mindmap-nextgen-html`, so it can be installed alongside
the original Mindmap NextGen plugin without a conflict.

### From source (development)

Clone the repository into the plugin folder:

```bash
cd <vault>/.obsidian/plugins
git clone https://github.com/WangYLon/obsidian-mindmap-nextgen-html obsidian-mindmap-nextgen-html
cd obsidian-mindmap-nextgen-html
pnpm install
pnpm run dev
```

`pnpm run dev` runs webpack in watch mode and writes `main.js`. The current build
uses pnpm 11 with the repository's `pnpm-workspace.yaml`. Node.js 23 is used by the
release workflow.

## Usage

### Commands

Open the command palette (Ctrl/Cmd+P) and search for:

- **Open unpinned mindmap** — view the currently active note as a mindmap, following
  file changes.
- **Open pinned mindmap** — pin a mindmap to the current note.
- **Open mindmap** — open a picker showing `#mindmap` notes. Typing searches all
  Markdown notes. Selecting an untagged note asks for confirmation.
- **Export mindmap as HTML** — open the same style of picker, select a note, and
  export it to HTML.
- **Batch export #mindmap notes as HTML** — open a multi-select modal with checkboxes
  and real-time filtering, then export the selected notes.

### "More options" menu

The menu in the top-right corner of a mindmap tab contains:

- **Pin/Unpin** — link the tab to one note, or follow the active note.
- **Export as HTML** — export the current mindmap.
- **Collapse all** — collapse all nodes, leaving only the root visible.
- **Show/Hide toolbar** — toggle the in-Obsidian Markmap toolbar.

### Inline mindmaps

Insert a code block tagged `markmap`:

````markdown
```markmap
# Mindmap
## Mindmap
```
````

### Open mindmap

The `Open mindmap` command lists notes tagged `#mindmap` (both inline tags and
frontmatter tags). Start typing to search all Markdown notes. The picker uses fuzzy
subsequence matching on both the file name and the vault-relative path.

Notes without the tag trigger a confirmation dialog before opening. The mindmap is
opened as a normal tab, not as a split.

### Export mindmap as HTML

Open the picker from the command palette, or use **Export as HTML** from a mindmap
tab's menu. The note is rendered into a standalone HTML file in the configured export
folder. For each export:

- The file is written to the **HTML export location** setting.
- The system file manager opens and selects the exported file (desktop only).
- If a file with the same name already exists, it is overwritten. Re-exporting the
  same note therefore updates the same HTML file.
- After the export, the current zoom/pan state is not stored in the file; the viewer
  gets its own interactive view.

### Batch export #mindmap notes

The batch command opens a modal with:

- one row per note tagged `#mindmap`;
- a checkbox per row;
- a live filter (file name or path);
- **Select all** for the currently visible rows and **Clear** for all selections;
- a selected count;
- the destination folder read from the HTML export location setting.

The Export button is disabled until at least one note is selected. Exports run one
file at a time. Same-basename notes within one batch get `-2`, `-3`, … suffixes. When
the batch finishes, the first successfully written file is revealed in the system
file manager. A notice reports the number of exported files, the folder, and any
failures.

## HTML export in detail

### What is exported

The generated HTML is a self-contained page that recreates the mindmap with Markmap's
browser build. It includes:

- **Interactive mindmap** — fold/unfold, pan, zoom.
- **Math formulas** — KaTeX rendering.
- **Embedded blocks** — `![[note#^block]]`, `![[note#heading]]`, `![[note]]`, and
  `[[note#heading]]` references are rendered inline.
- **Admonition blocks** — `ad-note` / `ad-<type>` fences inside embedded content are
  converted to callout-style HTML (title and content), including tables and formulas.
- **Images** — `![[image.png|width]]` and `[[image.png|width]]` become base64-embedded
  `<img>` elements. The width follows the `|width` parameter, otherwise the
  **HTML export image width** setting.
- **Callout styling** — at export time the plugin probes the real Obsidian
  `.callout` element under the target theme and copies its computed styles.
- **Body font** — Obsidian's current body font is used, followed by a fixed
  cross-platform fallback stack. A custom font from the vault can be embedded instead.
- **Theme colors** — background, text, links, code, borders, and markers are derived
  from Obsidian's theme CSS variables.
- **Toolbar and print support** — see below.

### Export location and reveal in file manager

The **HTML export location** setting is a vault-relative folder. The default is
`mindmap-html`. It can be typed directly or chosen with the folder picker; the folder
is created automatically if it does not exist. An empty value falls back to the
default.

All export paths use that folder:

| Entry point | Output |
|---|---|
| Tab menu → Export as HTML | `<folder>/<note basename>.html` |
| Command palette → Export mindmap as HTML | `<folder>/<note basename>.html` |
| Batch export | `<folder>/<note basename>.html`, with `-2`, `-3` within a batch |
| Plugin-internal export helpers | same central writer |

On desktop, after a single export the plugin calls Electron's
`shell.showItemInFolder` for the written file. After a batch export it reveals the
first successfully written file. On mobile, or if the shell API is unavailable, the
reveal is skipped. The file itself is never opened.

### Export toolbar

The exported page places a small toolbar in the top-right corner with:

- **Fit** — fit the whole mindmap into the viewport.
- **Expand all** — clear the `fold` state on every node and re-render.
- **Collapse all** — fold every node.
- **Fullscreen / Exit fullscreen** — toggle browser fullscreen.
- **Print** — print the whole mindmap (see [Printing](#printing)).

Labels follow the Obsidian language setting.

### Themes

The **HTML export theme** setting has three values:

- `light` — use Obsidian's light theme palette.
- `dark` — use Obsidian's dark theme palette.
- `auto` — follow the theme that is active in Obsidian at export time.

The plugin temporarily applies the target `theme-light` / `theme-dark` class to the
document body while reading CSS variables and probing callout styles, then restores
the current class immediately.

The exported CSS sets `--mmng-*` color variables and overrides Markmap variables such
as `--markmap-text-color`, `--markmap-code-bg`, and `--markmap-table-border` on
`#mindmap`. That is why the default light/dark palette follows the Obsidian theme
instead of Markmap's hard-coded colors.

### Body font and custom fonts

By default the exported page uses the font read from Obsidian's
`--font-text-override` / `--font-text` / computed body font, followed by a fallback
stack:

```css
-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial,
"Noto Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei",
"Noto Sans CJK SC", sans-serif
```

If the original font is missing on another machine, the browser falls back through
that stack. Appearance can still differ because the fallback font has different
metrics, but the page remains readable.

The **Custom body font** setting is off by default. When enabled, choose a font file
already in the vault with the **Choose from vault** button. Supported extensions are
`.woff2`, `.woff`, `.ttf`, and `.otf`. The chosen file is read from the vault, converted
to base64, and emitted as an `@font-face` rule. The final stack is:

```
[custom font], <Obsidian body font>, <fallback stack>
```

Fonts outside the vault must be copied into the vault first. If the file is missing,
unsupported, or unreadable, the plugin shows a notice and falls back to the Obsidian
body font. The page waits for `document.fonts.load()` before creating the Markmap so
node sizes are measured with the embedded font.

### Offline localization and cache

By default the exported page loads Markmap, d3, KaTeX, and highlight.js from
jsDelivr. Enable **Localize resources (offline)** to make the exported file
independent of the network.

When enabled, the export downloads and inlines:

- `d3@7` (`dist/d3.min.js`)
- `markmap-view@0.18.12` (`dist/browser/index.js`)
- `markmap-lib@0.18.12` (`dist/browser/index.iife.js`)
- `katex@0.16.18` (`dist/katex.min.js` and `dist/katex.min.css`; the CSS references
  woff2 fonts that are also fetched and embedded as data URLs)
- `highlight.js@11.11.1` (`highlight.min.js` and `styles/default.min.css`)

Those downloads happen at export time, so the first localized export needs a network
connection. Downloaded bundles are kept in memory for the session and also written to
a cache file in the plugin folder:

```
<plugin folder>/html-export-assets.cache.json
```

The cache is keyed by a signature that includes the cache format version and the
above asset versions. If any version changes, the old cache is ignored and the assets
are downloaded again. A later export in the same or a future Obsidian session can use
the cache without network access. Cache read/write failures only log a warning; they
do not break the export.

In the exported page, `mmngLocalize = true` skips Markmap's
`getUsedAssets()` runtime CDN loading. The page already has everything it needs inline.

### Embedded blocks and admonitions

Inside a mindmap, links such as:

```markdown
![[Some Note#^block-id]]
![[Some Note#heading]]
![[Some Note]]
[[Some Note#heading]]
```

are resolved at export time. The referenced Markdown is transferred in an `embeds`
array encoded as base64 so newlines and quotes cannot break the page.

Block extraction rules:

- A standalone `^id` line at the end of a block expands upward to include the block
  above it (for example a fenced code block).
- A trailing id line (`content ^id`) starts at that line and does not expand upward.
- Expansion downward only includes more deeply indented lines; sibling list items are
  excluded.

Fenced `ad-<type>` admonition blocks inside embedded content are parsed line by line
and converted into `.mmng-callout` elements. The parser accepts fence lines with
leading/trailing whitespace, indentation, three or more backticks, and metadata such
as `title:`, `collapse:`, `icon:`, and `color:`. Tables inside an ad-note are rendered
through the page's Markdown renderer.

### Printing

The print button (and Ctrl/Cmd+P) uses `beforeprint` to temporarily replace the SVG
transform with a viewBox covering all visible content, then removes the zoom
transform. The print page therefore contains the whole current mindmap regardless of
the user's zoom/pan state. `afterprint` restores the interactive view. The toolbar is
hidden in print CSS.

### Limitations

- Default (non-localized) exports still need network access when opened.
- Localized exports embed images and fonts; HTML files can become large.
- System body fonts cannot be embedded automatically; use the custom font setting for
  exact cross-machine typography, or print to PDF.
- The custom font picker only lists fonts in the vault.
- Reveal in the system file manager is desktop-only.
- Direct `ad-*` fences in the main note body are not converted by the export pipeline;
  the admonition conversion is applied to content inside embedded blocks.
- The exported toolbar and print view do not include the original Obsidian Markmap
  toolbar (search/color/etc.).

## Other features

### Checkboxes

Checkboxes are displayed in the mindmap:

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

Surround inline math with single dollar signs:

```markdown
$\frac{\partial f}{\partial t}$
```

Or use two dollar signs for a multi-line expression:

```markdown
$$
\frac{\partial f}{\partial t}
$$
```

### Syntax highlighting

Markmap uses highlight.js styles. A highlight.js-compatible CSS theme can be placed
in Obsidian's CSS snippets folder and enabled in Settings → Appearance. For example,
the default style can be downloaded from:
https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.11.1/styles/

The exported HTML includes highlight.js automatically when code blocks are present.

### Per-node styling and folding

You can style individual nodes and control their folding using inline HTML comments
with CSS-style declarations:

```markdown
# Project <!-- nodeColor: #663366 -->
## Risks <!-- bgColor: red; color: white; fold: this -->
- Item one
- Item two
## Goals <!-- nodeColor: #2e86de; fold: tree -->
### Short term
### Long term
```

Supported parameters:

| Parameter | Effect | Propagates to children |
|-----------|--------|------------------------|
| `nodeColor` | Branch line/circle color | Yes |
| `bgColor` | Node label background | No |
| `color` | Node label text color | No |
| `fold: this` | Collapse this node by default | No |
| `fold: tree` | Collapse this node and all descendants | No |

## Frontmatter

Some settings can be set in each document's frontmatter. Frontmatter settings take
precedence over global settings when set.

The plugin uses Markmap settings except for `extraJs` and `extraCss`. Example:

```markdown
---
markmap:
  highlight: true
  titleAsRootNode: true
---
```

## Settings

### HTML export settings

These settings live under **HTML export** in the plugin settings and apply to all
HTML exports. They are global settings, not per-note frontmatter settings.

| Setting | Field | Default | Description |
|---|---|---|---|
| HTML export location | `htmlExportFolder` | `mindmap-html` | Vault folder for all HTML exports. A folder picker is available; a missing folder is created. Empty values use the default. |
| HTML export image width | `htmlImageWidth` | `300` | Default image width when an image embed has no `\|width` parameter. |
| HTML export theme | `htmlExportTheme` | `light` | `light`, `dark`, or `auto` (follow the current Obsidian theme at export time). |
| Localize resources (offline) | `htmlExportLocalize` | `false` | Inline d3, Markmap, KaTeX, and highlight.js. The first export needs network; later exports can use the plugin cache. |
| Custom body font | `htmlExportCustomFontEnabled` / `htmlExportCustomFontFile` | `false` / empty | Embed a font file from the vault. Selecting a file requires it to already be in the vault. |

### Coloring approaches

There are three coloring modes, configurable globally or per document:

- **Branch coloring**: random colors per branch. Color freeze level controls the depth
  beyond which branches keep their ancestor color.
- **Depth coloring**: colors are assigned by depth; the first three levels have
  individual color settings.
- **Single color**: all branches use one color.

### Line thickness

Configure line thickness for the first three levels and a default for deeper levels.

### Highlight inline markmaps

Frontmatter setting: `highlight`. Adds a contrasting background to inline markmaps.

### Use title as root node

Frontmatter setting: `titleAsRootNode`. Adds the note title as the root node, avoiding
repeating the title at the top of the document.

### Markmap settings

The plugin settings contain node height, line height, spacing, horizontal padding,
initial expand level, animation duration, and max width options. These combine with
Markmap's own option handling.

## Development

### Requirements

- Obsidian desktop (the file manager reveal uses Electron on desktop; the plugin itself
  remains installable on mobile).
- Node.js (the CI workflow uses Node 23).
- pnpm 11 with the repository's `pnpm-workspace.yaml`.
- A vault with the plugin installed in development mode.

### Project layout

| Path | Responsibility |
|---|---|
| `src/core/entry.ts`, `src/core/main.ts`, `src/core/events.ts` | Plugin lifecycle, initialization, command registration, and shared events. |
| `src/rendering/renderer-common.ts` | Markmap `Transformer`, transform pipeline, asset loading, options. |
| `src/rendering/renderer-tab.ts` | Mindmap tab state and rendering; the context menu export entry point. |
| `src/rendering/screenshot.ts` | Core HTML export: Markdown preprocessing, block extraction, theme/callout probing, font handling, localized asset loading/cache, HTML template, export toolbar/print, and writing the output. |
| `src/rendering/custom-font-picker.ts` | Vault font `SuggestModal`. |
| `src/export/export-commands.ts` | Command palette export flow, batch export modal, and batch file writing. |
| `src/utilities/vault-export.ts` | Resolve `htmlExportFolder`, create folders, write HTML files into the vault. |
| `src/utilities/file-reveal.ts` | Electron `shell.showItemInFolder` and vault path resolution; `app.showInFolder` fallback. |
| `src/views/mindmap-suggest.ts` | Note picker shared by `Open mindmap` and single-note export. |
| `src/views/mindmap-tag.ts` | `#mindmap` tag detection and fuzzy match utility. |
| `src/views/vault-folder-suggest.ts` | Vault folder picker for the export location setting. |
| `src/settings/filesystem.ts` | Defaults, global/file/code-block setting types, settings persistence. |
| `src/settings/components/pages.ts` | Settings UI; the HTML export section lives here. |
| `src/settings/components/SettingComponent.ts` | Reusable setting control wrapper. |
| `src/translation/{en,zh-simplified,zh-traditional}.ts` | UI strings. Translation objects must keep the same shape as `en`. |
| `test-preprocess.mjs`, `test-embed-e2e.mjs` | Regression scripts; they currently copy functions from `screenshot.ts` to run without Obsidian. |
| `styles.css` | Plugin UI styles, including the batch export list. |

### HTML export pipeline

At a high level, `downloadHtml` in `src/rendering/screenshot.ts` does:

1. `preprocessMarkdown`:
   - convert `![[images]]` / `[[images]]` to base64 `<img>` wrapped in an inline
     `<span>` (the wrapper prevents the image from being parsed as an HTML block, which
     would swallow following nested list items);
   - replace embedded notes/blocks with `<mmng-embed data-index="N">` placeholders and
     collect their Markdown in the `embeds` array;
   - convert `bulletifyBareEmbeds` and plain wikilinks.
2. For embeds, `buildEmbed` calls `extractBlock` to pull the requested block or heading
   content from the referenced note.
3. Read the target Obsidian theme (`htmlExportTheme`) and temporarily switch the body
   class to read its CSS variables and callout styles.
4. Build the body font stack (custom font, Obsidian body font, fallback stack), read
   and inline the custom font if enabled.
5. If `htmlExportLocalize` is enabled, load localized bundles from memory/disk cache or
   fetch them and cache the result.
6. Render the HTML template:
   - inline or CDN-load d3, Markmap, KaTeX, and highlight.js;
   - embed images, embeds, theme CSS, callout CSS, and fonts;
   - include the toolbar and print CSS.
7. `writeHtmlToVault` writes the file into `htmlExportFolder`; desktop builds then call
   `revealVaultPath`.

In the generated page, the main script:

1. Creates a `markmap.Transformer` and transforms the Markdown.
2. If not localized, loads used Markmap assets (`getUsedAssets`).
3. Renders `<mmng-embed>` placeholders via Markdown-It; `convertAdmonitions` parses
   `ad-*` fences inside embedded content.
4. Initializes the Markmap, waits for a custom font if needed, re-measures embeds, and
   fits the view.
5. Wires up the toolbar, fullscreen state, and print viewBox logic.

The batch exporter runs the same `renderHtmlForExport` per selected note, then writes
all results through the same vault export helper.

### Important implementation constraints

These are easy to break and have caused bugs before:

1. **Template escaping**: inside the `renderHtml` TypeScript template string, do not
   put bare backticks (including in comments), and avoid backslash escape sequences in
   the template JavaScript. Use `String.fromCharCode` for backtick/newline/tab. Keep
   the existing literal `<script>`/`</script>` style; changing it can produce an
   unterminated script.
2. **Images**: wrap exported `<img>` in `<span>`; an image at the start of a line is
   treated as an HTML block and swallows nested list content.
3. **Embeds**: transfer Markdown through the base64 `embeds` array and a `data-index`
   attribute. Do not put newlines in HTML attributes.
4. **`replaceAsync`**: run serially from the end to avoid corrupting indices and to
   avoid false circular-reference detection.
5. **KaTeX timing**: load KaTeX synchronously before Markmap transforms Markdown.
6. **Localization**: skip `getUsedAssets` when assets are inlined; otherwise the page
   tries the CDN again. Cache format/version changes require a new cache signature.
7. **Themes**: `auto` follows Obsidian's active theme at export time. Colors and
   callout styles are probed under the target theme, not hard-coded.
8. **Export location**: all export paths must go through `vault-export.ts`; folder
   paths are vault-relative and missing folders are created.
9. **Reveal**: only desktop builds can reveal files. Do not reintroduce browser-only
   downloads if the file needs to be revealed.
10. **Printing**: do not replace the print flow with `mm.fit()`. The export uses a
    viewBox covering all content so printing works regardless of zoom.

### Testing

Run these from the repository root:

```bash
npx tsc --noEmit -p tsconfig.json   # TypeScript check
pnpm run build                     # production bundle
node test-embed-e2e.mjs            # preprocessing/extraction/transform chain
node test-preprocess.mjs           # pure preprocessing helpers
pnpm test                          # vitest (existing unit tests)
```

The JavaScript regression scripts currently duplicate selected helpers from
`screenshot.ts`. If you change image wrapping, block extraction, or admonition
handling, update both the source and the corresponding checks.

Known test status: at the time of writing, one existing vitest case in
`src/internal-links/parse-internal-links.test.ts` (a Markdown link whose URL contains
a space) fails; it is unrelated to HTML export.

### Building and releasing

Development build:

```bash
pnpm install
pnpm run dev
```

Release build:

```bash
pnpm install
pnpm run build
```

The release workflow in `.github/workflows/release.yml` is triggered by pushing a
tag. Before tagging:

1. Update the version in `manifest.json` and add the same version/minimum app version
   to `versions.json`. Keep the tag, `manifest.json`, and `versions.json` consistent.
2. Run the build and tests above.
3. Commit the changes.
4. Create and push a tag, for example:

```bash
git tag v2.2.0
git push origin v2.2.0
```

The workflow builds the plugin, creates a zip, and attaches `main.js`,
`manifest.json`, and `styles.css` to the GitHub release. The plugin id is
`obsidian-mindmap-nextgen-html`; tag versions should follow the `vX.Y.Z` convention.

## Credits

- Original plugin: [verocloud/obsidian-mindmap-nextgen](https://github.com/verocloud/obsidian-mindmap-nextgen)
- Markmap: [markmap.js.org](https://markmap.js.org/)
- KaTeX: [katex.org](https://katex.org/)
- highlight.js: [highlightjs.org](https://highlightjs.org/)
- Obsidian: [obsidian.md](https://obsidian.md/)
