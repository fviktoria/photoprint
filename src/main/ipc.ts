import { ipcMain, type IpcMainEvent, type IpcMainInvokeEvent } from 'electron'
import { APP_ORIGIN } from './app-scheme'

const TRUSTED_ORIGIN = process.env.ELECTRON_RENDERER_URL ? new URL(process.env.ELECTRON_RENDERER_URL).origin : APP_ORIGIN

const isTrusted = ({ senderFrame }: IpcMainEvent | IpcMainInvokeEvent) => senderFrame?.origin === TRUSTED_ORIGIN

export const handleMessage = <Args extends unknown[]>(
  channel: string,
  handler: (event: IpcMainInvokeEvent, ...args: Args) => unknown
) =>
  ipcMain.handle(channel, (event, ...args) => {
    if (!isTrusted(event)) throw new Error('Message from an unknown page')
    return handler(event, ...(args as Args))
  })

export const onMessage = <Args extends unknown[]>(
  channel: string,
  listener: (event: IpcMainEvent, ...args: Args) => void
) =>
  ipcMain.on(channel, (event, ...args) => {
    if (isTrusted(event)) listener(event, ...(args as Args))
  })
