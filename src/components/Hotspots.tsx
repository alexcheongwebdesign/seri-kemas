import { useId, useState } from 'react'
import type { ImageKey } from '../config/images'
import { Photo } from './Photo'
import { Switch } from './Switch'

export type Hotspot = {
  id: string
  label: string
  /** Position on the photo, in percent. */
  x: number
  y: number
  regular: string[]
  deep?: string[]
}

/**
 * Pick a spot on the photo to see what gets cleaned there. Each point is a real
 * button (keyboard and touch). On small screens the same points are listed as
 * buttons below the photo, so nobody has to aim at a small dot.
 */
export function Hotspots({ image, alt, spots, title, withDeep = false, initialMode = 'regular' }: {
  image: ImageKey
  alt: string
  spots: Hotspot[]
  title: string
  withDeep?: boolean
  initialMode?: 'regular' | 'deep'
}) {
  const [active, setActive] = useState(spots[0].id)
  const [mode, setMode] = useState<'regular' | 'deep'>(initialMode)
  const id = useId()
  const spot = spots.find((s) => s.id === active)!
  const tasks = mode === 'deep' && spot.deep ? spot.deep : spot.regular

  return (
    <div className="hotspots">
      <div className="hotspots__stage">
        <Photo image={image} alt={alt} sizes="(min-width: 1000px) 60vw, 100vw" className="hotspots__img" />
        {spots.map((s, i) => (
          <button key={s.id} type="button" className={`hotspot ${active === s.id ? 'is-active' : ''}`}
            style={{ left: `${s.x}%`, top: `${s.y}%` }} aria-pressed={active === s.id} aria-controls={`${id}-panel`}
            onClick={() => setActive(s.id)}>
            <span className="hotspot__dot" aria-hidden="true">{i + 1}</span>
            <span className="visually-hidden">{s.label}</span>
          </button>
        ))}
      </div>

      <div className="hotspots__side">
        <p className="eyebrow">{title}</p>
        {withDeep && (
          <Switch idBase={`${id}-mode`} asTabs={false} label="Compare cleaning level" value={mode} onChange={setMode}
            options={[{ id: 'regular', label: 'Regular clean' }, { id: 'deep', label: 'Deep clean' }]} />
        )}
        <div className="hotspots__list" role="group" aria-label="Areas">
          {spots.map((s, i) => (
            <button key={s.id} type="button" className="hotspots__chip" aria-pressed={active === s.id} onClick={() => setActive(s.id)}>
              <span aria-hidden="true">{i + 1}</span>{s.label}
            </button>
          ))}
        </div>
        <div id={`${id}-panel`} className="hotspots__panel" aria-live="polite" key={`${active}-${mode}`}>
          <h3>{spot.label}</h3>
          <ul className="ticks">{tasks.map((t) => <li key={t}>{t}</li>)}</ul>
          {withDeep && mode === 'deep' && spot.deep && <p className="small">Deep clean adds the extra steps above to everything in a regular clean.</p>}
        </div>
      </div>
    </div>
  )
}
