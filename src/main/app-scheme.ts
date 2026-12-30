import { isAbsolute, join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'
import { type CustomScheme, net, protocol } from 'electron'

const RENDERER_FOLDER = join(import.meta.dirname, '../renderer')
const HOST = 'photoprint'

export const APP_ORIGIN = `app://${HOST}`
export const APP_URL = `${APP_ORIGIN}/index.html`

export const appScheme: CustomScheme = { scheme: 'app', privileges: { standard: true, secure: true } }

const isInside = (folder: string, path: string) => {
  const fromFolder = relative(folder, path)
  return fromFolder !== '' && !fromFolder.startsWith('..') && !isAbsolute(fromFolder)
}

export const serveApp = () =>
  protocol.handle('app', (request) => {
    const { host, pathname } = new URL(request.url)
    const path = join(RENDERER_FOLDER, pathname)
    if (host !== HOST || !isInside(RENDERER_FOLDER, path)) return new Response(null, { status: 404 })
    return net.fetch(pathToFileURL(path).href)
  })
