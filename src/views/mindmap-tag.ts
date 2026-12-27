import { TFile } from 'obsidian'

const MINDMAP_TAG = 'mindmap'

// Obsidian stores inline tags as "#mindmap" in metadataCache.tags, while
// frontmatter tags live separately in metadataCache.frontmatter.tags (as
// "mindmap" / "#mindmap" / arrays). Normalise both by stripping the '#'.
export const normalizeTag = (tag: string) =>
  tag.replace(/^#/, '').toLowerCase()

export function hasMindmapTag(file: TFile): boolean {
  const cache = app.metadataCache.getFileCache(file)
  if (!cache) return false
  const inlineTags = cache.tags?.map(tag => tag.tag) ?? []
  const fmTags: unknown = cache.frontmatter?.tags
  const fmList = typeof fmTags === 'string'
    ? [fmTags]
    : Array.isArray(fmTags)
      ? fmTags.map(String)
      : []
  return [...inlineTags, ...fmList]
    .some(tag => normalizeTag(tag) === MINDMAP_TAG)
}

export function getMindmapFiles(): TFile[] {
  return app.vault.getMarkdownFiles().filter(hasMindmapTag)
}

// Simple subsequence fuzzy match (e.g. "mp" matches "my-mindmap").
export function fuzzyMatch(text: string, query: string): boolean {
  const haystack = text.toLowerCase()
  const needle = query.toLowerCase()
  let index = 0
  for (const char of needle) {
    index = haystack.indexOf(char, index)
    if (index === -1) return false
    index++
  }
  return true
}
