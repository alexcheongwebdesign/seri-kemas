import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { site } from '../config/site'
import { addDays, ymd } from '../lib/delivery'
import { IconLeft, IconRight } from './Icons'

const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
const weekdays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

/**
 * A month grid for picking a preferred date. Arrow keys move by day and week,
 * Page Up and Page Down change month, Enter or Space picks. Dates before
 * `min` and after `max` cannot be chosen.
 */
export function Calendar({ value, onChange, min, max, label, invalid, describedBy, name = 'date' }: {
  value: string
  onChange: (v: string) => void
  min: string
  max: string
  label: string
  invalid?: boolean
  describedBy?: string
  name?: string
}) {
  const minD = parse(min), maxD = parse(max)
  const start = value ? parse(value) : minD
  const [view, setView] = useState(new Date(start.getFullYear(), start.getMonth(), 1))
  const [focus, setFocus] = useState(value || min)
  const grid = useRef<HTMLDivElement>(null)
  const wantFocus = useRef(false)

  useEffect(() => {
    if (!wantFocus.current) return
    wantFocus.current = false
    grid.current?.querySelector<HTMLButtonElement>(`[data-date="${focus}"]`)?.focus()
  }, [focus, view])

  const first = new Date(view.getFullYear(), view.getMonth(), 1)
  const lead = (first.getDay() + 6) % 7
  const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1))]
  while (cells.length % 7) cells.push(null)

  const canPrev = new Date(view.getFullYear(), view.getMonth(), 0) >= minD
  const canNext = new Date(view.getFullYear(), view.getMonth() + 1, 1) <= maxD
  const shift = (n: number) => setView((v) => new Date(v.getFullYear(), v.getMonth() + n, 1))

  const move = (d: Date) => {
    const c = d < minD ? minD : d > maxD ? maxD : d
    wantFocus.current = true
    setFocus(ymd(c))
    if (c.getMonth() !== view.getMonth() || c.getFullYear() !== view.getFullYear()) setView(new Date(c.getFullYear(), c.getMonth(), 1))
  }
  const onKey = (e: KeyboardEvent, d: Date) => {
    const map: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }
    if (e.key in map) { e.preventDefault(); move(addDays(d, map[e.key])) }
    else if (e.key === 'PageDown') { e.preventDefault(); move(new Date(d.getFullYear(), d.getMonth() + 1, d.getDate())) }
    else if (e.key === 'PageUp') { e.preventDefault(); move(new Date(d.getFullYear(), d.getMonth() - 1, d.getDate())) }
    else if (e.key === 'Home') { e.preventDefault(); move(addDays(d, -((d.getDay() + 6) % 7))) }
    else if (e.key === 'End') { e.preventDefault(); move(addDays(d, 6 - ((d.getDay() + 6) % 7))) }
  }

  const monthName = view.toLocaleDateString(site.locale, { month: 'long', year: 'numeric' })
  const focusInView = cells.some((c) => c && ymd(c) === focus)
  const fallbackFocus = cells.find((c) => c && c >= minD && c <= maxD)

  return (
    <div className={`cal ${invalid ? 'is-invalid' : ''}`} role="group" aria-label={label} aria-describedby={describedBy}>
      <div className="cal__head">
        <button type="button" className="cal__nav" onClick={() => shift(-1)} disabled={!canPrev}><IconLeft size={18} /><span className="visually-hidden">Previous month</span></button>
        <p className="cal__month" aria-live="polite">{monthName}</p>
        <button type="button" className="cal__nav" onClick={() => shift(1)} disabled={!canNext}><IconRight size={18} /><span className="visually-hidden">Next month</span></button>
      </div>
      <div className="cal__grid" ref={grid} role="grid" aria-label={monthName}>
        <div role="row" className="cal__row">
          {weekdays.map((w) => <span key={w} role="columnheader" className="cal__dow"><abbr title={w}>{w}</abbr></span>)}
        </div>
        {Array.from({ length: cells.length / 7 }, (_, r) => (
          <div role="row" className="cal__row" key={r}>
            {cells.slice(r * 7, r * 7 + 7).map((c, i) => {
              if (!c) return <span key={i} role="gridcell" className="cal__cell cal__cell--empty" />
              const k = ymd(c)
              const off = c < minD || c > maxD
              const sel = k === value
              const tabbable = focusInView ? k === focus : fallbackFocus && k === ymd(fallbackFocus)
              const sunday = c.getDay() === 0
              return (
                <span key={k} role="gridcell" className="cal__cell" aria-selected={sel}>
                  <button type="button" data-date={k} name={sel || (!value && tabbable) ? name : undefined}
                    className={`cal__day ${sel ? 'is-selected' : ''} ${sunday ? 'is-sunday' : ''}`}
                    disabled={off} tabIndex={tabbable ? 0 : -1}
                    aria-label={c.toLocaleDateString(site.locale, { weekday: 'long', day: 'numeric', month: 'long' }) + (sel ? ', selected' : '')}
                    aria-pressed={sel}
                    onClick={() => { setFocus(k); onChange(k) }} onKeyDown={(e) => onKey(e, c)}>
                    {c.getDate()}
                  </button>
                </span>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
