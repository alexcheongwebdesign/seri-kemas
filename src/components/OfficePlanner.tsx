import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useEnquiry } from '../lib/enquiry'
import { track } from '../lib/track'
import { IconArrow } from './Icons'

const freqs = [
  { id: 'Daily (weekdays)', label: 'Daily', days: [0, 1, 2, 3, 4] },
  { id: 'Three times a week', label: '3× a week', days: [0, 2, 4] },
  { id: 'Weekly', label: 'Weekly', days: [4] },
]
const windows = [
  { id: 'Before opening', label: 'Before opening', band: [6, 8.5], text: '6:00 to 8:30 am' },
  { id: 'After closing', label: 'After closing', band: [19, 22], text: '7:00 to 10:00 pm' },
]
const areas = ['Under 1,000 sq ft', '1,000 to 2,500 sq ft', '2,500 to 5,000 sq ft', '5,000 to 10,000 sq ft', 'Over 10,000 sq ft']
const areaShort = ['< 1k', '1–2.5k', '2.5–5k', '5–10k', '10k +']
const premisesList = ['Office', 'Shop or showroom', 'Clinic or studio']
const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/**
 * Pick how often and when, see the week laid out, then carry the answers
 * straight into the office quote. The first part of the quote, done here.
 */
export function OfficePlanner() {
  const { enquiry, updateQuote, setService } = useEnquiry()
  const d = enquiry.quote.service === 'office-cleaning' ? enquiry.quote.details : {}
  const [freq, setFreq] = useState((d.frequency as string) || freqs[0].id)
  const [win, setWin] = useState((d.window as string) || windows[1].id)
  const [area, setArea] = useState((d.floorArea as string) || areas[1])
  const [premises, setPremises] = useState((d.premises as string) || premisesList[0])
  const f = freqs.find((x) => x.id === freq) ?? freqs[0]
  const w = windows.find((x) => x.id === win) ?? windows[1]

  const carry = () => {
    setService('office-cleaning')
    updateQuote({ service: 'office-cleaning', details: { ...d, frequency: freq, window: win, floorArea: area, premises } })
    track('service_select', { service: 'office-cleaning', from: 'office_planner' })
  }

  const radio = (name: string, opts: { id: string; label: string }[], value: string, set: (v: string) => void, label: string) => (
    <fieldset className="finder__row">
      <legend>{label}</legend>
      <div className="finder__opts finder__opts--tight">
        {opts.map((o) => (
          <label key={o.id} className="opt">
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => set(o.id)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )

  return (
    <div className="office">
      <div className="office__form">
        {radio('op-prem', premisesList.map((p) => ({ id: p, label: p })), premises, setPremises, 'Premises')}
        {radio('op-area', areas.map((a, i) => ({ id: a, label: areaShort[i] })), area, setArea, 'Floor area (sq ft)')}
        {radio('op-freq', freqs, freq, setFreq, 'How often')}
        {radio('op-win', windows, win, setWin, 'When')}
      </div>
      <div className="office__week" aria-label={`${f.label}, ${w.text}`} role="img">
        <p className="office__week-title">{f.label} · {w.text}</p>
        <div className="office__days">
          {dayNames.map((n, i) => {
            const on = f.days.includes(i)
            return (
              <div key={n} className={`office__day ${on ? 'is-on' : ''} ${i > 4 ? 'is-weekend' : ''}`}>
                <span className="office__dname">{n}</span>
                <span className="office__track">
                  <span className="office__hours" />
                  {on && <span className="office__band" style={{ top: `${((w.band[0] - 6) / 17) * 100}%`, height: `${((w.band[1] - w.band[0]) / 17) * 100}%` }} />}
                </span>
              </div>
            )
          })}
        </div>
        <div className="office__legend"><span className="office__key office__key--work" /> Your working hours <span className="office__key office__key--clean" /> Our team in</div>
      </div>
      <div className="office__go">
        <p>Floor area, frequency and timing are what an office quote rests on. Yours go straight into the form, so only washrooms, floors and access are left.</p>
        <Link to="/request-a-quote?service=office-cleaning" className="btn btn--sun btn--lg" onClick={carry} data-primary-cta>
          Continue my office quote <IconArrow className="arrow" />
        </Link>
      </div>
    </div>
  )
}
