import { type ReactNode, useId, useState } from 'react'
import { clamp } from '@shared/layout'
import styles from './fields.module.css'

type Option<T> = { value: T; label: string }

type ChoiceProps<T> = {
  label: string
  value: T | null
  options: Option<T>[]
  onChange: (value: T) => void
}

export const Choice = <T extends string | number>({ label, value, options, onChange }: ChoiceProps<T>) => {
  const name = useId()
  return (
    <fieldset>
      <legend className={styles.label}>{label}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              name={name}
              className={styles.radio}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

type NumberFieldProps = {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
}

export const NumberField = ({ label, value, min, max, step = 1, unit, onChange }: NumberFieldProps) => {
  // Keeps half-typed values such as "" or "1." out of the layout.
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <label className={styles.number}>
      <span className={styles.label}>{label}</span>
      <span className={styles.inputRow}>
        <input
          type="number"
          className={styles.input}
          value={draft ?? value}
          min={min}
          max={max}
          step={step}
          onChange={({ target }) => {
            setDraft(target.value)
            const next = target.valueAsNumber
            if (next >= min && next <= max) onChange(next)
          }}
          onBlur={({ target }) => {
            if (!Number.isNaN(target.valueAsNumber)) onChange(clamp(target.valueAsNumber, min, max))
            setDraft(null)
          }}
        />
        {unit && <span className={styles.unit}>{unit}</span>}
      </span>
    </label>
  )
}

type CheckboxProps = { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode }

export const Checkbox = ({ checked, onChange, children }: CheckboxProps) => (
  <label className={styles.checkbox}>
    <input type="checkbox" checked={checked} onChange={({ target }) => onChange(target.checked)} />
    {children}
  </label>
)
