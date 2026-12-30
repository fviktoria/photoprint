import { join } from 'node:path'
import { BrowserWindow } from 'electron'
import { APP_URL } from './app-scheme'

const webPreferences = { preload: join(import.meta.dirname, '../preload/index.cjs'), sandbox: true }

const load = (window: BrowserWindow, hash = '') =>
  window.loadURL(`${process.env.ELECTRON_RENDERER_URL ?? APP_URL}#${hash}`)

const blockNavigation = (window: BrowserWindow) => {
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (event) => event.preventDefault())
}

export const createMainWindow = () => {
  const window = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 960,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 18, y: 19 },
    webPreferences
  })
  blockNavigation(window)
  void load(window)
  return window
}

export const createOutputWindow = () => {
  const window = new BrowserWindow({ show: false, webPreferences })
  blockNavigation(window)
  return { window, load: () => load(window, 'output') }
}
