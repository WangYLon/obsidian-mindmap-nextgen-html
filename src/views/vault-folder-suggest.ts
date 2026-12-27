import { SuggestModal, TFolder } from 'obsidian'

import { strings } from 'src/translation'

// Obsidian-style picker for choosing a folder in the vault.
export class VaultFolderSuggestModal extends SuggestModal<TFolder> {
  private folders: TFolder[]

  constructor(private onChoose: (folder: TFolder) => void) {
    super(app)
    this.folders = app.vault.getAllLoadedFiles()
      .filter((file): file is TFolder => file instanceof TFolder)
      .sort((a, b) => a.path.localeCompare(b.path))
    this.setPlaceholder(strings.folderPicker.placeholder)
    this.emptyStateText = strings.folderPicker.emptyState
  }

  getSuggestions(query: string) {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return this.folders
    return this.folders.filter(folder => folder.path.toLowerCase().includes(trimmed))
  }

  renderSuggestion(folder: TFolder, el: HTMLElement) {
    el.createDiv({ text: folder.path || '/' })
  }

  onChooseSuggestion(folder: TFolder) {
    this.onChoose(folder)
  }
}
