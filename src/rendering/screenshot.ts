import { Notice, TFile, normalizePath } from 'obsidian'

import { globalSettings } from 'src/settings/filesystem'
import type { HtmlExportTheme } from 'src/settings/filesystem'
import { plugin } from 'src/core/main'
import { strings } from 'src/translation'
import { revealVaultPath } from 'src/utilities/file-reveal'
import { getHtmlExportFolder, writeHtmlToVault } from 'src/utilities/vault-export'


export interface ExportHtmlData {
  markdown: string;
  sourcePath: string;
  filename: string;
  title: string;
  titleAsRootNode: boolean;
}


// Keep in sync with the markmap-* versions in package.json.
// The browser builds of markmap-* are IIFE/UMD bundles that attach to
// window.markmap; markmap-view additionally requires a global d3.
const D3_CDN = 'https://cdn.jsdelivr.net/npm/d3@7'
const MARKMAP_VIEW_CDN = 'https://cdn.jsdelivr.net/npm/markmap-view@0.18.12/dist/browser/index.js'
const MARKMAP_LIB_CDN = 'https://cdn.jsdelivr.net/npm/markmap-lib@0.18.12/dist/browser/index.iife.js'
// katex must be loaded synchronously before transform() so that inline math
// is rendered (markmap-lib's katex plugin calls katex.renderToString during
// transform, which happens before its async assets are loaded).
const KATEX_VERSION = '0.16.18'
const KATEX_CDN = `https://cdn.jsdelivr.net/npm/katex@${KATEX_VERSION}`
// Loaded dynamically by markmap-lib when code blocks are present; needed for
// a fully offline export.
const HIGHLIGHT_VERSION = '11.11.1'
const HIGHLIGHT_CDN = `https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@${HIGHLIGHT_VERSION}`

// Appended after the Obsidian / custom font so the exported page still has a
// predictable cross-platform fallback when the original font is missing.
const FALLBACK_FONT_STACK = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'

const CUSTOM_FONT_FORMATS: Record<string, { mime: string; format: string }> = {
  woff2: { mime: 'font/woff2', format: 'woff2' },
  woff: { mime: 'font/woff', format: 'woff' },
  ttf: { mime: 'font/ttf', format: 'truetype' },
  otf: { mime: 'font/otf', format: 'opentype' },
}


interface LocalizedAssets {
  katexCss: string
  katexJs: string
  hljsCss: string
  hljsJs: string
  d3Js: string
  markmapViewJs: string
  markmapLibJs: string
}

async function fetchAssetText(url: string): Promise<string> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`[mmng-export] failed to fetch ${url}: ${response.status}`)
  return response.text()
}

async function fetchAssetBytes(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`[mmng-export] failed to fetch ${url}: ${response.status}`)
  return response.arrayBuffer()
}

// Inline KaTeX's woff2 fonts as data URLs and drop the woff/ttf fallbacks so
// the exported file stays as small as possible while still rendering math
// offline.
async function inlineKatexCss(css: string): Promise<string> {
  const fontPaths = Array.from(new Set(
    Array.from(css.matchAll(/url\((fonts\/[^)]+\.woff2)\)/g)).map(match => match[1])
  ))
  const dataUrls = new Map<string, string>()
  await Promise.all(fontPaths.map(async path => {
    const bytes = await fetchAssetBytes(`${KATEX_CDN}/dist/${path}`)
    dataUrls.set(path, `data:font/woff2;base64,${arrayBufferToBase64(bytes)}`)
  }))
  return css
    .replace(/src:([^;}]+)/g, (match, src: string) => {
      const woff2 = src.split(',').find(part => part.includes('.woff2'))
      return woff2 ? `src:${woff2}` : match
    })
    .replace(/url\((fonts\/[^)]+)\)/g, (match, path: string) => {
      const data = dataUrls.get(path)
      return data ? `url(${data})` : match
    })
}

async function loadLocalizedAssets(): Promise<LocalizedAssets> {
  const [d3Js, markmapViewJs, markmapLibJs, katexJs, katexCssRaw, hljsJs, hljsCss] = await Promise.all([
    fetchAssetText(`${D3_CDN}/dist/d3.min.js`),
    fetchAssetText(MARKMAP_VIEW_CDN),
    fetchAssetText(MARKMAP_LIB_CDN),
    fetchAssetText(`${KATEX_CDN}/dist/katex.min.js`),
    fetchAssetText(`${KATEX_CDN}/dist/katex.min.css`),
    fetchAssetText(`${HIGHLIGHT_CDN}/highlight.min.js`),
    fetchAssetText(`${HIGHLIGHT_CDN}/styles/default.min.css`),
  ])
  return {
    d3Js,
    markmapViewJs,
    markmapLibJs,
    katexJs,
    hljsJs,
    hljsCss,
    katexCss: await inlineKatexCss(katexCssRaw),
  }
}

const LOCALIZED_ASSETS_CACHE_FORMAT = 1
const LOCALIZED_ASSETS_CACHE_SIGNATURE = [
  LOCALIZED_ASSETS_CACHE_FORMAT,
  D3_CDN,
  MARKMAP_VIEW_CDN,
  MARKMAP_LIB_CDN,
  KATEX_VERSION,
  HIGHLIGHT_VERSION,
].join('|')

interface LocalizedAssetsCache {
  signature: string
  assets: LocalizedAssets
}

