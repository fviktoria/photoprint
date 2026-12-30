import { useEffect, useMemo, useRef, useState } from 'react'
import { getPageLayout, getPages } from '@shared/layout'
import type { OutputJob } from '@shared/types'
import styles from './output-pages.module.css'
import { PageSheet } from './page-sheet'

export const OutputPages = () => {
  const [job, setJob] = useState<OutputJob | null>(null)
  const loaded = useRef(0)

  useEffect(() => {
    void window.photoprint.getOutputJob().then(setJob)
  }, [])

  const layout = useMemo(() => job && getPageLayout(job.settings), [job])
  const pages = useMemo(() => (job && layout ? getPages(job.photos, layout.frames.length) : []), [job, layout])

  if (!job || !layout) return null
  const { width, height } = layout.page
  const total = pages.flat().length

  const countLoaded = () => {
    loaded.current += 1
    if (loaded.current === total) window.photoprint.outputReady()
  }

  return (
    <>
      <style>{`@page { size: ${width}mm ${height}mm; margin: 0 }`}</style>
      {pages.map((photos, index) => (
        <div key={index} className={styles.page} style={{ width: `${width}mm`, height: `${height}mm` }}>
          <PageSheet
            layout={layout}
            photos={photos}
            settings={job.settings}
            source="fullUrl"
            className={styles.sheet}
            onImageLoad={countLoaded}
            onImageError={() => window.photoprint.outputReady('A photo could not be loaded.')}
          />
        </div>
      ))}
    </>
  )
}
