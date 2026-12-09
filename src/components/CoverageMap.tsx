import { site } from '../config/site'

// Plots each area at its real latitude and longitude (equirectangular, fine at
// this scale). No boundaries are drawn: the soft glow is just a circle around
// each area we serve, so the map never claims more than the list does.
const W = 500, H = 540
const LNG0 = 101.4, LNG1 = 101.9, LAT0 = 2.82, LAT1 = 3.36
export const project = ([lat, lng]: [number, number]) => ({
  x: ((lng - LNG0) / (LNG1 - LNG0)) * W,
  y: ((LAT1 - lat) / (LAT1 - LAT0)) * H,
})

const regionTone = ['#0f766e', '#12907f', '#2a9d8f', '#0b4f4c']
const landmarks: { label: string; at: [number, number] }[] = [
  // Label positions sit in the gaps beside each town, not on its pins.
  { label: 'Kuala Lumpur', at: [3.178, 101.79] },
  { label: 'Petaling Jaya', at: [3.135, 101.535] },
  { label: 'Shah Alam', at: [3.025, 101.518] },
  { label: 'Putrajaya', at: [2.89, 101.72] },
]

export type MapArea = { name: string; region: string; tone: string; kind: 'covered' | 'nearby'; x: number; y: number }

export const mapAreas = (): MapArea[] => [
  ...site.coverage.flatMap((g, gi) => g.areas.filter((a) => a.at).map((a) => ({ name: a.name, region: g.region, tone: regionTone[gi % 4], kind: 'covered' as const, ...project(a.at!) }))),
  ...site.nearby.filter((a) => a.at).map((a) => ({ name: a.name, region: 'On request', tone: '#b7791f', kind: 'nearby' as const, ...project(a.at!) })),
]

export function CoverageMap({ selected, onSelect, highlightRegion }: { selected?: string; onSelect: (name: string) => void; highlightRegion?: string }) {
  const areas = mapAreas()
  return (
    <div className="cmap">
      <svg className="cmap__svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
        <defs>
          <filter id="cmap-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14" /></filter>
          <pattern id="cmap-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#0f766e" strokeOpacity="0.07" /></pattern>
        </defs>
        <rect width={W} height={H} fill="url(#cmap-grid)" />
        <g filter="url(#cmap-soft)" opacity="0.55">
          {areas.filter((a) => a.kind === 'covered').map((a) => (
            <circle key={a.name} cx={a.x} cy={a.y} r={30} fill={highlightRegion && a.region !== highlightRegion ? '#c4f1e1' : '#5fd6b2'} />
          ))}
        </g>
        {areas.filter((a) => a.kind === 'nearby').map((a) => (
          <circle key={a.name} cx={a.x} cy={a.y} r={22} fill="none" stroke="#b7791f" strokeOpacity="0.55" strokeDasharray="4 5" strokeWidth="1.5" />
        ))}
        {landmarks.map((l) => {
          const p = project(l.at)
          return <text key={l.label} x={p.x} y={p.y} className="cmap__landmark" textAnchor="middle">{l.label}</text>
        })}
        <g className="cmap__compass" transform={`translate(${W - 34} 34)`}>
          <circle r="16" fill="#fff" stroke="#d3e3e0" />
          <path d="M0 -10 L4 2 L0 0 L-4 2 Z" fill="#0b4f4c" />
          <text y="-19" textAnchor="middle" className="cmap__n">N</text>
        </g>
      </svg>
      {areas.map((a) => (
        <button key={a.name} type="button"
          className={`cmap__pin cmap__pin--${a.kind} ${selected === a.name ? 'is-selected' : ''} ${highlightRegion && a.region !== highlightRegion && a.kind === 'covered' ? 'is-dim' : ''}`}
          style={{ left: `${(a.x / W) * 100}%`, top: `${(a.y / H) * 100}%`, ['--tone' as string]: a.tone }}
          aria-pressed={selected === a.name} onClick={() => onSelect(a.name)}>
          <span className="cmap__dot" aria-hidden="true" />
          <span className="cmap__label">{a.name.replace(/ \(.*\)/, '')}</span>
          <span className="visually-hidden">{a.kind === 'nearby' ? ', on request' : `, ${a.region}`}</span>
        </button>
      ))}
    </div>
  )
}
