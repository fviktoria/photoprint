import type { LayoutSettings, Photo } from './types'

export type Size = { width: number; height: number }
export type Frame = Size & { x: number; y: number }
export type PageLayout = { page: Size; frames: Frame[] }

export type Placement = Size & {
  centerX: number
  centerY: number
  angle: number
  slackX: number
  slackY: number
}

const PAGE_SIZES = {
  A4: { width: 210, height: 297 },
  A5: { width: 148, height: 210 }
}

export const MAX_ZOOM = 5

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const getPageSize = ({ pageSize, orientation }: Pick<LayoutSettings, 'pageSize' | 'orientation'>): Size => {
  const { width, height } = PAGE_SIZES[pageSize]
  return orientation === 'portrait' ? { width, height } : { width: height, height: width }
}

const countThatFit = (available: number, size: number, gap: number) =>
  Math.max(0, Math.floor((available + gap) / (size + gap) + 1e-6))

const buildFrames = (page: Size, frame: Size, columns: number, rows: number, gap: number): Frame[] => {
  const left = (page.width - columns * frame.width - (columns - 1) * gap) / 2
  const top = (page.height - rows * frame.height - (rows - 1) * gap) / 2
  return Array.from({ length: rows * columns }, (_, index) => ({
    ...frame,
    x: left + (index % columns) * (frame.width + gap),
    y: top + Math.floor(index / columns) * (frame.height + gap)
  }))
}

export const getPageLayout = (settings: LayoutSettings): PageLayout => {
  const page = getPageSize(settings)
  const { margin, gap, rows, columns } = settings
  const width = page.width - 2 * margin
  const height = page.height - 2 * margin

  if (settings.mode === 'grid') {
    const frame = {
      width: (width - (columns - 1) * gap) / columns,
      height: (height - (rows - 1) * gap) / rows
    }
    const fits = frame.width > 0 && frame.height > 0
    return { page, frames: fits ? buildFrames(page, frame, columns, rows, gap) : [] }
  }

  const upright = { width: settings.photoWidth, height: settings.photoHeight }
  const sideways = { width: upright.height, height: upright.width }
  const [best] = [upright, sideways]
    .map((frame) => ({
      frame,
      columns: countThatFit(width, frame.width, gap),
      rows: countThatFit(height, frame.height, gap)
    }))
    .sort((a, b) => b.columns * b.rows - a.columns * a.rows)
  return { page, frames: buildFrames(page, best.frame, best.columns, best.rows, gap) }
}

export const getPages = (photos: Photo[], perPage: number): Photo[][] => {
  if (perPage === 0) return []
  const all = photos.flatMap((photo) => Array.from({ length: photo.copies }, () => photo))
  return Array.from({ length: Math.ceil(all.length / perPage) }, (_, index) =>
    all.slice(index * perPage, (index + 1) * perPage)
  )
}

const getTurns = (photo: Photo, frame: Size, autoTurn: boolean) => {
  // Based on the unrotated photo, so that every manual rotation visibly turns it by 90 degrees.
  const mismatch = (photo.width - photo.height) * (frame.width - frame.height) < 0
  return (photo.quarterTurns + (autoTurn && mismatch ? 1 : 0)) % 4
}

const toFrameAxes = (x: number, y: number, turns: number): [number, number] =>
  (
    [
      [x, y],
      [-y, x],
      [-x, -y],
      [y, -x]
    ] as [number, number][]
  )[turns]

export const placePhoto = (photo: Photo, frame: Frame, settings: Pick<LayoutSettings, 'fit' | 'autoTurn'>): Placement => {
  const turns = getTurns(photo, frame, settings.autoTurn)
  const isSideways = turns % 2 === 1
  const turned = {
    width: isSideways ? photo.height : photo.width,
    height: isSideways ? photo.width : photo.height
  }
  const ratios = [frame.width / turned.width, frame.height / turned.height]
  const scale = (settings.fit === 'fill' ? Math.max(...ratios) : Math.min(...ratios)) * photo.zoom
  const slackX = Math.max(0, (turned.width * scale - frame.width) / 2)
  const slackY = Math.max(0, (turned.height * scale - frame.height) / 2)
  const [panX, panY] = toFrameAxes(photo.panX, photo.panY, turns)

  return {
    width: photo.width * scale,
    height: photo.height * scale,
    centerX: frame.x + frame.width / 2 + panX * slackX,
    centerY: frame.y + frame.height / 2 + panY * slackY,
    angle: turns * 90,
    slackX,
    slackY
  }
}

export const panPhoto = (photo: Photo, placement: Placement, dx: number, dy: number): Pick<Photo, 'panX' | 'panY'> => {
  const turns = placement.angle / 90
  const [x, y] = toFrameAxes(photo.panX, photo.panY, turns)
  const movedX = placement.slackX > 0 ? clamp(x + dx / placement.slackX, -1, 1) : x
  const movedY = placement.slackY > 0 ? clamp(y + dy / placement.slackY, -1, 1) : y
  const [panX, panY] = toFrameAxes(movedX, movedY, (4 - turns) % 4)
  return { panX, panY }
}
