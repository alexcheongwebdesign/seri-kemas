import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { estimate, homeSizes, money, suggestSession, type Frequency } from '../config/packages'
import { serviceBySlug } from '../config/services'
import { serviceCta } from '../lib/cta'
import { useEnquiry } from '../lib/enquiry'
import { track } from '../lib/track'
import { IconArrow, IconLeft, serviceIcon } from './Icons'

type Answers = { who?: 'home' | 'business'; state?: string; often?: string; size?: string }

type Opt = { id: string; label: string; note?: string }
type Q = { key: keyof Answers; title: string; options: Opt[] }

const qWho: Q = { key: 'who', title: 'Who is the clean for?', options: [
  { id: 'home', label: 'My home', note: 'Condo, apartment, terrace or bungalow' },
  { id: 'business', label: 'My business', note: 'Office, shop, clinic or studio' },
] }
const qHomeState: Q = { key: 'state', title: 'What is the place like right now?', options: [
  { id: 'kept', label: 'Lived-in, but kept up', note: 'Dust, everyday spills, normal bathroom use' },
  { id: 'buildup', label: 'Grease and grime have built up', note: 'Sticky hood, limescale, grubby grout' },
  { id: 'empty', label: 'Empty, or about to be', note: 'Moving out, moving in or between tenants' },
  { id: 'reno', label: 'Contractors just finished', note: 'Fine dust everywhere, paint or tape marks' },
] }
const qBizState: Q = { key: 'state', title: 'What do you need?', options: [
  { id: 'running', label: 'Regular cleaning for a working space', note: 'Before or after your hours' },
  { id: 'reno', label: 'A clean after a fit-out or renovation', note: 'Once, before you move in' },
] }
const qOften: Q = { key: 'often', title: 'How often would you like us?', options: [
  { id: 'weekly', label: 'Every week' },
  { id: 'fortnightly', label: 'Every two weeks' },
  { id: 'monthly', label: 'Once a month' },
  { id: 'one-time', label: 'Just once for now' },
] }
const qSize: Q = { key: 'size', title: 'How many bedrooms?', options: homeSizes.map((s) => ({ id: s.id, label: s.label })) }

function nextQuestion(a: Answers): Q | null {
  if (!a.who) return qWho
  if (!a.state) return a.who === 'home' ? qHomeState : qBizState
  if (a.who === 'home' && a.state === 'kept') {
    if (!a.often) return qOften
    if (!a.size) return qSize
  }
  if (a.who === 'home' && (a.state === 'buildup' || a.state === 'empty') && !a.size) return qSize
  return null
}

function recommend(a: Answers) {
  if (a.who === 'business') return a.state === 'reno' ? 'post-renovation-cleaning' : 'office-cleaning'
  return { kept: 'regular-home-cleaning', buildup: 'deep-cleaning', empty: 'move-in-move-out-cleaning', reno: 'post-renovation-cleaning' }[a.state!]!
}

const why: Record<string, (a: Answers) => string> = {
  'regular-home-cleaning': (a) => `Your home is in good shape, so you only need upkeep. ${a.often === 'one-time' ? 'One visit, no commitment.' : 'A regular plan keeps it that way for less per visit.'}`,
  'deep-cleaning': () => 'Built-up grease and limescale need degreasers, descalers and more time than a regular visit allows. After one deep clean, regular upkeep keeps it there.',
  'move-in-move-out-cleaning': () => 'An empty unit lets us clean inside every cabinet and wardrobe, along tracks and frames: the places a landlord or new tenant checks first.',
  'post-renovation-cleaning': () => 'Renovation dust is fine enough to settle again after a normal wipe. It needs HEPA vacuuming first, residue removal, then two rounds of floors.',
  'office-cleaning': () => 'A fixed schedule before or after your hours, with the same team briefed on your layout.',
}

/**
 * Three or four taps to the right service. The answers travel on: into the
 * booking (plan and home size) or into the quote form (home size and condition).
 */
