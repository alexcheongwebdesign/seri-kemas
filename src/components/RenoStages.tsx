import { useId, useRef, useState, type KeyboardEvent } from 'react'
import type { ImageKey } from '../config/images'
import { Photo } from './Photo'

export type Stage = { id: string; title: string; short: string; text: string; tasks: string[]; image?: ImageKey; alt?: string }

/**
 * The post-renovation clean as six stages, in the order they have to happen.
 * A tab list on the left (or a scrolling strip on phones) drives the panel.
 */
export function RenoStages({ stages }: { stages: Stage[] }) {
  const [i, setI] = useState(0)
  const id = useId()
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const s = stages[i]
  // The last photo shown stays up for stages that have none of their own.
  const shown = [...stages.slice(0, i + 1)].reverse().find((x) => x.image)!

  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }
    let n = -1
    if (e.key in map) n = (i + map[e.key] + stages.length) % stages.length
    if (e.key === 'Home') n = 0
    if (e.key === 'End') n = stages.length - 1
    if (n >= 0) { e.preventDefault(); setI(n); tabs.current[n]?.focus() }
  }

  return (
    <div className="stages">
      <div className="stages__tabs" role="tablist" aria-label="Stages of a post-renovation clean" aria-orientation="vertical">
        {stages.map((st, n) => (
          <button key={st.id} ref={(el) => { tabs.current[n] = el }} type="button" role="tab" id={`${id}-t${n}`}
            aria-selected={i === n} aria-controls={`${id}-p`} tabIndex={i === n ? 0 : -1}
            className={`stages__tab ${n < i ? 'is-past' : ''}`} onClick={() => setI(n)} onKeyDown={onKey}>
            <span className="stages__n" aria-hidden="true">{n + 1}</span>
            <span className="stages__name">{st.short}</span>
          </button>
        ))}
      </div>
      <div className="stages__panel" role="tabpanel" id={`${id}-p`} aria-labelledby={`${id}-t${i}`}>
        <div className="stages__media">
          <Photo key={shown.id} image={shown.image!} alt={shown.alt ?? ''} sizes="(min-width: 1000px) 40vw, 100vw" className="stages__img" />
          <div className="stages__meter" aria-hidden="true"><span style={{ width: `${((i + 1) / stages.length) * 100}%` }} /></div>
        </div>
        <div className="stages__body" key={s.id}>
          <p className="eyebrow eyebrow--plain">Stage {i + 1} of {stages.length}</p>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
          <ul className="ticks">{s.tasks.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="stages__nav">
            <button type="button" className="btn btn--outline btn--sm" disabled={i === 0} onClick={() => setI(i - 1)}>Previous stage</button>
            <button type="button" className="btn btn--primary btn--sm" disabled={i === stages.length - 1} onClick={() => setI(i + 1)}>Next stage</button>
          </div>
        </div>
      </div>
    </div>
  )
}