function localizedAssetsCachePath() {
  const pluginDir = plugin.manifest.dir ?? `${app.vault.configDir}/plugins/${plugin.manifest.id}`
  return normalizePath(`${pluginDir}/html-export-assets.cache.json`)
}

async function readLocalizedAssetsCache(): Promise<LocalizedAssets | null> {
  try {
    const path = localizedAssetsCachePath()
    if (!(await app.vault.adapter.exists(path))) return null
    const parsed = JSON.parse(await app.vault.adapter.read(path)) as Partial<LocalizedAssetsCache>
    if (!parsed || parsed.signature !== LOCALIZED_ASSETS_CACHE_SIGNATURE || !parsed.assets) return null
    const keys: (keyof LocalizedAssets)[] = [
      'katexCss', 'katexJs', 'hljsCss', 'hljsJs', 'd3Js', 'markmapViewJs', 'markmapLibJs',
    ]
    for (const key of keys) {
      if (typeof parsed.assets[key] !== 'string' || !parsed.assets[key]) return null
    }
    return parsed.assets
  } catch (error) {
    console.warn('[mmng-export] failed to read localized asset cache:', error)
    return null
  }
}

async function writeLocalizedAssetsCache(assets: LocalizedAssets): Promise<void> {
  try {
    const payload: LocalizedAssetsCache = { signature: LOCALIZED_ASSETS_CACHE_SIGNATURE, assets }
    await app.vault.adapter.write(localizedAssetsCachePath(), JSON.stringify(payload))
  } catch (error) {
    console.warn('[mmng-export] failed to write localized asset cache:', error)
  }
}

// Download once, then keep the bundles both in memory and in the plugin
// folder (keyed by asset versions) so later exports work offline.
let localizedAssetsPromise: Promise<LocalizedAssets> | null = null
function getLocalizedAssets(): Promise<LocalizedAssets> {
  if (!localizedAssetsPromise) {
    localizedAssetsPromise = (async () => {
      const cached = await readLocalizedAssetsCache()
      if (cached) return cached
      const assets = await loadLocalizedAssets()
      await writeLocalizedAssetsCache(assets)
      return assets
    })().catch(error => {
      localizedAssetsPromise = null
      throw error
    })
  }
  return localizedAssetsPromise
}

// Avoid an inline bundle accidentally closing its own script/style tag.
const escapeInlineScript = (js: string) =>
  js.replace(/<\/script/gi, '<\\/script')
const inlineScript = (js: string) => `<script>${escapeInlineScript(js)}</script>`
const inlineStyle = (css: string) => `<style>${css}</style>`


export async function renderHtmlForExport({ markdown, sourcePath, title, titleAsRootNode }: ExportHtmlData): Promise<string> {
  const embeds: ExportEmbed[] = []
  const processed = await preprocessMarkdown(markdown, sourcePath, embeds)
  const theme = resolveExportTheme(globalSettings.htmlExportTheme)
  const { calloutCss, themeCss } = withBodyTheme(theme, () => ({
    calloutCss: extractCalloutCss(),
    themeCss: extractThemeCss(),
  }))
  const textFont = extractTextFont()
  const customFont = globalSettings.htmlExportCustomFontEnabled ? await loadCustomFont() : null
  const fontFamily = [customFont?.family, textFont, FALLBACK_FONT_STACK].filter(Boolean).join(', ')
  let localize = !!globalSettings.htmlExportLocalize
  let assets: LocalizedAssets | null = null
  if (localize) {
    try {
      assets = await getLocalizedAssets()
    } catch (error) {
      console.error('[mmng-export] failed to localize assets, falling back to CDN:', error)
      new Notice(strings.notices.htmlExportLocalizeFailed)
      localize = false
    }
  }
  return renderHtml({
    markdown: processed, embeds, calloutCss, themeCss, fontFamily,
    customFontCss: customFont?.css ?? '', customFontFamily: customFont?.family ?? '',
    title, titleAsRootNode, localize, assets,
  })
}

export async function downloadHtml(data: ExportHtmlData) {
  try {
    const html = await renderHtmlForExport(data)
    const path = await writeHtmlToVault(getHtmlExportFolder(), `${data.filename}.html`, html)
    revealVaultPath(path)
  } catch (error) {
    console.error('[mmng-export] failed to write export file:', error)
    new Notice(strings.notices.exportAllFailed.replace('{error}', String(error)))
  }
}

export interface ExportEmbed {
  label: string
  md: string
}

// Read the user's Obsidian body font (--font-text-override, --font-text or
// the computed body font) so the exported HTML uses the same typography.
function extractTextFont(): string {
  try {
    const body = getComputedStyle(document.body)
    return body.getPropertyValue('--font-text-override').trim()
      || body.getPropertyValue('--font-text').trim()
      || body.fontFamily
  } catch {
    return ''
  }
}