export function Recommender() {
  const { updateBooking, updateQuote, setService, enquiry } = useEnquiry()
  const [a, setA] = useState<Answers>({})
  const [history, setHistory] = useState<Answers[]>([])
  const q = nextQuestion(a)
  const head = useRef<HTMLHeadingElement>(null)
  const started = useRef(false)
  useEffect(() => { if (started.current) head.current?.focus(); started.current = true }, [a])

  const answer = (key: keyof Answers, v: string) => { setHistory((h) => [...h, a]); setA({ ...a, [key]: v }) }
  const back = () => { setA(history[history.length - 1] ?? {}); setHistory((h) => h.slice(0, -1)) }
  const total = a.who === 'business' ? 2 : a.state === 'kept' ? 4 : a.state === 'reno' ? 2 : 3
  const stepNo = history.length + 1

  let result = null
  if (!q) {
    const slug = recommend(a)
    const s = serviceBySlug(slug)!
    const Icon = serviceIcon[slug]
    const cta = serviceCta(s, enquiry.location)
    const sizeLabel = homeSizes.find((h) => h.id === a.size)?.label
    let price = ''
    let to = cta.to
    if (slug === 'regular-home-cleaning' && a.size && a.often) {
      const ses = suggestSession(a.size, false)!
      const e = estimate(a.often as Frequency, ses.cleaners, ses.hours, [], false)
      price = `About ${money(e.total)} a visit: ${ses.cleaners} ${ses.cleaners === 1 ? 'cleaner' : 'cleaners'}, ${e.cleanerHours} cleaner-hours.`
      to = `/book-a-clean?plan=${a.often}&size=${a.size}`
    }
    const carry = () => {
      setService(slug)
      if (slug === 'regular-home-cleaning') {
        const ses = a.size ? suggestSession(a.size, false) : null
        updateBooking({ frequency: (a.often ?? '') as Frequency, size: a.size ?? '', ...(ses ? { cleaners: ses.cleaners, hours: ses.hours } : {}) })
      } else {
        const details: Record<string, string> = {}
        if (sizeLabel) details.bedrooms = sizeLabel
        if (slug === 'post-renovation-cleaning') details.premises = a.who === 'business' ? 'Office' : 'Condo or apartment'
        updateQuote({ service: slug, details })
      }
      track('service_select', { service: slug, from: 'recommender' })
    }
    result = (
      <div className="rec__result" key="result">
        <div className={`rec__badge tone-${s.tone}`}><Icon size={26} /></div>
        <p className="eyebrow eyebrow--plain">We'd suggest</p>
        <h3 ref={head} tabIndex={-1} className="rec__title">{s.name}</h3>
        <p>{why[slug](a)}</p>
        {price && <p className="rec__price">{price}</p>}
        <div className="rec__actions">
          <Link to={to} className="btn btn--primary" onClick={carry}>{cta.label} <IconArrow className="arrow" /></Link>
          <Link to={`/services/${slug}`} className="btn btn--outline">What's included</Link>
        </div>
        <p className="small">Your answers go with you{slug === 'regular-home-cleaning' ? ' into the booking' : ' into the quote form'}, so you won't be asked twice.</p>
      </div>
    )
  }

  return (
    <div className="rec">
      <div className="rec__top">
        {history.length > 0 && <button type="button" className="text-link" onClick={back}><IconLeft size={16} /> Back</button>}
        {q && <p className="rec__count" aria-hidden="true">{stepNo} / {total}</p>}
        <div className="rec__bar" aria-hidden="true"><span style={{ width: `${q ? ((stepNo - 1) / total) * 100 : 100}%` }} /></div>
      </div>
      {q ? (
        <fieldset className="rec__q" key={q.key + q.title}>
          <legend><h3 ref={head} tabIndex={-1} className="rec__title">{q.title}</h3><span className="visually-hidden"> Question {stepNo} of {total}</span></legend>
          <div className={`rec__opts ${q.options.length > 4 ? 'rec__opts--many' : ''}`}>
            {q.options.map((o) => (
              <button key={o.id} type="button" className="rec__opt" onClick={() => answer(q.key, o.id)}>
                <strong>{o.label}</strong>
                {o.note && <span>{o.note}</span>}
              </button>
            ))}
          </div>
        </fieldset>
      ) : result}
      {!q && <button type="button" className="text-link rec__restart" onClick={() => { setA({}); setHistory([]) }}>Start again</button>}
    </div>
  )
}
