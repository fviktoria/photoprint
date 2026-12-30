import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { rmSync } from 'node:fs'
import { copyFile, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, extname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { type CustomScheme, net, protocol } from 'electron'
import type { ImportedPhoto, ImportResult } from '@shared/types'
import { readOrientation, stripMetadata } from './jpeg-metadata'

const run = promisify(execFile)

export const PHOTO_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'tif', 'tiff']

const FULL_SIZE = 3500
const PREVIEW_SIZE = 1400
const PARALLEL_IMPORTS = 4
const FOLDER_PREFIX = 'photoprint-'

let folder: Promise<string> | undefined
let folderPath: string | undefined

const getFolder = () => {
  folder ??= mkdtemp(join(tmpdir(), `${FOLDER_PREFIX}${process.pid}-`)).then((path) => (folderPath = path))
  return folder
}

export const photoScheme: CustomScheme = { scheme: 'photo', privileges: { standard: true, secure: true } }

export const servePhotos = () =>
  protocol.handle('photo', async (request) => {
    const name = basename(new URL(request.url).pathname)
    return net.fetch(pathToFileURL(join(await getFolder(), name)).href)
  })

export const deletePhotoCopies = () => {
  if (folderPath) rmSync(folderPath, { recursive: true, force: true })
}

const isRunning = (pid: number) => {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'EPERM'
  }
}

export const deleteAbandonedCopies = async () => {
  const names = await readdir(tmpdir())
  const abandoned = names.filter((name) => {
    const pid = name.match(new RegExp(`^${FOLDER_PREFIX}(\\d+)-`))?.[1]
    return pid !== undefined && !isRunning(Number(pid))
  })
  await Promise.all(abandoned.map((name) => rm(join(tmpdir(), name), { recursive: true, force: true })))
}

const readInfo = async (path: string) => {
  const { stdout } = await run('/usr/bin/sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', '-g', 'hasAlpha', '-g', 'format', path])
  const read = (key: string) => stdout.match(new RegExp(`${key}: (.+)`))?.[1]
  const longSide = Math.max(Number(read('pixelWidth')), Number(read('pixelHeight')))
  if (!longSide) throw new Error('Not a readable image')
  return { longSide, hasAlpha: read('hasAlpha') === 'yes', format: read('format') }
}

const convert = (from: string, to: string, format: string, longSide: number, maxSize: number, rotation = 0) => {
  // sips -Z also enlarges, so only pass it when the photo is too big.
  const resize = longSide > maxSize ? ['-Z', String(maxSize)] : []
  const quality = format === 'jpeg' ? ['-s', 'formatOptions', '92'] : []
  const rotate = rotation ? ['-r', String(rotation)] : []
  return run('/usr/bin/sips', ['-s', 'format', format, ...quality, ...rotate, ...resize, from, '--out', to])
}

const ROTATION_BY_ORIENTATION: Record<number, number> = { 3: 180, 6: 90, 8: 270 }

// Chromium copies a JPEG into the PDF byte for byte, including its hidden data. If it has a rotation tag,
// it is saved uncompressed at about ten times the size instead, so turn the pixels themselves.
// Mirrored photos are rare and keep their tag.
const cleanJpeg = async (original: string, full: string, longSide: number) => {
  const orientation = readOrientation(await readFile(full))
  const rotation = ROTATION_BY_ORIENTATION[orientation]
  if (rotation) await convert(original, full, 'jpeg', longSide, FULL_SIZE, rotation)
  await writeFile(full, stripMetadata(await readFile(full), rotation ? 1 : orientation))
}

const importPhoto = async (path: string): Promise<ImportedPhoto> => {
  if (!PHOTO_EXTENSIONS.includes(extname(path).slice(1).toLowerCase())) throw new Error('Unsupported format')

  const { longSide, hasAlpha, format } = await readInfo(path)
  const target = hasAlpha ? 'png' : 'jpeg'
  const id = randomUUID()
  const full = `${id}-full.${target}`
  const preview = `${id}-preview.${target}`
  const directory = await getFolder()

  if (format === target && longSide <= FULL_SIZE) await copyFile(path, join(directory, full))
  else await convert(path, join(directory, full), target, longSide, FULL_SIZE)
  if (target === 'jpeg') await cleanJpeg(path, join(directory, full), longSide)
  await convert(join(directory, full), join(directory, preview), target, Math.min(longSide, FULL_SIZE), PREVIEW_SIZE)

  return { id, name: basename(path), previewUrl: `photo://copies/${preview}`, fullUrl: `photo://copies/${full}` }
}

export const importPhotos = async (paths: string[]): Promise<ImportResult> => {
  const results: (ImportedPhoto | null)[] = Array(paths.length).fill(null)
  let next = 0
  const work = async () => {
    while (next < paths.length) {
      const index = next++
      results[index] = await importPhoto(paths[index]).catch(() => null)
    }
  }
  await Promise.all(Array.from({ length: PARALLEL_IMPORTS }, work))
  return {
    photos: results.filter((photo) => photo !== null),
    skipped: paths.filter((_, index) => !results[index]).map((path) => basename(path))
  }
}
