import { useState } from 'react'
import { usePhotoprint } from '../state/photoprint-context'
import { Checkbox, Choice, NumberField } from './fields'
import styles from './settings-panel.module.css'

const GRIDS: Record<number, [short: number, long: number]> = {
  1: [1, 1],
  2: [1, 2],
  4: [2, 2],
  6: [2, 3],
  9: [3, 3]
}

const PRINT_SIZES = [
  { label: '9 × 13', width: 90, height: 130 },
  { label: '10 × 15', width: 100, height: 150 },
  { label: '13 × 18', width: 130, height: 180 },
  { label: 'Passport', width: 35, height: 45 },
  { label: 'Mini', width: 54, height: 86 }
]

const CUSTOM = 'custom'

export const SettingsPanel = () => {
  const { settings, layout, changeSettings } = usePhotoprint()
  const { mode, orientation, rows, columns, photoWidth, photoHeight } = settings
  const isPortrait = orientation === 'portrait'

  const gridPreset = Object.keys(GRIDS).find((key) => {
    const [short, long] = GRIDS[Number(key)]
    return isPortrait ? columns === short && rows === long : rows === short && columns === long
  })
  const sizePreset = PRINT_SIZES.find(({ width, height }) => width === photoWidth && height === photoHeight)?.label

  const [wantsCustomGrid, setWantsCustomGrid] = useState(false)
  const [wantsCustomSize, setWantsCustomSize] = useState(false)
  const showCustomGrid = wantsCustomGrid || !gridPreset
  const showCustomSize = wantsCustomSize || !sizePreset

  const pickGrid = (key: string) => {
    setWantsCustomGrid(key === CUSTOM)
    if (key === CUSTOM) return
    const [short, long] = GRIDS[Number(key)]
    changeSettings(isPortrait ? { columns: short, rows: long } : { columns: long, rows: short })
  }

  const pickSize = (label: string) => {
    setWantsCustomSize(label === CUSTOM)
    const size = PRINT_SIZES.find((option) => option.label === label)
    if (size) changeSettings({ photoWidth: size.width, photoHeight: size.height })
  }

  return (
    <aside className={styles.panel} aria-label="Layout">
      <section className={styles.section}>
        <Choice
          label="Page size"
          value={settings.pageSize}
          options={[
            { value: 'A4', label: 'A4' },
            { value: 'A5', label: 'A5' }
          ]}
          onChange={(pageSize) => changeSettings({ pageSize })}
        />
        <Choice
          label="Orientation"
          value={orientation}
          options={[
            { value: 'portrait', label: 'Portrait' },
            { value: 'landscape', label: 'Landscape' }
          ]}
          onChange={(next) => next !== orientation && changeSettings({ orientation: next, rows: columns, columns: rows })}
        />
      </section>

      <section className={styles.section}>
        <Choice
          label="Arrange by"
          value={mode}
          options={[
            { value: 'grid', label: 'Grid' },
            { value: 'exact', label: 'Print size' }
          ]}
          onChange={(next) => changeSettings({ mode: next })}
        />

        {mode === 'grid' && (
          <>
            <Choice
              label="Photos per page"
              value={showCustomGrid ? CUSTOM : (gridPreset ?? null)}
              options={[
                ...Object.keys(GRIDS).map((key) => ({ value: key, label: key })),
                { value: CUSTOM, label: 'Custom' }
              ]}
              onChange={pickGrid}
            />
            {showCustomGrid && (
              <div className={styles.row}>
                <NumberField label="Columns" value={columns} min={1} max={10} onChange={(value) => changeSettings({ columns: Math.round(value) })} />
                <NumberField label="Rows" value={rows} min={1} max={10} onChange={(value) => changeSettings({ rows: Math.round(value) })} />
              </div>
            )}
          </>
        )}

        {mode === 'exact' && (
          <>
            <Choice
              label="Print size in cm"
              value={showCustomSize ? CUSTOM : (sizePreset ?? null)}
              options={[
                ...PRINT_SIZES.map(({ label }) => ({ value: label, label })),
                { value: CUSTOM, label: 'Custom' }
              ]}
              onChange={pickSize}
            />
            {showCustomSize && (
              <div className={styles.row}>
                <NumberField label="Width" unit="cm" value={photoWidth / 10} min={1} max={29} step={0.1} onChange={(value) => changeSettings({ photoWidth: Math.round(value * 100) / 10 })} />
                <NumberField label="Height" unit="cm" value={photoHeight / 10} min={1} max={29} step={0.1} onChange={(value) => changeSettings({ photoHeight: Math.round(value * 100) / 10 })} />
              </div>
            )}
          </>
        )}

        {layout.frames.length > 0 ? (
          <p className={styles.hint}>
            {layout.frames.length} per page, each {(layout.frames[0].width / 10).toFixed(1)} × {(layout.frames[0].height / 10).toFixed(1)} cm
          </p>
        ) : (
          <p className={styles.warning} role="alert">
            This doesn’t fit on {settings.pageSize}. Choose a smaller size, a larger page or a narrower margin.
          </p>
        )}
      </section>

      <section className={styles.section}>
        <div className={styles.row}>
          <NumberField label="Margin" unit="mm" value={settings.margin} min={0} max={50} onChange={(margin) => changeSettings({ margin })} />
          <NumberField label="Gap" unit="mm" value={settings.gap} min={0} max={30} onChange={(gap) => changeSettings({ gap })} />
        </div>
        {settings.margin < 5 && <p className={styles.hint}>Most printers leave about 5 mm at the edge blank.</p>}
      </section>

      <section className={styles.section}>
        <Choice
          label="Photo in frame"
          value={settings.fit}
          options={[
            { value: 'fill', label: 'Fill (crop)' },
            { value: 'fit', label: 'Fit (whole photo)' }
          ]}
          onChange={(fit) => changeSettings({ fit })}
        />
        <Checkbox checked={settings.autoTurn} onChange={(autoTurn) => changeSettings({ autoTurn })}>
          Turn photos to match frames
        </Checkbox>
        <Checkbox checked={settings.cutLines} onChange={(cutLines) => changeSettings({ cutLines })}>
          Print cut lines
        </Checkbox>
      </section>
    </aside>
  )
}