// Read a user-chosen font file from the vault and turn it into an embedded
// @font-face rule. Failing to read it falls back to the Obsidian body font.
async function loadCustomFont(): Promise<{ css: string; family: string } | null> {
  const rawPath = globalSettings.htmlExportCustomFontFile?.trim() ?? ''
  if (!rawPath) {
    new Notice(strings.notices.htmlExportCustomFontMissing)
    return null
  }
  const path = normalizePath(rawPath)
  const extension = path.split('.').pop()?.toLowerCase() ?? ''
  const formatInfo = CUSTOM_FONT_FORMATS[extension]
  if (!formatInfo) {
    new Notice(strings.notices.htmlExportCustomFontUnsupported)
    return null
  }
  try {
    const bytes = await app.vault.adapter.readBinary(path)
    const familyName = 'MmngCustomFont'
    const css = `@font-face { font-family: '${familyName}'; src: url(data:${formatInfo.mime};base64,${arrayBufferToBase64(bytes)}) format('${formatInfo.format}'); font-display: block; }`
    return { css, family: `'${familyName}'` }
  } catch (error) {
    console.error('[mmng-export] failed to read custom font:', error)
    new Notice(strings.notices.htmlExportCustomFontFailed)
    return null
  }
}

type ResolvedTheme = 'light' | 'dark'

// 'auto' follows whichever theme Obsidian is currently using.
function resolveExportTheme(theme: HtmlExportTheme | undefined): ResolvedTheme {
  if (theme === 'dark' || theme === 'light') return theme
  return document.body.classList.contains('theme-dark') ? 'dark' : 'light'
}

// Run fn with the body temporarily carrying the requested Obsidian theme
// class, so CSS variables and callout styles are read from that theme even
// when it differs from the currently active one. The switch is synchronous
// (no repaint) and always restored afterwards.
function withBodyTheme<T>(theme: ResolvedTheme, fn: () => T): T {
  const body = document.body
  const hadLight = body.classList.contains('theme-light')
  const hadDark = body.classList.contains('theme-dark')
  if (theme === 'dark') {
    body.classList.remove('theme-light')
    body.classList.add('theme-dark')
  } else {
    body.classList.remove('theme-dark')
    body.classList.add('theme-light')
  }
  try {
    return fn()
  } finally {
    body.classList.toggle('theme-light', hadLight)
    body.classList.toggle('theme-dark', hadDark)
  }
}

// Read the target Obsidian theme's colors so the exported page follows the
// user's theme (background, text, links, code, borders). Must be called
// inside withBodyTheme() for the requested light/dark palette.
function extractThemeCss(): string {
  try {
    const style = getComputedStyle(document.body)
    const value = (name: string, fallback: string) =>
      style.getPropertyValue(name).trim() || fallback
    const background = value('--background-primary', '#ffffff')
    const secondary = value('--background-secondary', '#f6f6f6')
    const text = value('--text-normal', '#222222')
    const muted = value('--text-muted', '#888888')
    const accent = value('--text-accent', '#007acc')
    const link = value('--link-color', accent)
    const linkHover = value('--link-color-hover', link)
    const codeBg = value('--code-background', secondary)
    const codeText = value('--code-normal', text)
    const border = value('--background-modifier-border', '#d0d0d0')
    const highlight = value('--text-highlight-bg', 'rgba(255, 208, 0, 0.3)')
    return `
:root {
  --mmng-bg: ${background};
  --mmng-text: ${text};
  --mmng-muted: ${muted};
  --mmng-accent: ${accent};
  --mmng-border: ${border};
  --mmng-code-bg: ${codeBg};
  --mmng-code-text: ${codeText};
  --mmng-highlight: ${highlight};
}
html, body { background-color: var(--mmng-bg); color: var(--mmng-text); }
#mindmap {
  --markmap-text-color: var(--mmng-text);
  --markmap-a-color: ${link};
  --markmap-a-hover-color: ${linkHover};
  --markmap-code-bg: var(--mmng-code-bg);
  --markmap-code-color: var(--mmng-code-text);
  --markmap-circle-open-bg: ${secondary};
  --markmap-highlight-bg: var(--mmng-highlight);
  --markmap-table-border: 1px solid var(--mmng-border);
}
`
  } catch {
    return ''
  }
}

// Capture the real Obsidian callout styles (the Admonition/callout look) by
// probing a rendered .callout element, so embedded ad-note blocks in the
// exported HTML match what the user sees in Obsidian.
function extractCalloutCss(): string {
  try {
    const probe = createDiv()
    probe.addClass('callout')
    probe.setAttribute('data-callout', 'note')
    probe.innerHTML =
      '<div class="callout-title">标题</div><div class="callout-content">内容</div>'
    probe.style.cssText = 'position:fixed;left:-9999px;top:0;z-index:-1'
    document.body.appendChild(probe)
    try {
      const main = getComputedStyle(probe)
      const title = getComputedStyle(probe.querySelector('.callout-title') as HTMLElement)
      const content = getComputedStyle(probe.querySelector('.callout-content') as HTMLElement)
      const borderColor = main.borderLeftColor === 'rgb(0, 0, 0)' && main.borderLeftWidth === '0px'
        ? 'var(--callout-color, #448aff)'
        : main.borderLeftColor
      return `
.mmng-callout {
  background: ${main.backgroundColor};
  border-left: ${main.borderLeftWidth} ${main.borderLeftStyle} ${borderColor};
  border-radius: ${main.borderRadius};
  padding: ${main.paddingTop} ${main.paddingRight} ${main.paddingBottom} ${main.paddingLeft};
  color: ${main.color};
  font-size: ${main.fontSize};
  line-height: ${main.lineHeight};
}
.mmng-callout-title {
  color: ${title.color};
  font-weight: ${title.fontWeight};
  padding: ${title.paddingTop} ${title.paddingRight} ${title.paddingBottom} ${title.paddingLeft};
  background: ${title.backgroundColor};
}
.mmng-callout-content {
  padding: ${content.paddingTop} ${content.paddingRight} ${content.paddingBottom} ${content.paddingLeft};
}
`
    } finally {
      probe.remove()
    }
  } catch {
    return ''
  }
}

