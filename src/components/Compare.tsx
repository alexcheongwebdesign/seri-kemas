import { useState } from 'react'
import { Link } from 'react-router-dom'
import { services } from '../config/services'
import { serviceCta } from '../lib/cta'
import { useEnquiry } from '../lib/enquiry'
import { serviceIcon } from './Icons'

const rows: { key: keyof (typeof services)[number]['compare']; label: string }[] = [
  { key: 'condition', label: 'Right when the place is' },
  { key: 'tasks', label: 'What we do' },
  { key: 'equipment', label: 'Equipment' },
  { key: 'pricing', label: 'How it is priced' },
  { key: 'frequency', label: 'How often' },
  { key: 'booking', label: 'How to start' },
]

/** Pick two or three services and read them side by side. */
export function Compare() {
  const { enquiry } = useEnquiry()
  const [picked, setPicked] = useState<string[]>(['regular-home-cleaning', 'deep-cleaning'])
  const toggle = (slug: string) => setPicked((p) => {
    if (p.includes(slug)) return p.length > 2 ? p.filter((s) => s !== slug) : p
    return p.length >= 3 ? [...p.slice(1), slug] : [...p, slug]
  })
  const chosen = services.filter((s) => picked.includes(s.slug))

  return (
    <div className="compare">
      <div className="compare__pick" role="group" aria-label="Services to compare (choose two or three)">
        {services.map((s) => {
          const Icon = serviceIcon[s.slug]
          const on = picked.includes(s.slug)
          return (
            <button key={s.slug} type="button" className={`compare__chip tone-${s.tone}`} aria-pressed={on} onClick={() => toggle(s.slug)}>
              <Icon size={18} />{s.name}
            </button>
          )
        })}
      </div>
      <p className="small compare__hint" aria-live="polite">Comparing {chosen.map((s) => s.name.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Choose up to three.</p>

      <div className="compare__table" style={{ ['--cols' as string]: chosen.length }} key={picked.join()}>
        <table>
          <caption className="visually-hidden">Comparison of {chosen.map((s) => s.name).join(', ')}</caption>
          <thead>
            <tr>
              <td />
              {chosen.map((s) => (
                <th key={s.slug} scope="col"><span className={`compare__dot tone-${s.tone}`} aria-hidden="true" />{s.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <th scope="row">{r.label}</th>
                {chosen.map((s) => <td key={s.slug} data-label={s.name}>{s.compare[r.key]}</td>)}
              </tr>
            ))}
            <tr className="compare__cta">
              <th scope="row"><span className="visually-hidden">Next step</span></th>
              {chosen.map((s) => {
                const c = serviceCta(s, enquiry.location)
                return <td key={s.slug} data-label={s.name}><Link to={c.to} className="text-link">{c.label} <span aria-hidden="true">→</span></Link></td>
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
