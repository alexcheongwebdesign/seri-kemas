import { useId } from 'react'
import { IconMinus, IconPlus } from './Icons'

/** A number with minus and plus buttons. The value itself is announced on change. */
export function Stepper({ label, value, min, max, step = 1, onChange, format = String, hint, name }: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
  hint?: string
  name?: string
}) {
  const id = useId()
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v / step) * step)))
  return (
    <div className="stepper" role="group" aria-labelledby={`${id}-l`} aria-describedby={hint ? `${id}-h` : undefined}>
      <span id={`${id}-l`} className="stepper__label">{label}</span>
      {hint && <span id={`${id}-h`} className="stepper__hint">{hint}</span>}
      <div className="stepper__row">
        <button type="button" className="stepper__btn" onClick={() => set(value - step)} disabled={value <= min} aria-label={`Fewer: ${label.toLowerCase()}`}>
          <IconMinus size={18} />
        </button>
        <output className="stepper__value" aria-live="polite" name={name}>{format(value)}</output>
        <button type="button" className="stepper__btn" onClick={() => set(value + step)} disabled={value >= max} aria-label={`More: ${label.toLowerCase()}`}>
          <IconPlus size={18} />
        </button>
      </div>
    </div>
  )
}
