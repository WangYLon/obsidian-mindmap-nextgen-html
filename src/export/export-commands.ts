import { ButtonComponent, Modal, Notice, Setting, TFile } from 'obsidian'

import { globalSettings } from 'src/settings/filesystem'
import { splitMarkdown } from 'src/rendering/renderer-common'
import { downloadHtml, renderHtmlForExport } from 'src/rendering/screenshot'
import { strings } from 'src/translation'
import { getMindmapFiles, fuzzyMatch } from 'src/views/mindmap-tag'
import { MindmapSuggestModal } from 'src/views/mindmap-suggest'
import { revealVaultPath } from 'src/utilities/file-reveal'
import { ensureVaultFolder, getHtmlExportFolder, writeHtmlToVault } from 'src/utilities/vault-export'

async function buildExportData(file: TFile) {
  const markdown = await app.vault.cachedRead(file)
  const { settings: fileSettings } = splitMarkdown('file', markdown)
  return {
    markdown,
    sourcePath: file.path,
    filename: file.basename,
    title: file.basename,
    titleAsRootNode: fileSettings.titleAsRootNode ?? globalSettings.titleAsRootNode,
  }
}

async function exportFileAsHtml(file: TFile) {
  try {
    await downloadHtml(await buildExportData(file))
  } catch (error) {
    console.error('[mmng-export] failed to export', file.path, error)
    new Notice(strings.notices.exportAllFailed.replace('{error}', String(error)))
  }
}

// Command: pick one note (same picker as Open mindmap) and export it as HTML.
export function exportMindmapAsHtml() {
  new MindmapSuggestModal({
    placeholder: strings.htmlExportPicker.placeholder,
    emptyState: strings.htmlExportPicker.emptyState,
    noMatches: strings.htmlExportPicker.noMatches,
    confirmUntagged: false,
    onChoose: file => { void exportFileAsHtml(file) },
  }).open()
}

// Command: pick which #mindmap-tagged notes to export into a vault folder.
export function exportAllMindmapsAsHtml() {
  const files = getMindmapFiles()
  if (!files.length) {
    new Notice(strings.notices.exportAllEmpty)
    return
  }
  new BatchExportModal(files).open()
}

async function exportMindmapFiles(files: TFile[]) {
  const folder = getHtmlExportFolder()
  try {
    await ensureVaultFolder(folder)
    const usedNames = new Map<string, number>()
    let exported = 0
    let failed = 0
    let firstExportedPath: string | null = null
    for (const file of files) {
      try {
        const html = await renderHtmlForExport(await buildExportData(file))
        const key = file.basename.toLowerCase()
        const count = (usedNames.get(key) ?? 0) + 1
        usedNames.set(key, count)
        const name = count === 1 ? file.basename : `${file.basename}-${count}`
        const path = await writeHtmlToVault(folder, `${name}.html`, html)
        exported++
        if (!firstExportedPath) firstExportedPath = path
      } catch (error) {
        failed++
        console.error('[mmng-export] failed to export', file.path, error)
      }
    }
    if (firstExportedPath) revealVaultPath(firstExportedPath)
    if (failed > 0) {
      new Notice(strings.notices.exportAllPartial
        .replace('{count}', String(exported))
        .replace('{folder}', folder)
        .replace('{failed}', String(failed)))
    } else {
      new Notice(strings.notices.exportAllDone
        .replace('{count}', String(exported))
        .replace('{folder}', folder))
    }
  } catch (error) {
    console.error('[mmng-export] batch export failed:', error)
    new Notice(strings.notices.exportAllFailed.replace('{error}', String(error)))
  }
}

class BatchExportModal extends Modal {
  private selected = new Set<string>()
  private query = ''
  private listEl!: HTMLElement
  private countEl!: HTMLElement
  private exportButton!: ButtonComponent

  constructor(private files: TFile[]) {
    super(app)
  }

  onOpen() {
    const { contentEl } = this
    const folder = getHtmlExportFolder()
    contentEl.createEl('h2', { text: strings.batchExportModal.title })
    contentEl.createEl('p', {
      text: strings.batchExportModal.description
        .replace('{count}', String(this.files.length))
        .replace('{folder}', folder),
    })
    new Setting(contentEl)
      .setName(strings.batchExportModal.search)
      .addText(text => text
        .setPlaceholder(strings.batchExportModal.searchPlaceholder)
        .onChange(value => {
          this.query = value
          this.renderList()
        }))

    this.listEl = contentEl.createDiv({ cls: 'mmng-batch-list' })
    const selectionRow = contentEl.createDiv({ cls: 'mmng-batch-selection' })
    this.countEl = selectionRow.createDiv({ cls: 'mmng-batch-count' })
    new ButtonComponent(selectionRow)
      .setButtonText(strings.batchExportModal.selectAll)
      .onClick(() => {
        for (const file of this.getFilteredFiles()) this.selected.add(file.path)
        this.renderList()
      })
    new ButtonComponent(selectionRow)
      .setButtonText(strings.batchExportModal.clearSelection)
      .onClick(() => {
        this.selected.clear()
        this.renderList()
      })

    const buttonRow = contentEl.createDiv({ cls: 'modal-button-container' })
    new ButtonComponent(buttonRow)
      .setButtonText(strings.batchExportModal.cancel)
      .onClick(() => this.close())
    this.exportButton = new ButtonComponent(buttonRow)
      .setButtonText(strings.batchExportModal.export)
      .setCta()
      .onClick(() => {
        const files = this.files.filter(file => this.selected.has(file.path))
        if (!files.length) return
        this.close()
        void exportMindmapFiles(files)
      })

    this.renderList()
  }

  private getFilteredFiles() {
    const query = this.query.trim()
    if (!query) return this.files
    return this.files.filter(file =>
      fuzzyMatch(file.basename, query) || fuzzyMatch(file.path, query))
  }

  private renderList() {
    const files = this.getFilteredFiles()
    this.listEl.empty()
    if (!files.length) {
      this.listEl.createDiv({ cls: 'mmng-batch-empty', text: strings.batchExportModal.noMatches })
    } else {
      for (const file of files) {
        const row = this.listEl.createEl('label', { cls: 'mmng-batch-item' })
        const checkbox = row.createEl('input', { type: 'checkbox' })
        checkbox.checked = this.selected.has(file.path)
        checkbox.addEventListener('change', () => {
          if (checkbox.checked) this.selected.add(file.path)
          else this.selected.delete(file.path)
          this.updateSelectionState()
        })
        const info = row.createDiv({ cls: 'mmng-batch-info' })
        info.createDiv({ text: file.basename })
        if (file.parent && file.parent.path !== '/')
          info.createDiv({ cls: 'suggestion-note', text: file.path })
      }
    }
    this.updateSelectionState()
  }

  private updateSelectionState() {
    this.countEl.setText(strings.batchExportModal.selected.replace('{count}', String(this.selected.size)))
    this.exportButton?.setDisabled(this.selected.size === 0)
  }

  onClose() {
    this.contentEl.empty()
  }
}
