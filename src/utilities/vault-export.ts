import { TFile, normalizePath } from 'obsidian'

import { globalSettings } from 'src/settings/filesystem'

export const DEFAULT_HTML_EXPORT_FOLDER = 'mindmap-html'

export function getHtmlExportFolder(): string {
  const raw = globalSettings.htmlExportFolder?.trim() || DEFAULT_HTML_EXPORT_FOLDER
  if (/^\/+$/.test(raw)) return '/'
  const normalized = normalizePath(raw)
  if (normalized.split('/').includes('..')) return DEFAULT_HTML_EXPORT_FOLDER
  return normalized || DEFAULT_HTML_EXPORT_FOLDER
}

export async function ensureVaultFolder(folder: string): Promise<void> {
  if (!folder || folder === '/') return
  let current = ''
  for (const part of folder.split('/')) {
    if (!part) continue
    current = current ? `${current}/${part}` : part
    if (!app.vault.getAbstractFileByPath(current))
      await app.vault.createFolder(current)
  }
}

function vaultFilePath(folder: string, fileName: string): string {
  return folder && folder !== '/'
    ? normalizePath(`${folder}/${fileName}`)
    : normalizePath(fileName)
}

export async function writeHtmlToVault(folder: string, fileName: string, html: string): Promise<string> {
  await ensureVaultFolder(folder)
  const path = vaultFilePath(folder, fileName)
  const existing = app.vault.getAbstractFileByPath(path)
  if (existing instanceof TFile) await app.vault.modify(existing, html)
  else await app.vault.create(path, html)
  return path
}
