import { MAX_ZOOM } from '@shared/layout'
import type { Photo } from '@shared/types'
import { usePhotoprint } from '../state/photoprint-context'
import { Button } from './button'
import { NumberField } from './fields'
import styles from './photo-settings.module.css'

export const PhotoSettings = ({ photo, index }: { photo: Photo; index: number }) => {
  const { photos, updatePhoto, movePhoto, removePhoto } = usePhotoprint()
  const { id, name, copies, quarterTurns, zoom, panX, panY } = photo
  const isAdjusted = zoom !== 1 || panX !== 0 || panY !== 0

  return (
    <section className={styles.settings} aria-label="Selected photo">
      <h3 className={styles.name} title={name}>
        {name}
      </h3>
      <div className={styles.row}>
        <NumberField label="Copies" value={copies} min={1} max={99} onChange={(value) => updatePhoto(id, { copies: Math.round(value) })} />
        <Button onClick={() => updatePhoto(id, { quarterTurns: (quarterTurns + 1) % 4 })}>Rotate</Button>
      </div>
      <label>
        <span className={styles.label}>Zoom</span>
        <input
          type="range"
          className={styles.slider}
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          onChange={({ target }) => updatePhoto(id, { zoom: target.valueAsNumber })}
        />
      </label>
      <p className={styles.hint}>Drag the photo on the page to choose what’s visible.</p>
      <div className={styles.buttons}>
        <Button onClick={() => movePhoto(id, index - 1)} disabled={index === 0}>
          Earlier
        </Button>
        <Button onClick={() => movePhoto(id, index + 1)} disabled={index === photos.length - 1}>
          Later
        </Button>
        <Button onClick={() => updatePhoto(id, { zoom: 1, panX: 0, panY: 0 })} disabled={!isAdjusted}>
          Reset crop
        </Button>
        <Button onClick={() => removePhoto(id)}>Remove</Button>
      </div>
    </section>
  )
}
