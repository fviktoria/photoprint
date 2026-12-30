import { app, BrowserWindow, dialog, ipcMain, protocol, shell } from 'electron'
import type { OutputJob } from '@shared/types'
import { appScheme, serveApp } from './app-scheme'
import { createMenu } from './menu'
import { printPages, registerOutputHandlers, savePdf } from './output'
import {
  deleteAbandonedCopies,
  deletePhotoCopies,
  importPhotos,
  PHOTO_EXTENSIONS,
  photoScheme,
  servePhotos
} from './photo-store'
import { createMainWindow } from './windows'

let mainWindow: BrowserWindow | undefined

const openMainWindow = () => {
  mainWindow = createMainWindow()
  mainWindow.on('closed', () => (mainWindow = undefined))
}

const registerHandlers = () => {
  ipcMain.handle('photos:pick', async () => {
    if (!mainWindow) return { photos: [], skipped: [] }
    const { filePaths } = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Photos', extensions: PHOTO_EXTENSIONS }]
    })
    return importPhotos(filePaths)
  })
  ipcMain.handle('photos:import', (_event, paths: string[]) => importPhotos(paths))
  ipcMain.handle('output:save-pdf', (_event, job: OutputJob) =>
    mainWindow ? savePdf(mainWindow, job) : { status: 'canceled' }
  )
  ipcMain.handle('output:print', (_event, job: OutputJob) => printPages(job))
  ipcMain.handle('file:reveal', (_event, path: string) => shell.showItemInFolder(path))
  registerOutputHandlers()
}

protocol.registerSchemesAsPrivileged([appScheme, photoScheme])

void app.whenReady().then(() => {
  serveApp()
  servePhotos()
  deleteAbandonedCopies().catch(console.error)
  registerHandlers()
  createMenu(() => mainWindow)
  openMainWindow()
})

// The photo list lives in the window, so there is nothing to come back to once it is closed.
app.on('window-all-closed', () => app.quit())
app.on('will-quit', deletePhotoCopies)
