import { ButtonComponent, Modal, SuggestModal, TFile } from 'obsidian'

import { strings } from 'src/translation'
import { leafManager } from './leaf-manager'
import views from './views'
import { hasMindmapTag, getMindmapFiles, fuzzyMatch } from './mindmap-tag'

function openMindmap(file: TFile) {
  if (views.has(file)) {
    leafManager.reveal(file)
    return
  }
  // open as a regular tab (not a split) per user preference
  leafManager.new(file, true)
}

// Picker shown by the "Open mindmap" command: notes tagged #mindmap are
// listed by default; typing searches all notes (tag not required).
type MindmapSuggestOptions = {
  placeholder?: string
  emptyState?: string
  noMatches?: string
  confirmUntagged?: boolean
  onChoose?: (file: TFile) => void
}

export class MindmapSuggestModal extends SuggestModal<TFile> {
  private mindmapFiles: TFile[]
  private allFiles: TFile[]
  private onChoose: (file: TFile) => void
  private confirmUntagged: boolean
  private emptyState: string
  private noMatches: string

  constructor(options: MindmapSuggestOptions = {}) {
    super(app)
    this.mindmapFiles = getMindmapFiles()
    this.allFiles = app.vault.getMarkdownFiles()
    this.onChoose = options.onChoose ?? openMindmap
    this.confirmUntagged = options.confirmUntagged ?? true
    this.emptyState = options.emptyState ?? strings.mindmapModal.emptyState
    this.noMatches = options.noMatches ?? strings.mindmapModal.noMatches
    this.setPlaceholder(options.placeholder ?? strings.mindmapModal.placeholder)
    this.emptyStateText = this.emptyState
  }

  getSuggestions(query: string) {
    const trimmed = query.trim()
    if (!trimmed) {
      this.emptyStateText = this.emptyState
      return this.mindmapFiles
    }
    this.emptyStateText = this.noMatches
    return this.allFiles.filter(file =>
      fuzzyMatch(file.basename, trimmed) || fuzzyMatch(file.path, trimmed))
  }

  renderSuggestion(file: TFile, el: HTMLElement) {
    el.createDiv({ text: file.basename })
    if (file.parent && file.parent.path !== '/')
      el.createDiv({ cls: 'suggestion-note', text: file.path })
  }

  onChooseSuggestion(file: TFile) {
    if (!this.confirmUntagged || hasMindmapTag(file)) {
      this.onChoose(file)
      return
    }
    new ConfirmOpenMindmapModal(file, this.onChoose).open()
  }
}

// Confirmation shown when the chosen note has no #mindmap tag.
class ConfirmOpenMindmapModal extends Modal {
  constructor(private file: TFile, private onConfirm: (file: TFile) => void) {
    super(app)
  }

  onOpen() {
    const { contentEl } = this
    contentEl.createEl('h2', {
      text: strings.mindmapModal.confirmTitle.replace('{name}', this.file.basename)
    })
    contentEl.createEl('p', { text: strings.mindmapModal.confirmBody })

    const buttonRow = contentEl.createDiv({ cls: 'modal-button-container' })
    new ButtonComponent(buttonRow)
      .setButtonText(strings.mindmapModal.openAnyway)
      .setCta()
      .onClick(() => {
        this.close()
        this.onConfirm(this.file)
      })
    new ButtonComponent(buttonRow)
      .setButtonText(strings.mindmapModal.cancel)
      .onClick(() => this.close())
  }

  onClose() {
    this.contentEl.empty()
  }
}