// ---------------------------------------------------------------------------
// Markdown preprocessing for the exported HTML.
// The exported file is standalone (no Obsidian runtime), so Obsidian-specific
// syntax must be translated into plain markdown/HTML first:
//   ![[img.png]]        -> <img src="data:...">           (base64 inlined)
//   ![[img.png|300]]    -> <img src="data:..." width="300">
//   [[img.png|300]]     -> <img ...>                      (previewed too)
//   ![[file#^block]]    -> <span class="mmng-embed-ref">…hover panel…</span>
//   [[other note]]      -> <a href="...">
// ---------------------------------------------------------------------------

const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp']

const obsidianResolver = {
  async resolveImage(linktext: string, sourcePath: string): Promise<string | null> {
    try {
      const file = app.metadataCache.getFirstLinkpathDest(linktext, sourcePath)
      if (!(file instanceof TFile) || !IMAGE_EXTENSIONS.includes(file.extension.toLowerCase())) return null
      const mime = {
        png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
        gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', bmp: 'image/bmp',
      }[file.extension.toLowerCase()] || 'image/png'
      const bytes = await app.vault.readBinary(file)
      return `data:${mime};base64,${arrayBufferToBase64(bytes)}`
    } catch { return null }
  },

  async readMarkdown(linktext: string, sourcePath: string): Promise<{ content: string; path: string } | null> {
    try {
      const file = app.metadataCache.getFirstLinkpathDest(linktext, sourcePath)
      if (!(file instanceof TFile) || file.extension !== 'md') return null
      return { content: await app.vault.cachedRead(file), path: file.path }
    } catch { return null }
  }
}

async function preprocessMarkdown(
  markdown: string,
  sourcePath: string,
  embeds: ExportEmbed[] = [],
  visited: Set<string> = new Set()
): Promise<string> {
  return replaceAsync(bulletifyBareEmbeds(markdown), /(!?)\[\[([^\]]+)\]\]/g, async (match) => {
    const bang = match[1] || ''
    const inner = match[2]
    const [link, ...params] = inner.split('|')
    const param = params.join('|')

    // Images (both ![[img|w]] and [[img|w]]) become inlined <img> with the
    // width from the |param or the global htmlImageWidth setting
    if (isImageLink(link)) {
      const dataUrl = await obsidianResolver.resolveImage(link, sourcePath)
      if (!dataUrl) return match[0]
      // Wrap the img in an inline element: an <img> tag at the start of a
      // line is parsed as an HTML block, which swallows the following
      // nested list items into the same node. A <span> keeps it inline so
      // the list structure survives.
      return `<span><img src="${dataUrl}" width="${imageWidthNumber(param)}"></span>`
    }

    const [filePath, subpath] = splitSubpath(link)
    const isMarkdown = !/\.\w+$/.test(filePath) || /\.md$/i.test(filePath)

    // Embeds: ![[...]] always; [[...#...]] references to a block/heading are
    // also rendered inline (no hover).
    if (isMarkdown && (bang || subpath)) {
      const embed = await buildEmbed(filePath, subpath, sourcePath, embeds, visited)
      if (embed !== null) return embed
      console.warn('[mmng-export] failed to resolve embed:', inner, 'from', sourcePath)
      return `<span class="mmng-embed-error">[无法解析嵌入: ${escapeHtml(inner)}]</span>`
    }

    // Plain wikilinks become regular links
    return `<a href="${escapeHtml(link)}">${escapeHtml(param || link)}</a>`
  })
}

async function buildEmbed(
  filePath: string,
  subpath: string,
  sourcePath: string,
  embeds: ExportEmbed[],
  visited: Set<string>
): Promise<string | null> {
  if (visited.has(filePath)) return `<span class="mmng-embed-error">[循环引用: ${escapeHtml(filePath)}]</span>`
  visited.add(filePath)
  const file = await obsidianResolver.readMarkdown(filePath, sourcePath)
  visited.delete(filePath)
  if (!file) {
    console.warn('[mmng-export] file not found:', filePath, 'from', sourcePath)
    return null
  }
  const block = extractBlock(file.content, subpath)
  if (block === null || block.trim() === '') {
    console.warn('[mmng-export] block extract failed:', JSON.stringify(subpath),
      'in', filePath, '| content head:', JSON.stringify(file.content.slice(0, 400)))
    return null
  }
  // Preprocess nested images/embeds inside the block, then render with
  // Obsidian's own renderer so formulas/callouts/tables come out identical
  // to how they look inside Obsidian.
  const processed = await preprocessMarkdown(block, file.path, embeds, visited)
  // Wrap multi-line non-callout blocks (e.g. nested lists) in an ad-note fence
  // so they render as a single callout block, which markmap measures reliably.
  const finalMd = /^[ \t]*```ad-/m.test(processed) || !processed.includes('\n')
    ? processed
    : `\`\`\`ad-note\n${processed}\n\`\`\``
  const basename = file.path.split('/').pop()?.replace(/\.md$/, '') || filePath
  const label = escapeHtml(subpath || basename)
  embeds.push({ label: subpath || basename, md: finalMd })
  console.log('[mmng-export] resolved embed:', subpath || basename, 'from', filePath, 'mdLen=' + finalMd.length)
  return `<mmng-embed data-index="${embeds.length - 1}" data-label="${label}"></mmng-embed>`
}

