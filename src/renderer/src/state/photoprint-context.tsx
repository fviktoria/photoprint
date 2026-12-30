import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { getPageLayout, getPages, type PageLayout } from '@shared/layout'
import type { ImportResult, LayoutSettings, OutputResult, Photo } from '@shared/types'
import { initialState, reducer } from './reducer'
import { loadSettings, saveSettings } from './saved-settings'

export type Notice = { text: string; isError?: boolean; path?: string }
type Busy = 'import' | 'save' | 'print' | null

type PhotoprintContextValue = {
  settings: LayoutSettings
  photos: Photo[]
  selected: Photo | undefined
  layout: PageLayout
  pages: Photo[][]
  busy: Busy
  notice: Notice | null
  canOutput: boolean
  dismissNotice: () => void
  changeSettings: (changes: Partial<LayoutSettings>) => void
  updatePhoto: (id: string, changes: Partial<Photo>) => void
  selectPhoto: (id: string | null) => void
  movePhoto: (id: string, toIndex: number) => void
  removePhoto: (id: string) => void
  removeAll: () => void
  pickPhotos: () => Promise<void>
  dropFiles: (files: File[]) => Promise<void>
  savePdf: () => Promise<void>
  print: () => Promise<void>
}

const PhotoprintContext = createContext<PhotoprintContextValue | null>(null)

export const usePhotoprint = () => {
  const value = use(PhotoprintContext)
  if (!value) throw new Error('usePhotoprint needs a PhotoprintProvider')
  return value
}

const measure = async (url: string) => {
  const image = new Image()
  image.src = url
  await image.decode()
  return { width: image.naturalWidth, height: image.naturalHeight }
}

const toPhotos = async ({ photos, skipped }: ImportResult) => {
  const failed = [...skipped]
  const measured = await Promise.all(
    photos.map(async (photo): Promise<Photo | null> => {
      try {
        const size = await measure(photo.previewUrl)
        return { ...photo, ...size, copies: 1, quarterTurns: 0, panX: 0, panY: 0, zoom: 1 }
      } catch {
        failed.push(photo.name)
        return null
      }
    })
  )
  return { added: measured.filter((photo) => photo !== null), failed }
}

const toNotice = (result: OutputResult, action: string): Notice | null => {
  if (result.status === 'failed') return { text: `${action} failed. ${result.message}`, isError: true }
  if (result.status === 'done' && result.path) return { text: 'PDF saved', path: result.path }
  return null
}

export const PhotoprintProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, null, () => ({ ...initialState, settings: loadSettings() }))
  const [busy, setBusy] = useState<Busy>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const { settings, photos, selectedId } = state

  useEffect(() => saveSettings(settings), [settings])

  const layout = useMemo(() => getPageLayout(settings), [settings])
  const pages = useMemo(() => getPages(photos, layout.frames.length), [photos, layout])
  const canOutput = pages.length > 0 && !busy

  const runTask = useCallback(async (kind: Busy, task: () => Promise<Notice | null>) => {
    setBusy(kind)
    setNotice(null)
    try {
      setNotice(await task())
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : String(error), isError: true })
    } finally {
      setBusy(null)
    }
  }, [])

  const addPhotos = useCallback(
    (load: () => Promise<ImportResult>) =>
      runTask('import', async () => {
        const { added, failed } = await toPhotos(await load())
        dispatch({ type: 'add', photos: added })
        return failed.length > 0 ? { text: `Couldn’t read ${failed.join(', ')}`, isError: true } : null
      }),
    [runTask]
  )

  const value = useMemo<PhotoprintContextValue>(
    () => ({
      settings,
      photos,
      selected: photos.find(({ id }) => id === selectedId),
      layout,
      pages,
      busy,
      notice,
      canOutput,
      dismissNotice: () => setNotice(null),
      changeSettings: (changes) => dispatch({ type: 'settings', changes }),
      updatePhoto: (id, changes) => dispatch({ type: 'update', id, changes }),
      selectPhoto: (id) => dispatch({ type: 'select', id }),
      movePhoto: (id, toIndex) => dispatch({ type: 'move', id, toIndex }),
      removePhoto: (id) => dispatch({ type: 'remove', id }),
      removeAll: () => dispatch({ type: 'clear' }),
      pickPhotos: () => addPhotos(window.photoprint.pickPhotos),
      dropFiles: (files) => addPhotos(() => window.photoprint.importFiles(files)),
      savePdf: () => runTask('save', async () => toNotice(await window.photoprint.savePdf({ settings, photos }), 'Saving')),
      print: () => runTask('print', async () => toNotice(await window.photoprint.print({ settings, photos }), 'Printing'))
    }),
    [settings, photos, selectedId, layout, pages, busy, notice, canOutput, addPhotos, runTask]
  )

  useEffect(
    () =>
      window.photoprint.onMenuCommand((command) => {
        if (busy) return
        if (command === 'add') void value.pickPhotos()
        if (command === 'save' && canOutput) void value.savePdf()
        if (command === 'print' && canOutput) void value.print()
      }),
    [busy, canOutput, value]
  )

  return <PhotoprintContext value={value}>{children}</PhotoprintContext>
}
