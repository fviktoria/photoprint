import { type DragEvent, useRef, useState } from 'react'
import styles from './app.module.css'
import { Notice } from './components/notice'
import { PagePreview } from './components/page-preview'
import { PhotoPanel } from './components/photo-panel'
import { SettingsPanel } from './components/settings-panel'
import { Toolbar } from './components/toolbar'
import { usePhotoprint } from './state/photoprint-context'

const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files')

export const App = () => {
  const { dropFiles, busy } = usePhotoprint()
  const [isDropTarget, setIsDropTarget] = useState(false)
  // dragenter and dragleave also fire for every child element.
  const depth = useRef(0)

  const leave = (next: number) => {
    depth.current = next
    setIsDropTarget(next > 0)
  }

  return (
    <div
      className={styles.app}
      onDragEnter={(event) => hasFiles(event) && leave(depth.current + 1)}
      onDragLeave={(event) => hasFiles(event) && leave(depth.current - 1)}
      onDragOver={(event) => hasFiles(event) && event.preventDefault()}
      onDrop={(event) => {
        if (!hasFiles(event)) return
        event.preventDefault()
        leave(0)
        if (!busy) void dropFiles([...event.dataTransfer.files])
      }}
    >
      <Toolbar />
      <SettingsPanel />
      <PagePreview />
      <PhotoPanel />
      <Notice />
      {isDropTarget && <div className={styles.dropTarget}>Drop to add photos</div>}
    </div>
  )
}
