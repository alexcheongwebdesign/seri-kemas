import { useState } from 'react'
import { Link } from 'react-router-dom'
import { estimate, homePackages, homeSizes, hoursText, money, suggestSession, type Frequency } from '../config/packages'
import { site } from '../config/site'
import { useEnquiry } from '../lib/enquiry'
import { track } from '../lib/track'
import { AnimatedNumber } from './AnimatedNumber'
import { IconArrow, IconBuilding, IconCondo, IconTerrace, IconTownhouse } from './Icons'
import { Switch } from './Switch'

const homeTypes = [
  { id: 'condo', label: 'Condo', Icon: IconCondo },
  { id: 'landed', label: 'Landed', Icon: IconTerrace },
  { id: 'townhouse', label: 'Townhouse', Icon: IconTownhouse },
]
const sizeShort: Record<string, string> = { 'studio-1': 'Studio–1', '2-bed': '2', '3-bed': '3', '4-bed': '4', '5-bed': '5+' }
const officeAreas = ['Under 1,000 sq ft', '1,000 to 2,500 sq ft', '2,500 to 5,000 sq ft', '5,000 to 10,000 sq ft', 'Over 10,000 sq ft']
const officeAreaShort = ['< 1k', '1–2.5k', '2.5–5k', '5–10k', '10k +']

/**
 * The homepage starting point: pick a home and how often, see the session and
 * the per-visit price, then carry those choices straight into booking.
 * Businesses get a floor-area start into the office quote.
 */
export function SessionFinder() {
  const { enquiry, updateBooking, updateQuote, setService } = useEnquiry()
  const b = enquiry.booking
  const [mode, setMode] = useState<'home' | 'business'>('home')
  const [type, setType] = useState(b.propertyType || 'condo')
  const [size, setSize] = useState(b.size || '2-bed')
  const [freq, setFreq] = useState<Frequency>((b.frequency || 'weekly') as Frequency)
  const [area, setArea] = useState(1)
  const [premises, setPremises] = useState('Office')

  const s = suggestSession(size, type === 'landed')!
  const est = estimate(freq, s.cleaners, s.hours, [], false)

  const carry = () => {
    updateBooking({ frequency: freq, propertyType: type, size, cleaners: s.cleaners, hours: s.hours })
    setService('regular-home-cleaning')
    track('package_select', { plan: freq, from: 'home_finder' })
  }
  const carryOffice = () => {
    setService('office-cleaning')
    updateQuote({ service: 'office-cleaning', details: { floorArea: officeAreas[area], premises } })
    track('service_select', { service: 'office-cleaning', from: 'home_finder' })
  }

  return (
    <div className="finder" aria-labelledby="finder-title">
      <div className="finder__head">
        <h2 id="finder-title" className="finder__title">What will it cost?</h2>
        <Switch idBase="finder" label="Cleaning for" value={mode} onChange={setMode}
          options={[{ id: 'home', label: 'My home' }, { id: 'business', label: 'My business' }]} />
      </div>

      <div id="finder-panel" role="tabpanel" aria-labelledby={`finder-tab-${mode}`} key={mode} className="finder__body">
        {mode === 'home' ? (
          <>
            <fieldset className="finder__row">
              <legend>Home</legend>
              <div className="finder__opts">
                {homeTypes.map(({ id, label, Icon }) => (
                  <label key={id} className="opt opt--icon">
                    <input type="radio" name="finder-type" value={id} checked={type === id} onChange={() => setType(id)} />
                    <span><Icon size={22} />{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="finder__row">
              <legend>Bedrooms</legend>
              <div className="finder__opts finder__opts--tight">
                {homeSizes.map((h) => (
                  <label key={h.id} className="opt">
                    <input type="radio" name="finder-size" value={h.id} checked={size === h.id} onChange={() => setSize(h.id)} />
                    <span aria-label={h.label}>{sizeShort[h.id]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="finder__row">
              <legend>How often</legend>
              <div className="finder__opts finder__opts--tight">
                {homePackages.map((p) => (
                  <label key={p.id} className="opt">
                    <input type="radio" name="finder-freq" value={p.id} checked={freq === p.id} onChange={() => setFreq(p.id)} />
                    <span>{p.short}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="finder__result" aria-live="polite">
              <div>
                <p className="finder__session">{s.cleaners} {s.cleaners === 1 ? 'cleaner' : 'cleaners'} × {hoursText(s.hours)}</p>
                <p className="finder__math">{est.cleanerHours} cleaner-hours × {money(est.rate)}</p>
              </div>
              <p className="finder__price">
                <span className="finder__rm">RM</span><AnimatedNumber value={est.total} />
                <span className="finder__per">per visit</span>
              </p>
            </div>
            <div className="finder__actions">
              <Link to={`/book-a-clean?plan=${freq}`} onClick={carry} className="btn btn--primary btn--block">
                Book this clean <IconArrow className="arrow" />
              </Link>
              <p className="finder__note">Supplies and equipment +{money(30)} if you'd like us to bring them. You confirm nothing until we've checked the time with you.</p>
            </div>
          </>
        ) : (
          <>
            <fieldset className="finder__row">
              <legend>Premises</legend>
              <div className="finder__opts">
                {['Office', 'Shop or showroom', 'Clinic or studio'].map((p) => (
                  <label key={p} className="opt">
                    <input type="radio" name="finder-prem" value={p} checked={premises === p} onChange={() => setPremises(p)} />
                    <span>{p}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="finder__row">
              <legend>Floor area (sq ft)</legend>
              <div className="finder__opts finder__opts--tight">
                {officeAreaShort.map((a, i) => (
                  <label key={a} className="opt">
                    <input type="radio" name="finder-area" value={i} checked={area === i} onChange={() => setArea(i)} />
                    <span aria-label={officeAreas[i]}>{a}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="finder__result finder__result--biz">
              <IconBuilding size={28} />
              <p>Office cleaning is quoted monthly on floor area, how often you'd like us in and when. Your answers carry into the quote.</p>
            </div>
            <div className="finder__actions">
              <Link to="/request-a-quote?service=office-cleaning" onClick={carryOffice} className="btn btn--primary btn--block">
                Start an office quote <IconArrow className="arrow" />
              </Link>
              <p className="finder__note">Across {site.marketLabel}. Before or after your working hours.</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
