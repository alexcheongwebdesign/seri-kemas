import { useState } from 'react'
import { Link } from 'react-router-dom'
import { minimumHours, money, packageById, suppliesFee, type Frequency } from '../config/packages'
import { useEnquiry } from '../lib/enquiry'
import { track } from '../lib/track'
import { AnimatedNumber } from './AnimatedNumber'
import { Stepper } from './Stepper'

// Dearest first, so the ladder steps down as visits get more regular.
const order: Frequency[] = ['one-time', 'monthly', 'fortnightly', 'weekly']
const visitWord: Record<Frequency, string> = { 'one-time': 'Single visit', monthly: 'Once a month', fortnightly: 'Every two weeks', weekly: 'Every week' }

/**
 * Per-visit prices for every plan at once. Change the cleaner-hours or add
 * supplies and all four prices move together, with the sum written out.
 */
export function PriceLadder({ initialHours = minimumHours, showControls = true }: { initialHours?: number; showControls?: boolean }) {
  const { updateBooking } = useEnquiry()
  const [hours, setHours] = useState(initialHours)
  const [supplies, setSupplies] = useState(false)
  const oneTime = packageById('one-time')!
  const top = hours * oneTime.rate + (supplies ? suppliesFee : 0)
  const [focus, setFocus] = useState<Frequency>('weekly')
  const fp = packageById(focus)!
  const ft = hours * fp.rate + (supplies ? suppliesFee : 0)

  return (
    <div className="ladder">
      {showControls && (
        <div className="ladder__controls">
          <Stepper label="Cleaner-hours per visit" value={hours} min={minimumHours} max={16} onChange={setHours}
            format={(v) => `${v}`} hint={`Minimum ${minimumHours}`} />
          <label className="toggle">
            <input type="checkbox" checked={supplies} onChange={(e) => setSupplies(e.target.checked)} />
            <span className="toggle__track" aria-hidden="true"><span className="toggle__dot" /></span>
            <span>We bring supplies and equipment <span className="muted">+{money(suppliesFee)}</span></span>
          </label>
        </div>
      )}

      <ol className="ladder__rows" aria-label="Price per visit by plan">
        {order.map((id) => {
          const p = packageById(id)!
          const total = hours * p.rate + (supplies ? suppliesFee : 0)
          const save = top - total
          return (
            <li key={id} className={`ladder__row ${focus === id ? 'is-focus' : ''}`} onMouseEnter={() => setFocus(id)}>
              <div className="ladder__name">
                <strong>{p.short}</strong>
                <span>{visitWord[id]} · {money(p.rate)} per cleaner-hour</span>
              </div>
              <div className="ladder__bar" aria-hidden="true">
                <span style={{ width: `${(total / top) * 100}%` }} />
              </div>
              <div className="ladder__price">
                <span className="ladder__rm">RM</span><AnimatedNumber value={total} />
                <span className="ladder__per">a visit</span>
              </div>
              <div className="ladder__save">
                {save > 0 ? <span className="chip">Save {money(save)} a visit</span> : <span className="chip chip--plain">No commitment</span>}
              </div>
              <Link to={`/book-a-clean?plan=${id}`} className="ladder__go" onFocus={() => setFocus(id)}
                onClick={() => { updateBooking({ frequency: id, supplies: supplies ? 'team' : '' }); track('package_select', { plan: id, from: 'price_ladder' }) }}>
                Book {p.short.toLowerCase()}<span className="visually-hidden">, {money(total)} a visit</span>
              </Link>
            </li>
          )
        })}
      </ol>

      <p className="ladder__sum" aria-live="polite">
        <span className="ladder__sum-label">{fp.short}:</span>{' '}
        {hours} cleaner-hours × {money(fp.rate)}{supplies ? ` + ${money(suppliesFee)} supplies` : ''} = <strong>{money(ft)}</strong> a visit
      </p>
    </div>
  )
}

/** The four plan prices at the minimum booking, as one compact row. */
export function PlanPrices() {
  return (
    <dl className="plan-prices">
      {order.slice().reverse().map((id) => (
        <div key={id}>
          <dt>{packageById(id)!.short}</dt>
          <dd>{money(packageById(id)!.rate * minimumHours)}</dd>
        </div>
      ))}
    </dl>
  )
}

export const planOrder = order
