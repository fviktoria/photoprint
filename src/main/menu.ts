import { type BrowserWindow, Menu } from 'electron'
import type { MenuCommand } from '@shared/types'

export const createMenu = (getWindow: () => BrowserWindow | undefined) => {
  const send = (command: MenuCommand) => () => getWindow()?.webContents.send('menu', command)

  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      { role: 'appMenu' },
      {
        label: 'File',
        submenu: [
          { label: 'Add Photos…', accelerator: 'Cmd+O', click: send('add') },
          { type: 'separator' },
          { label: 'Save as PDF…', accelerator: 'Cmd+S', click: send('save') },
          { label: 'Print…', accelerator: 'Cmd+P', click: send('print') },
          { type: 'separator' },
          { role: 'close' }
        ]
      },
      { role: 'editMenu' },
      { label: 'View', submenu: [{ role: 'togglefullscreen' }, { role: 'toggleDevTools' }] },
      { role: 'windowMenu' }
    ])
  )
}
