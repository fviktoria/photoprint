export type PageSize = 'A4' | 'A5'
export type Orientation = 'portrait' | 'landscape'

export type LayoutSettings = {
  pageSize: PageSize
  orientation: Orientation
  mode: 'grid' | 'exact'
  rows: number
  columns: number
  photoWidth: number
  photoHeight: number
  margin: number
  gap: number
  fit: 'fill' | 'fit'
  autoTurn: boolean
  cutLines: boolean
}

export type ImportedPhoto = {
  id: string
  name: string
  previewUrl: string
  fullUrl: string
}

export type ImportResult = { photos: ImportedPhoto[]; skipped: string[] }

export type Photo = ImportedPhoto & {
  width: number
  height: number
  copies: number
  quarterTurns: number
  // Crop position along the photo's own axes, from -1 to 1, so it survives layout changes.
  panX: number
  panY: number
  zoom: number
}

export type OutputJob = { settings: LayoutSettings; photos: Photo[] }

export type OutputResult =
  | { status: 'done'; path?: string }
  | { status: 'canceled' }
  | { status: 'failed'; message: string }

export type MenuCommand = 'add' | 'save' | 'print'

export type PhotoprintApi = {
  pickPhotos: () => Promise<ImportResult>
  importFiles: (files: File[]) => Promise<ImportResult>
  savePdf: (job: OutputJob) => Promise<OutputResult>
  print: (job: OutputJob) => Promise<OutputResult>
  revealFile: (path: string) => Promise<void>
  onMenuCommand: (listener: (command: MenuCommand) => void) => () => void
  getOutputJob: () => Promise<OutputJob | null>
  outputReady: (error?: string) => void
}
