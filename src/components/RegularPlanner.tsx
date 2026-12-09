import { useState } from 'react'
import { Link } from 'react-router-dom'
import { estimate, extras, homePackages, homeSizes, hoursText, money, packageById, suggestSession, suppliesFee, visitsPerMonth, type Frequency } from '../config/packages'
import { useEnquiry } from '../lib/enquiry'
import { track } from '../lib/track'
import { AnimatedNumber } from './AnimatedNumber'
import { IconArrow, IconCondo, IconTerrace, IconTownhouse } from './Icons'
import { Stepper } from './Stepper'

const types = [
  { id: 'condo', label: 'Condo', Icon: IconCondo },
  { id: 'landed', label: 'Landed', Icon: IconTerrace },
  { id: 'townhouse', label: 'Townhouse', Icon: IconTownhouse },
]

/**
 * The full regular-clean calculator: home, plan, cleaners, hours, extras and
 * supplies, with per-visit and four-weekly totals and the saving against a
 * one-time rate. Everything carries into the booking.
 */
export function RegularPlanner() {
  const { enquiry, updateBooking, setService } = useEnquiry()
  const b = enquiry.booking
  const [type, setType] = useState(b.propertyType || 'condo')
  const [size, setSize] = useState(b.size || '2-bed')
  const [freq, setFreq] = useState<Frequency>((b.frequency || 'weekly') as Frequency)
  const s0 = suggestSession(size, type === 'landed')!
  const [cleaners, setCleaners] = useState(b.cleaners || s0.cleaners)
  const [hours, setHours] = useState(b.hours || s0.hours)
  const [ex, setEx] = useState<string[]>(b.extras)
  const [supplies, setSupplies] = useState(b.supplies === 'team')

  const reset = (t: string, sz: string) => { const s = suggestSession(sz, t === 'landed')!; setCleaners(s.cleaners); setHours(s.hours) }
  const e = estimate(freq, cleaners, hours, ex, supplies)
  const one = estimate('one-time', cleaners, hours, ex, supplies)
  const month = e.total * visitsPerMonth[freq]
  const saveVisit = one.total - e.total
  const suggested = suggestSession(size, type === 'landed')!
  const custom = suggested.cleaners !== cleaners || suggested.hours !== hours

  const carry = () => {
    updateBooking({ frequency: freq, propertyType: type, size, cleaners, hours, extras: ex, supplies: supplies ? 'team' : 'own' })
    setService('regular-home-cleaning')
    track('package_select', { plan: freq, from: 'regular_planner' })
  }

  return (
    <div className="planner">
      <div className="planner__inputs">
        <fieldset className="finder__row">
          <legend>Home</legend>
          <div className="finder__opts">
            {types.map(({ id, label, Icon }) => (
              <label key={id} className="opt opt--icon">
                <input type="radio" name="pl-type" checked={type === id} onChange={() => { setType(id); reset(id, size) }} />
                <span><Icon size={22} />{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="planner__pair">
          <label className="field-label" htmlFor="pl-size">Bedrooms</label>
          <select id="pl-size" className="input" value={size} onChange={(ev) => { setSize(ev.target.value); reset(type, ev.target.value) }}>
            {homeSizes.map((h) => <option key={h.id} value={h.id}>{h.label}</option>)}
          </select>
        </div>
        <fieldset className="finder__row">
          <legend>How often</legend>
          <div className="finder__opts finder__opts--tight">
            {homePackages.map((p) => (
              <label key={p.id} className="opt">
                <input type="radio" name="pl-freq" checked={freq === p.id} onChange={() => setFreq(p.id)} />
                <span>{p.short}<small>{money(p.rate)}/h</small></span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="planner__steppers">
          <Stepper label="Cleaners" value={cleaners} min={1} max={3} onChange={setCleaners} />
          <Stepper label="Hours each" value={hours} min={2} max={8} onChange={setHours} format={(v) => hoursText(v)} />
        </div>
        {custom && <p className="small planner__reset">We'd suggest {suggested.cleaners} × {hoursText(suggested.hours)} for this home. <button type="button" className="text-link" onClick={() => reset(type, size)}>Use the suggestion</button></p>}
        <fieldset className="finder__row">
          <legend>Extras</legend>
          <div className="finder__opts">
            {extras.map((x) => (
              <label key={x.id} className="opt opt--check">
                <input type="checkbox" checked={ex.includes(x.id)} onChange={(ev) => setEx(ev.target.checked ? [...ex, x.id] : ex.filter((i) => i !== x.id))} />
                <span>{x.label.replace(/ \(.*\)/, '')} <small>+{hoursText(x.addHours)}</small></span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="toggle">
          <input type="checkbox" checked={supplies} onChange={(ev) => setSupplies(ev.target.checked)} />
          <span className="toggle__track" aria-hidden="true"><span className="toggle__dot" /></span>
          <span>We bring supplies and equipment <span className="muted">+{money(suppliesFee)} a visit</span></span>
        </label>
      </div>

      <div className="planner__out" aria-live="polite">
        <p className="planner__label">Per visit</p>
        <p className="planner__price"><span>RM</span><AnimatedNumber value={e.total} /></p>
        <dl className="planner__lines">
          <div><dt>Team</dt><dd>{cleaners} {cleaners === 1 ? 'cleaner' : 'cleaners'}, about {hoursText(e.onSite)} on site</dd></div>
          <div><dt>Labour</dt><dd>{e.cleanerHours} cleaner-hours × {money(e.rate)} = {money(e.labour)}</dd></div>
          {supplies && <div><dt>Supplies</dt><dd>{money(suppliesFee)}</dd></div>}
          {freq !== 'one-time' && <div><dt>Every 4 weeks</dt><dd>{visitsPerMonth[freq]} {visitsPerMonth[freq] === 1 ? 'visit' : 'visits'} · {money(month)}</dd></div>}
        </dl>
        {saveVisit > 0 ? (
          <p className="planner__save">You save <strong>{money(saveVisit)}</strong> a visit{freq !== 'one-time' && visitsPerMonth[freq] > 1 ? `, ${money(saveVisit * visitsPerMonth[freq])} every 4 weeks,` : ''} against one-time cleaning.</p>
        ) : (
          <p className="planner__save planner__save--muted">Go fortnightly and this visit would be {money(estimate('fortnightly', cleaners, hours, ex, supplies).total)}.</p>
        )}
        <Link to={`/book-a-clean?plan=${freq}`} className="btn btn--sun btn--block btn--lg" onClick={carry} data-primary-cta>
          Book {packageById(freq)!.short.toLowerCase()} <IconArrow className="arrow" />
        </Link>
        <p className="small">Your choices carry into the booking. Nothing is confirmed until we check the time with you.</p>
      </div>
    </div>
  )
}
