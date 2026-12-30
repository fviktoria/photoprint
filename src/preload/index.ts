import { contextBridge, ipcRenderer, webUtils } from 'electron'
import type { MenuCommand, PhotoprintApi } from '@shared/types'

const api: PhotoprintApi = {
  pickPhotos: () => ipcRenderer.invoke('photos:pick'),
  importFiles: (files) => ipcRenderer.invoke('photos:import', files.map((file) => webUtils.getPathForFile(file)).filter(Boolean)),
  savePdf: (job) => ipcRenderer.invoke('output:save-pdf', job),
  print: (job) => ipcRenderer.invoke('output:print', job),
  revealFile: (path) => ipcRenderer.invoke('file:reveal', path),
  onMenuCommand: (listener) => {
    const handle = (_event: unknown, command: MenuCommand) => listener(command)
    ipcRenderer.on('menu', handle)
    return () => ipcRenderer.off('menu', handle)
  },
  getOutputJob: () => ipcRenderer.invoke('output:get-job'),
  outputReady: (error) => ipcRenderer.send('output:ready', error)
}

contextBridge.exposeInMainWorld('photoprint', api)
