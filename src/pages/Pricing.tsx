import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatedNumber } from '../components/AnimatedNumber'
import { Faq } from '../components/Faq'
import { IconArrow, IconUsers, IconClock } from '../components/Icons'
import { PriceLadder, planOrder } from '../components/PriceLadder'
import { Reveal } from '../components/Reveal'
import { Stepper } from '../components/Stepper'
import { estimate, extras, homeSizes, hoursText, minimumHours, money, packageById, suppliesFee, equipmentList, landedExtraHours } from '../config/packages'
import { services } from '../config/services'
import { site } from '../config/site'
import { useMeta } from '../lib/meta'

/** Shows the difference between cleaner-hours (what you pay) and time on site. */
function HoursExplainer() {
  const [cleaners, setCleaners] = useState(2)
  const [hours, setHours] = useState(3)
  const ch = Math.max(minimumHours, cleaners * hours)
  return (
    <div className="hx">
      <div className="hx__controls">
        <Stepper label="Cleaners" value={cleaners} min={1} max={4} onChange={setCleaners} />
        <Stepper label="Hours each" value={hours} min={2} max={8} onChange={setHours} format={(v) => `${v} h`} />
      </div>
      <div className="hx__visual" aria-hidden="true">
        {Array.from({ length: cleaners }, (_, i) => (
          <div className="hx__lane" key={i}>
            <span className="hx__who"><IconUsers size={16} /> Cleaner {i + 1}</span>
            <span className="hx__blocks">{Array.from({ length: hours }, (_, j) => <span key={j} className="hx__block" style={{ animationDelay: `${(i * hours + j) * 40}ms` }} />)}</span>
          </div>
        ))}
      </div>
      <dl className="hx__out" aria-live="polite">
        <div><dt><IconClock size={16} /> Time on site</dt><dd>About {hoursText(hours)}</dd></div>
        <div><dt><IconUsers size={16} /> Cleaner-hours you pay for</dt><dd><AnimatedNumber value={ch} />{cleaners * hours < minimumHours && <small> (minimum {minimumHours})</small>}</dd></div>
      </dl>
    </div>
  )
}

