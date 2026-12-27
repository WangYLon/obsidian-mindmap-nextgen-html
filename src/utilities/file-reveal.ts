import { Platform } from 'obsidian'

function electronRemote(): any {
  if (!Platform.isDesktopApp) return null
  try {
    const win = window as any
    if (win.electron?.remote) return win.electron.remote
    const electron = require('electron')
    return electron?.remote ?? null
  } catch {
    return null
  }
}

function revealAbsolutePath(fullPath: string): boolean {
  try {
    const shell = electronRemote()?.shell
    if (!shell?.showItemInFolder) return false
    shell.showItemInFolder(fullPath)
    return true
  } catch {
    return false
  }
}

export function revealVaultPath(vaultPath: string): boolean {
  if (!Platform.isDesktopApp) return false
  try {
    const adapter = app.vault.adapter as any
    if (typeof adapter.getFullPath === 'function')
      return revealAbsolutePath(adapter.getFullPath(vaultPath))
  } catch {
    // fall through to Obsidian's own reveal method
  }
  try {
    app.showInFolder(vaultPath)
    return true
  } catch {
    return false
  }
}
