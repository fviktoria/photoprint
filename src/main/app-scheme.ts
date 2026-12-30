import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { type CustomScheme, net, protocol } from 'electron'

const RENDERER_FOLDER = join(import.meta.dirname, '../renderer')

export const APP_URL = 'app://photoprint/index.html'

export const appScheme: CustomScheme = { scheme: 'app', privileges: { standard: true, secure: true } }

export const serveApp = () =>
  protocol.handle('app', (request) =>
    net.fetch(pathToFileURL(join(RENDERER_FOLDER, new URL(request.url).pathname)).href)
  )
