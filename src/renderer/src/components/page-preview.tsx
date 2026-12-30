import { type PointerEvent, useRef } from 'react'
import { panPhoto, type Placement } from '@shared/layout'
import type { Photo } from '@shared/types'
import { usePhotoprint } from '../state/photoprint-context'
import { Button } from './button'
import styles from './page-preview.module.css'
import { PageSheet } from './page-sheet'

type Drag = { photo: Photo; placement: Placement; startX: number; startY: number; mmPerPixel: number }

export const PagePreview = () => {
  const { layout, pages, settings, selected, busy, selectPhoto, updatePhoto, pickPhotos } = usePhotoprint()
  const drag = useRef<Drag | null>(null)

  const startDrag = (event: PointerEvent<SVGGElement>, photo: Photo, placement: Placement) => {
    if (event.button !== 0) return
    event.stopPropagation()
    selectPhoto(photo.id)
    const sheet = event.currentTarget.ownerSVGElement!
    sheet.setPointerCapture(event.pointerId)
    drag.current = {
      photo,
      placement,
      startX: event.clientX,
      startY: event.clientY,
      mmPerPixel: layout.page.width / sheet.getBoundingClientRect().width
    }
  }

  const moveDrag = (event: PointerEvent) => {
    if (!drag.current) return
    const { photo, placement, startX, startY, mmPerPixel } = drag.current
    const dx = (event.clientX - startX) * mmPerPixel
    const dy = (event.clientY - startY) * mmPerPixel
    updatePhoto(photo.id, panPhoto(photo, placement, dx, dy))
  }

  const endDrag = () => {
    drag.current = null
  }

  if (pages.length === 0) {
    const doesNotFit = layout.frames.length === 0
    return (
      <main className={styles.empty}>
        <div className={styles.blankPage} style={{ aspectRatio: `${layout.page.width} / ${layout.page.height}` }}>
          <p>{doesNotFit ? 'This print size doesn’t fit on the page' : 'Drop photos here'}</p>
          {!doesNotFit && (
            <Button variant="primary" onClick={() => void pickPhotos()} disabled={busy !== null}>
              Add photos
            </Button>
          )}
        </div>
      </main>
    )
  }

  return (
    <main className={styles.desk} onPointerDown={() => selectPhoto(null)}>
      <div className={styles.pages} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
        {pages.map((photos, index) => (
          <PageSheet
            key={index}
            layout={layout}
            photos={photos}
            settings={settings}
            source="previewUrl"
            className={styles.sheet}
            label={`Page ${index + 1} of ${pages.length}`}
            selectedId={selected?.id}
            onFramePointerDown={(event, { photo, placement }) => startDrag(event, photo, placement)}
          />
        ))}
      </div>
    </main>
  )
}
