import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'

/** Pill switch with a sliding thumb. Works as tabs (with panelId) or as a toggle group. */
export function Switch<T extends string>({ options, value, onChange, label, idBase, asTabs = true }: {
  options: { id: T; label: string }[]
  value: T
  onChange: (v: T) => void
  label: string
  idBase: string
  asTabs?: boolean
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(null)
  const i = Math.max(0, options.findIndex((o) => o.id === value))
  useLayoutEffect(() => {
    const el = refs.current[i]
    if (el) setThumb({ left: el.offsetLeft, width: el.offsetWidth })
  }, [i, options.length])
  const onKey = (e: KeyboardEvent, idx: number) => {
    let n = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (idx + 1) % options.length
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (idx - 1 + options.length) % options.length
    if (e.key === 'Home') n = 0
    if (e.key === 'End') n = options.length - 1
    if (n >= 0) { e.preventDefault(); onChange(options[n].id); refs.current[n]?.focus() }
  }
  return (
    <div className="switch" role={asTabs ? 'tablist' : 'group'} aria-label={label}>
      {thumb && <span className="switch__thumb" style={{ left: thumb.left, width: thumb.width }} aria-hidden="true" />}
      {options.map((o, idx) => (
        <button key={o.id} ref={(el) => { refs.current[idx] = el }} type="button"
          id={`${idBase}-tab-${o.id}`}
          {...(asTabs
            ? { role: 'tab', 'aria-selected': value === o.id, 'aria-controls': `${idBase}-panel`, tabIndex: value === o.id ? 0 : -1, onKeyDown: (e: KeyboardEvent) => onKey(e, idx) }
            : { 'aria-pressed': value === o.id })}
          onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
