import { usePhotoprint } from '../state/photoprint-context'
import { Button } from './button'
import styles from './toolbar.module.css'

const count = (amount: number, noun: string) => `${amount} ${noun}${amount === 1 ? '' : 's'}`

export const Toolbar = () => {
  const { photos, pages, busy, canOutput, pickPhotos, savePdf, print } = usePhotoprint()
  const prints = photos.reduce((sum, { copies }) => sum + copies, 0)

  return (
    <header className={styles.toolbar}>
      <h1 className={styles.title}>Photoprint</h1>
      <p className={styles.summary} role="status">
        {busy === 'import' && 'Adding photos…'}
        {busy === 'save' && 'Saving PDF…'}
        {busy === 'print' && 'Preparing to print…'}
        {!busy && prints > 0 && `${count(prints, 'photo')} on ${count(pages.length, 'page')}`}
      </p>
      <Button onClick={() => void pickPhotos()} disabled={busy !== null}>
        Add photos
      </Button>
      <Button onClick={() => void print()} disabled={!canOutput}>
        Print
      </Button>
      <Button variant="primary" onClick={() => void savePdf()} disabled={!canOutput}>
        Save as PDF
      </Button>
    </header>
  )
}