export default function Pricing() {
  useMeta('Cleaning prices', `Home cleaning in ${site.marketLabel} from ${money(packageById('weekly')!.rate * minimumHours)} a visit. Hourly rates by plan, suggested sessions by home size, extras and how quotes work.`)
  const [plan, setPlan] = useState<(typeof planOrder)[number]>('weekly')

  return (
    <>
      <section className="page-hero tiles tiles--light">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li><li><span aria-current="page">Pricing</span></li></ol></nav>
          <h1>Prices you can work out before we come</h1>
          <p className="lead">Home cleaning is charged per cleaner-hour, and the rate drops the more often we visit. Deep, move-out, renovation and office cleaning are quoted per job.</p>
        </div>
      </section>

      <section className="section" aria-labelledby="ladder-h">
        <div className="wrap split split--price">
          <div className="split__text">
            <p className="eyebrow">Home cleaning</p>
            <h2 id="ladder-h">Per visit, by plan</h2>
            <p>Every plan has the same minimum: {minimumHours} cleaner-hours a visit. Add hours for a bigger home and every price below moves with it.</p>
            <ul className="ticks">
              <li>The same {minimumHours} cleaner-hour minimum on every plan</li>
              <li>Supplies and equipment +{money(suppliesFee)} a visit, or use your own</li>
              <li>Weekly and fortnightly: the same cleaner where we can</li>
            </ul>
          </div>
          <PriceLadder />
        </div>
      </section>

      <section className="section band-air" aria-labelledby="hx-h">
        <div className="wrap split">
          <Reveal className="split__text">
            <p className="eyebrow">Cleaner-hours</p>
            <h2 id="hx-h">What you pay for, and how long we're there</h2>
            <p>You pay for <strong>cleaner-hours</strong>: each cleaner's working time added up. More cleaners means the same work finishes sooner, at the same price.</p>
            <p className="small">Extras such as ironing or inside the oven add cleaner-hours. The team shares them, so time on site goes up by less.</p>
          </Reveal>
          <Reveal><HoursExplainer /></Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="size-h">
        <div className="wrap">
          <div className="section-head section-head--row">
            <div>
              <p className="eyebrow">By home size</p>
              <h2 id="size-h">Suggested sessions</h2>
              <p>For an ordinary upkeep clean of a condo or apartment. Landed homes get {landedExtraHours} extra hour per cleaner for the stairs and floor area.</p>
            </div>
            <div className="chip-tabs" role="group" aria-label="Plan shown in the table">
              {planOrder.slice().reverse().map((p) => (
                <button key={p} type="button" aria-pressed={plan === p} onClick={() => setPlan(p)}>{packageById(p)!.short}</button>
              ))}
            </div>
          </div>
          <div className="table-scroll">
            <table className="data-table size-table">
              <caption className="visually-hidden">Suggested session and price per visit by home size, {packageById(plan)!.label.toLowerCase()} plan</caption>
              <thead><tr><th scope="col">Home</th><th scope="col">Session</th><th scope="col">Cleaner-hours</th><th scope="col">Per visit</th><th scope="col">With supplies</th></tr></thead>
              <tbody>
                {homeSizes.map((h) => {
                  const e = estimate(plan, h.cleaners, h.hours, [], false)
                  return (
                    <tr key={h.id}>
                      <th scope="row">{h.label}</th>
                      <td>{h.cleaners} {h.cleaners === 1 ? 'cleaner' : 'cleaners'} × {hoursText(h.hours)}</td>
                      <td>{e.cleanerHours}</td>
                      <td><strong><AnimatedNumber value={e.total} format={(n) => money(Math.round(n))} /></strong></td>
                      <td>{money(e.total + suppliesFee)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="page-hero__actions">
            <Link to={`/book-a-clean?plan=${plan}`} className="btn btn--primary" data-primary-cta>Book a {packageById(plan)!.short.toLowerCase()} clean <IconArrow className="arrow" /></Link>
          </div>
        </div>
      </section>

      <section className="section band-mint" aria-labelledby="extra-h">
        <div className="wrap two-col">
          <div>
            <p className="eyebrow">Extras</p>
            <h2 id="extra-h">Add-ons, priced in time</h2>
            <p>Each extra adds cleaner-hours at your plan's rate. On a weekly plan, an hour of ironing is {money(packageById('weekly')!.rate)}.</p>
            <ul className="extra-list">
              {extras.map((x) => <li key={x.id}><span>{x.label}</span><strong>+{hoursText(x.addHours)}</strong></li>)}
            </ul>
          </div>
          <div>
            <p className="eyebrow">Supplies</p>
            <h3 className="h2">{money(suppliesFee)} a visit for the full kit</h3>
            <p>Optional. The team arrives with:</p>
            <ul className="ticks">{equipmentList.map((e) => <li key={e}>{e}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="quote-h">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Quoted services</p>
            <h2 id="quote-h">Priced per job, from your answers</h2>
            <p>These depend too much on the place to price by the hour upfront. The quote forms ask only what changes the price, and photos help.</p>
          </div>
          <div className="qprice">
            {services.filter((s) => s.route === 'quote').map((s) => (
              <Link key={s.slug} to={`/request-a-quote?service=${s.slug}`} className={`qprice__item tone-${s.tone}`}>
                <h3>{s.name}</h3>
                <p>{s.priceBasis}</p>
                <p className="qprice__f"><strong>Depends on:</strong> {s.factors.join(', ').toLowerCase()}.</p>
                <span className="text-link">Get a quote <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section band-air" aria-labelledby="pfaq-h">
        <div className="wrap wrap--mid faq-wrap">
          <div><p className="eyebrow">Pricing questions</p><h2 id="pfaq-h">The small print, plainly</h2></div>
          <Faq items={[
            { q: 'Is the estimate the final price?', a: <p>It's what we expect to charge for the session you choose. We confirm the price with you before the visit. If the home needs much more time than planned, we tell you before carrying on.</p> },
            { q: 'Why is there a minimum?', a: <p>Travel across the Klang Valley takes time. A {minimumHours} cleaner-hour minimum keeps the hourly rate low for everyone.</p> },
            { q: 'How do I pay?', a: <p>We confirm payment details with you when we confirm your first visit.</p> },
          ]} />
        </div>
      </section>
    </>
  )
}
