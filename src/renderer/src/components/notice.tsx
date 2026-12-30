import { usePhotoprint } from '../state/photoprint-context'
import { Button } from './button'
import styles from './notice.module.css'

export const Notice = () => {
  const { notice, dismissNotice } = usePhotoprint()
  if (!notice) return null
  const { text, isError, path } = notice

  return (
    <div className={styles.notice} role={isError ? 'alert' : 'status'}>
      <p className={isError ? styles.error : styles.text}>{text}</p>
      {path && <Button onClick={() => void window.photoprint.revealFile(path)}>Show in Finder</Button>}
      <Button onClick={dismissNotice}>Dismiss</Button>
    </div>
  )
}
