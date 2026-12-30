import { type DragEvent, useState } from 'react'
import { usePhotoprint } from '../state/photoprint-context'
import { Button } from './button'
import styles from './photo-panel.module.css'
import { PhotoSettings } from './photo-settings'

const DRAG_TYPE = 'application/x-photoprint-photo'

export const PhotoPanel = () => {
  const { photos, selected, selectPhoto, movePhoto, removePhoto, removeAll } = usePhotoprint()
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)

  const endDrag = () => {
    setDraggedId(null)
    setOverId(null)
  }

  const isPhotoDrag = (event: DragEvent) => event.dataTransfer.types.includes(DRAG_TYPE)

  return (
    <aside className={styles.panel} aria-label="Photos">
      <div className={styles.heading}>
        <h2>Photos</h2>
        {photos.length > 0 && <Button onClick={removeAll}>Remove all</Button>}
      </div>

      {photos.length === 0 && <p className={styles.hint}>Photos you add appear here. Drag them to change their order.</p>}

      <ol className={styles.list}>
        {photos.map((photo, index) => (
          <li
            key={photo.id}
            draggable
            className={styles.item}
            data-over={photo.id === overId && photo.id !== draggedId}
            data-dragged={photo.id === draggedId}
            onDragStart={(event) => {
              event.dataTransfer.setData(DRAG_TYPE, photo.id)
              event.dataTransfer.effectAllowed = 'move'
              setDraggedId(photo.id)
            }}
            onDragOver={(event) => {
              if (!isPhotoDrag(event)) return
              event.preventDefault()
              setOverId(photo.id)
            }}
            onDrop={(event) => {
              if (!isPhotoDrag(event)) return
              event.preventDefault()
              movePhoto(event.dataTransfer.getData(DRAG_TYPE), index)
              endDrag()
            }}
            onDragEnd={endDrag}
          >
            <button
              type="button"
              className={styles.thumbnail}
              aria-pressed={photo.id === selected?.id}
              aria-label={photo.name}
              title={photo.name}
              onClick={() => selectPhoto(photo.id)}
              onKeyDown={({ key }) => (key === 'Backspace' || key === 'Delete') && removePhoto(photo.id)}
            >
              <img src={photo.previewUrl} alt="" draggable={false} loading="lazy" decoding="async" />
            </button>
            {photo.copies > 1 && <span className={styles.copies}>× {photo.copies}</span>}
          </li>
        ))}
      </ol>

      {selected && <PhotoSettings key={selected.id} photo={selected} index={photos.indexOf(selected)} />}
    </aside>
  )
}