const imageWidthNumber = (param: string) => {
  const match = param?.match(/^(\d+)/)
  return match ? match[1] : String(globalSettings.htmlImageWidth || 300)
}

// markmap drops bare paragraph lines (only headings/lists become nodes), so a
// line that is entirely an embed reference (e.g. "![[file#^block]]" or
// "[[file#标题]]" on its own line) would vanish from the exported mindmap.
// Turn such bare lines into list items so they survive the transform.
function bulletifyBareEmbeds(markdown: string): string {
  return markdown.split('\n').map(line => {
    if (line.trim() === '' || line.startsWith('-') || line.startsWith('#')) return line
    const trimmed = line.trim()
    const isEmbed = /^!\[\[[^\]]+\]\]$/.test(trimmed) || /^\[\[[^\]]*#[^\]]*\]\]$/.test(trimmed)
    return isEmbed ? `- ${line}` : line
  }).join('\n')
}

const isImageLink = (link: string) => {
  const ext = link.split('.').pop()?.toLowerCase()
  return !!ext && IMAGE_EXTENSIONS.includes(ext)
}

// 'file#^block' / 'file#heading' -> ['file', '^block' | 'heading' | '']
const splitSubpath = (link: string): [string, string] => {
  const hashIndex = link.indexOf('#')
  if (hashIndex === -1) return [link, '']
  return [link.slice(0, hashIndex), link.slice(hashIndex + 1)]
}

// Extract the markdown content of a block reference from a file's raw text.
function extractBlock(content: string, subpath: string): string | null {
  if (!subpath) return content.trim()
  if (subpath.startsWith('^')) {
    // Locate the line containing the block id, then expand to the block
    // around it (blank-line separated, or a whole fenced code block), and
    // strip the "^id" marker.
    const id = subpath.slice(1)
    const lines = content.split('\n')
    let idx = -1
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes(`^${id}`)) { idx = i; break }
    }
    if (idx === -1) return null
    // If the id sits at the end of a content line ("text ^id") the block
    // starts HERE (that line + its deeper-indented children), so do not
    // expand upwards. A standalone "^id" line marks the END of a block that
    // lives above it (e.g. a fenced code block), so expand upwards then.
    const isStandaloneId = lines[idx].trim() === `^${id}`
    let start = idx
    if (!isStandaloneId) {
      // block starts on the id line itself
      start = idx
    } else {
      // skip blank lines above the id line
      while (start > 0 && lines[start - 1].trim() === '') start--
      // if the block above the id is a fenced code block, include the whole fence
      if (start > 0 && /^```/.test(lines[start - 1].trim())) {
        let fence = 0
        let p = start - 1
        while (p >= 0) {
          if (/^```/.test(lines[p].trim())) {
            fence++
            if (fence === 2) { start = p; break }
          }
          p--
        }
      } else {
        // otherwise the block is a list (list markers + indented continuation
        // lines) or a paragraph: walk up while lines belong to the same block
        let p = start - 1
        while (p >= 0) {
          const raw = lines[p]
          const t = raw.trim()
          if (t === '' || /^#{1,6}\s/.test(t) || /^```/.test(t)) break
          if (/^[-*+]\s/.test(t) || /^\d+[.)]\s/.test(t) ||
              /^[>|]/.test(t) || /^\s+\S/.test(raw)) {
            p--
            continue
          }
          // ordinary paragraph line: a new block starts there, stop
          break
        }
        start = p + 1
      }
    }
    // extend downward: the block id can sit on the FIRST line and "own" the
    // lines below it. Only deeper-indented lines belong to this block
    // (nested list children); a sibling list item at the same indent starts
    // a new block.
    const idIndent = (lines[idx].match(/^\s*/) || [''])[0].length
    let end = idx
    while (end < lines.length - 1) {
      const raw = lines[end + 1]
      const t = raw.trim()
      if (t === '' || /^#{1,6}\s/.test(t) || /^```/.test(t)) break
      const indent = (raw.match(/^\s*/) || [''])[0].length
      if (indent > idIndent) {
        end++
        continue
      }
      break
    }
    const blockLines = lines.slice(start, end + 1)
    const idLineIndex = idx - start
    blockLines[idLineIndex] = blockLines[idLineIndex]
      .replace(new RegExp(`\\s*\\^${escapeRegExp(id)}\\s*$`), '')
      .trim()
    if (blockLines[idLineIndex] === '') blockLines.splice(idLineIndex, 1)
    const result = blockLines.join('\n').trim()
    return result === '' ? null : result
  }
  // heading reference: '## Some Heading' up to the next heading of same/higher level
  const lines = content.split('\n')
  let start = -1
  let level = 0
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(#{1,6})\s+(.*?)\s*$/)
    if (m && m[2].trim() === subpath.trim()) { start = i; level = m[1].length; break }
  }
  if (start === -1) return null
  const out = [lines[start]]
  for (let i = start + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#{1,6})\s+/)
    if (m && m[1].length <= level) break
    out.push(lines[i])
  }
  return out.join('\n').trim()
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Global regex replace with an async replacer. Runs serially from the end
// towards the start so that (a) earlier match indices stay valid and (b) the
// visited set in preprocessMarkdown never sees a "concurrently in progress"
// file and mistakes it for a circular reference.
async function replaceAsync(
  str: string,
  regex: RegExp,
  replacer: (match: RegExpExecArray) => Promise<string> | string
): Promise<string> {
  const matches = [...str.matchAll(regex)]
  let result = str
  for (let i = matches.length - 1; i >= 0; i--) {
    const m = matches[i]
    const replacement = await replacer(m as unknown as RegExpExecArray)
    result = result.slice(0, m.index) + replacement + result.slice(m.index + m[0].length)
  }
  return result
}


function arrayBufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize)
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  return btoa(binary)
}

function renderHtml({ markdown, embeds, calloutCss, themeCss, fontFamily, customFontCss, customFontFamily, title, titleAsRootNode, localize, assets }: Pick<ExportHtmlData, 'markdown' | 'title' | 'titleAsRootNode'> & { embeds: ExportEmbed[]; calloutCss: string; themeCss: string; fontFamily: string; customFontCss: string; customFontFamily: string; localize: boolean; assets: LocalizedAssets | null }) {
  const headAssetsHtml = assets
    ? [
        inlineStyle(assets.katexCss),
        inlineStyle(assets.hljsCss),
        inlineScript(assets.katexJs),
        inlineScript(assets.hljsJs),
        inlineScript(assets.d3Js),
        inlineScript(assets.markmapViewJs),
        inlineScript(assets.markmapLibJs),
      ].join('\n')
    : [
        `<link rel="stylesheet" href="${KATEX_CDN}/dist/katex.min.css">`,
        `<script src="${KATEX_CDN}/dist/katex.min.js"></script>`,
        `<script src="${D3_CDN}"></script>`,
        `<script src="${MARKMAP_VIEW_CDN}"></script>`,
        `<script src="${MARKMAP_LIB_CDN}"></script>`,
      ].join('\n')
  const toolbar = strings.htmlExportToolbar
  const toolbarButton = (action: string, label: string) =>
    `<button type="button" data-action="${action}" title="${escapeHtml(label)}">${escapeHtml(label)}</button>`
  const toolbarHtml = '<div class="mmng-toolbar" role="toolbar">'
    + toolbarButton('fit', toolbar.fit)
    + toolbarButton('expand', toolbar.expandAll)
    + toolbarButton('collapse', toolbar.collapseAll)
    + toolbarButton('fullscreen', toolbar.fullscreen)
    + toolbarButton('print', toolbar.print)
    + '</div>'
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<style>
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; -webkit-user-select: none; user-select: none; }
  #mindmap { display: block; width: 100vw; height: 100vh; -webkit-user-select: none; user-select: none; }
  #mindmap * { -webkit-user-select: none; user-select: none; }
  #mindmap img { -webkit-user-drag: none; }
  .mmng-toolbar { position: fixed; top: 12px; right: 12px; display: flex; flex-wrap: wrap; gap: 6px; z-index: 10; }
  .mmng-toolbar button { font: inherit; font-size: 12px; line-height: 1.2; padding: 6px 10px; border: 1px solid var(--mmng-border, #ccc); border-radius: 6px; background: var(--mmng-bg, #fff); color: var(--mmng-text, #222); cursor: pointer; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12); }
  .mmng-toolbar button:hover { background: var(--mmng-code-bg, #f5f5f5); }
  .mmng-toolbar button:focus-visible { outline: 2px solid var(--mmng-accent, #007acc); outline-offset: 1px; }
  @page { margin: 10mm; }
  @media print {
    html, body { width: 100%; height: 100%; overflow: hidden; }
    #mindmap { width: 100vw !important; height: 100vh !important; }
    .mmng-toolbar { display: none !important; }
  }
  ${themeCss}
  ${customFontCss}
  ${fontFamily ? `body, .markmap-foreign, .mmng-embed-inline { font-family: ${fontFamily}; }` : ''}
  .mmng-embed-inline { display: inline-block; text-align: left; }
  .mmng-embed-inline p { margin: 0 0 .4em; }
  .mmng-embed-inline > *:last-child { margin-bottom: 0; }
  .mmng-embed-inline img { max-width: 100%; height: auto; }
  .mmng-embed-inline pre { background: var(--mmng-code-bg); color: var(--mmng-code-text); padding: 8px; border-radius: 4px; overflow: auto; }
  .mmng-embed-inline code { background: var(--mmng-code-bg); color: var(--mmng-code-text); padding: 1px 4px; border-radius: 3px; }
  .mmng-embed-inline table { border-collapse: collapse; }
  .mmng-embed-inline th, .mmng-embed-inline td { border: 1px solid var(--mmng-border); padding: 4px 8px; }
  .mmng-callout { border-left: 3px solid var(--mmng-accent); border-radius: 4px; padding: 6px 10px; margin: 4px 0; background: var(--mmng-code-bg); color: var(--mmng-text); }
  .mmng-callout-title { font-weight: 600; margin-bottom: 4px; }
  .mmng-callout-content > :first-child { margin-top: 0; }
  .mmng-callout-content > :last-child { margin-bottom: 0; }
  ${calloutCss}
  .mmng-embed-error { color: #b00; font-style: italic; }
</style>
</head>
<body>
<svg id="mindmap"></svg>
${toolbarHtml}
<script>
  // embeds travel as base64 so no escaping can corrupt the generated JS
  const mmngEmbeds = JSON.parse(decodeURIComponent(escape(atob("${btoa(unescape(encodeURIComponent(JSON.stringify(embeds))))}"))));
</script>
${headAssetsHtml}
<script>
  const markdown = ${toJsString(markdown)};
  const rootTitle = ${toJsString(title)};
  const titleAsRootNode = ${titleAsRootNode};
  const mmngLocalize = ${localize};
  const mmngCustomFont = ${toJsString(customFontFamily)};
  const { markmap } = window;
  const transformer = new markmap.Transformer();
  let { root, features } = transformer.transform(markdown);
  if (!mmngLocalize) {
    const { styles, scripts } = transformer.getUsedAssets(features);
    if (scripts) markmap.loadJS(scripts);
    if (styles) markmap.loadCSS(styles);
  }
  if (titleAsRootNode) {
    if (root.content == '') root.content = rootTitle;
    else root = { content: rootTitle, children: [root] };
  }

  // ---- Obsidian-embed support ----
  // <mmng-embed data-index="N"> looks up its markdown in mmngEmbeds and
  // renders it with the page's own markdown-it (formulas work thanks to the
  // katex assets loaded above). The custom element MUST be registered before
  // setData(): markmap lays out nodes while injecting their HTML, so the
  // connectedCallback fills the content synchronously and markmap measures
  // the real size of the embed (otherwise the foreignObject is sized as if
  // the embed were empty and the content gets clipped).
  const fence = String.fromCharCode(96);
  const LF = String.fromCharCode(10);
  const TAB = String.fromCharCode(9);

  function leadingWhitespace(line) {
    let k = 0;
    while (k < line.length) {
      const ch = line.charAt(k);
      if (ch === ' ' || ch === TAB) k++;
      else break;
    }
    return k;
  }
  // Parse an admonition opening fence: optional indentation, 3+ backticks,
  // "ad-<type>" and optional trailing spaces / inline title info.
  function parseAdOpen(line) {
    const ind = leadingWhitespace(line);
    const t = line.slice(ind).trim();
    let k = 0;
    while (k < t.length && t.charAt(k) === fence) k++;
    if (k < 3 || t.slice(k, k + 3) !== 'ad-') return null;
    const rest = t.slice(k + 3).trim();
    if (!rest) return null;
    let end = 0;
    while (end < rest.length) {
      const ch = rest.charAt(end);
      if (ch === ' ' || ch === TAB) break;
      end++;
    }
    const type = rest.slice(0, end).toLowerCase();
    if (!type) return null;
    return { fenceLen: k, indent: ind, type: type, inlineInfo: rest.slice(end).trim() };
  }
  function isCloseFence(line, min) {
    const t = line.trim();
    let k = 0;
    while (k < t.length && t.charAt(k) === fence) k++;
    if (k < min) return false;
    for (let m = k; m < t.length; m++) {
      if (t.charAt(m) !== ' ') return false;
    }
    return true;
  }
  // Metadata lines of an Obsidian Admonition block (title:, collapse:, ...).
  function parseMetaLine(line) {
    const t = line.trim();
    const lower = t.toLowerCase();
    const keys = ['title', 'collapse', 'icon', 'color'];
    for (let i = 0; i < keys.length; i++) {
      if (lower.indexOf(keys[i]) !== 0) continue;
      let p = keys[i].length;
      while (p < t.length && (t.charAt(p) === ' ' || t.charAt(p) === TAB)) p++;
      if (t.charAt(p) === ':') {
        return { key: keys[i], value: t.slice(p + 1).trim() };
      }
    }
    return null;
  }
  function escapeTitle(s) {
    return s.split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;');
  }
  function dedentLine(line, n) {
    let k = 0;
    while (k < n && k < line.length) {
      const ch = line.charAt(k);
      if (ch === ' ' || ch === TAB) k++;
      else break;
    }
    return line.slice(k);
  }

  // Convert fenced "ad-<type>" blocks (Obsidian Admonition syntax) into
  // callout-style HTML. The old regex required a newline right after the
  // type and exactly three backticks, so a fence line with a trailing
  // space fell through and was shown as raw code instead of a table.
  // NOTE: no backslash escapes here - esbuild re-escapes them when the
  // template is compiled, which corrupts the generated JS.
  function convertAdmonitions(md) {
    const lines = md.split(LF);
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const open = parseAdOpen(lines[i]);
      if (!open) {
        out.push(lines[i]);
        i++;
        continue;
      }
      let j = i + 1;
      while (j < lines.length && !isCloseFence(lines[j], open.fenceLen)) j++;
      if (j >= lines.length) {
        out.push(lines[i]);
        i++;
        continue;
      }
      const raw = [];
      for (let p = i + 1; p < j; p++) raw.push(dedentLine(lines[p], open.indent));
      let title = '';
      if (open.inlineInfo) {
        const inlineMeta = parseMetaLine(open.inlineInfo);
        if (inlineMeta && inlineMeta.key === 'title') title = inlineMeta.value;
      }
      let k = 0;
      while (k < raw.length) {
        if (raw[k].trim() === '') {
          k++;
          continue;
        }
        const meta = parseMetaLine(raw[k]);
        if (!meta) break;
        if (meta.key === 'title') title = meta.value;
        k++;
      }
      if (!title) title = open.type;
      const inner = transformer.md.render(raw.slice(k).join(LF));
      out.push('<div class="mmng-callout mmng-callout-' + open.type + '"><div class="mmng-callout-title">'
        + escapeTitle(title) + '</div><div class="mmng-callout-content">' + inner + '</div></div>');
      i = j + 1;
    }
    return out.join(LF);
  }
  function renderEmbedMd(md) {
    // Convert admonition fences to callout HTML, then render the rest with
    // markdown-it so tables/formulas inside the callout are rendered too.
    return transformer.md.render(convertAdmonitions(md));
  }
  class MmngEmbed extends HTMLElement {
    connectedCallback() {
      this.classList.add('mmng-embed-inline');
      const idx = parseInt(this.dataset.index || '-1', 10);
      const entry = (typeof mmngEmbeds !== 'undefined' && mmngEmbeds[idx]) || null;
      this.innerHTML = entry ? renderEmbedMd(entry.md) : '';
    }
  }
  if (!customElements.get('mmng-embed')) customElements.define('mmng-embed', MmngEmbed);

  const mm = markmap.Markmap.create('svg#mindmap');

  // ---- Toolbar ----
  const enterFullscreenLabel = ${toJsString(toolbar.fullscreen)};
  const exitFullscreenLabel = ${toJsString(toolbar.exitFullscreen)};
  function setFolds(node, value) {
    node.payload = Object.assign({}, node.payload, { fold: value });
    if (node.children) {
      for (let i = 0; i < node.children.length; i++) setFolds(node.children[i], value);
    }
  }
  function setAllFolds(value) {
    const data = mm.state && mm.state.data;
    if (!data) return;
    setFolds(data, value);
    mm.renderData();
  }
  const toolbarEl = document.querySelector('.mmng-toolbar');
  if (toolbarEl) {
    toolbarEl.addEventListener('click', function (event) {
      const target = event.target && event.target.closest ? event.target.closest('button[data-action]') : null;
      if (!target) return;
      const action = target.getAttribute('data-action');
      if (action === 'fit') {
        mm.fit();
      } else if (action === 'expand') {
        setAllFolds(0);
      } else if (action === 'collapse') {
        setAllFolds(1);
      } else if (action === 'fullscreen') {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
      } else if (action === 'print') {
        preparePrint();
        window.print();
      }
    });
  }
  const fullscreenButton = toolbarEl ? toolbarEl.querySelector('button[data-action="fullscreen"]') : null;
  function updateFullscreenLabel() {
    if (!fullscreenButton) return;
    const label = document.fullscreenElement ? exitFullscreenLabel : enterFullscreenLabel;
    fullscreenButton.textContent = label;
    fullscreenButton.title = label;
  }
  document.addEventListener('fullscreenchange', updateFullscreenLabel);
  updateFullscreenLabel();

  // ---- Print layout ----
  // Print the whole mindmap on one page regardless of the current zoom/pan:
  // temporarily switch the SVG to a viewBox covering all content, then
  // restore the interactive view after printing.
  let printState = null;
  function preparePrint() {
    if (printState) return;
    const rect = mm.state && mm.state.rect;
    if (!rect) return;
    printState = {
      g: mm.g.attr('transform'),
      viewBox: mm.svg.attr('viewBox'),
      preserve: mm.svg.attr('preserveAspectRatio')
    };
    const pad = 12;
    const x = rect.x1 - pad;
    const y = rect.y1 - pad;
    const w = Math.max(1, rect.x2 - rect.x1 + pad * 2);
    const h = Math.max(1, rect.y2 - rect.y1 + pad * 2);
    mm.svg.attr('viewBox', x + ' ' + y + ' ' + w + ' ' + h);
    mm.svg.attr('preserveAspectRatio', 'xMidYMid meet');
    mm.g.attr('transform', null);
  }
  function restorePrint() {
    if (!printState) return;
    mm.g.attr('transform', printState.g);
    mm.svg.attr('viewBox', printState.viewBox);
    mm.svg.attr('preserveAspectRatio', printState.preserve);
    printState = null;
  }
  window.addEventListener('beforeprint', preparePrint);
  window.addEventListener('afterprint', restorePrint);

  const fontReady = mmngCustomFont && document.fonts && document.fonts.load
    ? document.fonts.load('16px ' + mmngCustomFont).catch(function () { return []; })
    : Promise.resolve();
  fontReady.then(() => mm.setData(root)).then(() => {
    // Re-render once so markmap re-measures the embeds: the first layout
    // happens right after node HTML is injected, and re-running renderData
    // re-measures foreignObject scroll sizes with the embed content present.
    return mm.renderData ? mm.renderData() : null;
  }).then(() => {
    mm.fit();
    console.log('[mmng-export] mmng-embed elements:', document.querySelectorAll('mmng-embed').length);
    document.querySelectorAll('mmng-embed').forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      const fo = el.closest('foreignObject');
      const contentDiv = fo ? fo.firstChild.firstChild : null;
      console.log('[mmng-export] #' + i + ' label="' + (el.dataset.label || '') + '" renderedLen=' + el.innerHTML.length
        + ' embed=' + Math.round(rect.width) + 'x' + Math.round(rect.height)
        + ' foH=' + (fo ? fo.getAttribute('height') : '?')
        + ' scrollH=' + (contentDiv ? contentDiv.scrollHeight : '?')
        + ' foOverflow=' + (fo ? getComputedStyle(fo).overflow : '?'));
    });
  });
</script>
</body>
</html>`
}

const toJsString = (s: string) =>
  JSON.stringify(s).replace(/</g, '\\u003c')

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
