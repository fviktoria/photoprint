const APP0 = 0xe0
const APP1 = 0xe1
const APP2 = 0xe2
const APP14 = 0xee
const APP15 = 0xef
const COMMENT = 0xfe
const START_OF_SCAN = 0xda
const END_OF_IMAGE = 0xd9
const ORIENTATION_TAG = 0x0112
const EXIF_HEADER = 'Exif\0\0'
const ICC_HEADER = 'ICC_PROFILE\0'

type Segment = { marker: number; start: number; end: number }

const isImageData = (next: number) => next === 0 || (next >= 0xd0 && next <= 0xd7)

const findScanEnd = (jpeg: Buffer, from: number) => {
  let at = jpeg.indexOf(0xff, from)
  while (at !== -1 && at + 1 < jpeg.length && isImageData(jpeg[at + 1])) at = jpeg.indexOf(0xff, at + 2)
  return at === -1 ? jpeg.length : at
}

const readSegments = (jpeg: Buffer): Segment[] => {
  const segments: Segment[] = []
  let at = 2
  while (at + 4 <= jpeg.length) {
    if (jpeg[at] !== 0xff) throw new Error('Damaged JPEG')
    const marker = jpeg[at + 1]
    if (marker === 0xff) {
      at += 1
      continue
    }
    if (marker === END_OF_IMAGE) break
    const headerEnd = at + 2 + jpeg.readUInt16BE(at + 2)
    const end = marker === START_OF_SCAN ? findScanEnd(jpeg, headerEnd) : headerEnd
    segments.push({ marker, start: at, end })
    at = end
  }
  return segments
}

const hasHeader = (jpeg: Buffer, { start }: Segment, header: string) =>
  jpeg.toString('latin1', start + 4, start + 4 + header.length) === header

const readTiffOrientation = (tiff: Buffer) => {
  const isLittleEndian = tiff.toString('latin1', 0, 2) === 'II'
  const read16 = (at: number) => (isLittleEndian ? tiff.readUInt16LE(at) : tiff.readUInt16BE(at))
  const directory = isLittleEndian ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4)
  const entries = Array.from({ length: read16(directory) }, (_, index) => directory + 2 + index * 12)
  const entry = entries.find((at) => read16(at) === ORIENTATION_TAG)
  return entry === undefined ? 1 : read16(entry + 8)
}

export const readOrientation = (jpeg: Buffer) => {
  try {
    const exif = readSegments(jpeg).find((segment) => segment.marker === APP1 && hasHeader(jpeg, segment, EXIF_HEADER))
    return exif ? readTiffOrientation(jpeg.subarray(exif.start + 4 + EXIF_HEADER.length, exif.end)) : 1
  } catch {
    return 1
  }
}

const createOrientationSegment = (orientation: number) => {
  const tiff = Buffer.alloc(26)
  tiff.write('MM\0*', 0, 'latin1')
  tiff.writeUInt32BE(8, 4)
  tiff.writeUInt16BE(1, 8)
  tiff.writeUInt16BE(ORIENTATION_TAG, 10)
  tiff.writeUInt16BE(3, 12)
  tiff.writeUInt32BE(1, 14)
  tiff.writeUInt16BE(orientation, 18)
  const header = Buffer.from([0xff, APP1, 0, 2 + EXIF_HEADER.length + tiff.length])
  return Buffer.concat([header, Buffer.from(EXIF_HEADER, 'latin1'), tiff])
}

// Keeps only what is needed to draw the photo with the right colours. Dropping everything else, including
// data after the end of the image, removes location, camera details, embedded thumbnails and live photo videos.
const isNeeded = (jpeg: Buffer, segment: Segment) => {
  const { marker } = segment
  if (marker === COMMENT) return false
  if (marker < APP0 || marker > APP15) return true
  return marker === APP0 || marker === APP14 || (marker === APP2 && hasHeader(jpeg, segment, ICC_HEADER))
}

export const stripMetadata = (jpeg: Buffer, orientation: number) =>
  Buffer.concat([
    jpeg.subarray(0, 2),
    ...(orientation === 1 ? [] : [createOrientationSegment(orientation)]),
    ...readSegments(jpeg)
      .filter((segment) => isNeeded(jpeg, segment))
      .map(({ start, end }) => jpeg.subarray(start, end)),
    Buffer.from([0xff, END_OF_IMAGE])
  ])
