import { SuggestModal, TFile } from 'obsidian'

import { strings } from 'src/translation'

const CUSTOM_FONT_EXTENSIONS = ['woff2', 'woff', 'ttf', 'otf']

function isSupportedFontFile(file: { name: string }): boolean {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  return CUSTOM_FONT_EXTENSIONS.includes(extension)
}

// Standard Obsidian suggestion modal for picking a font file in the vault.
// Fonts outside the vault must be copied into it first.
export class VaultFontSuggestModal extends SuggestModal<TFile> {
  private files: TFile[]

  constructor(private onChoose: (file: TFile) => void) {
    super(app)
    this.files = app.vault.getFiles().filter(file => isSupportedFontFile(file))
    this.setPlaceholder(strings.fontPicker.placeholder)
    this.emptyStateText = strings.fontPicker.emptyState
  }

  getSuggestions(query: string) {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return this.files
    return this.files.filter(file => file.path.toLowerCase().includes(trimmed))
  }

  renderSuggestion(file: TFile, el: HTMLElement) {
    el.createDiv({ text: file.basename })
    el.createDiv({ cls: 'suggestion-note', text: file.path })
  }

  onChooseSuggestion(file: TFile) {
    this.onChoose(file)
  }
}
