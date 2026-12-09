import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BeforeAfter } from '../components/BeforeAfter'
import { CoverageCheck } from '../components/CoverageCheck'
import { CoverageMap } from '../components/CoverageMap'
import { Faq } from '../components/Faq'
import { IconArrow, IconCheck } from '../components/Icons'
import { Photo } from '../components/Photo'
import { PriceLadder } from '../components/PriceLadder'
import { Reveal } from '../components/Reveal'
import { SessionFinder } from '../components/SessionFinder'
import { featuredPairId, galleryItems } from '../config/gallery'
import { minimumHours, money, packageById, suppliesFee } from '../config/packages'
import { services } from '../config/services'
import { site } from '../config/site'
import { useMeta } from '../lib/meta'

const weekly = packageById('weekly')!
const priceText = (slug: string) =>
  slug === 'regular-home-cleaning' ? `From ${money(weekly.rate * minimumHours)} a visit` : slug === 'office-cleaning' ? 'Monthly quote' : 'Quoted per job'

function ServiceIndex() {
  const [active, setActive] = useState(0)
  return (
    <div className="sindex">
      <ol className="sindex__list">
        {services.map((s, i) => (
          <li key={s.slug}>
            <Link to={`/services/${s.slug}`} className={`sindex__item ${active === i ? 'is-active' : ''}`}
              onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
              <span className="sindex__num" aria-hidden="true">0{i + 1}</span>
              <span className="sindex__thumb" aria-hidden="true"><Photo image={s.image} alt="" sizes="96px" /></span>
              <span className="sindex__main">
                <span className="sindex__name">{s.name}</span>
                <span className="sindex__tag">{s.tagline}</span>
              </span>
              <span className="sindex__price">{priceText(s.slug)}</span>
              <IconArrow className="sindex__arrow" />
            </Link>
          </li>
        ))}
      </ol>
      <div className="sindex__media" aria-hidden="true">
        {services.map((s, i) => (
          <div key={s.slug} className={`sindex__frame ${active === i ? 'is-active' : ''}`}>
            <Photo image={s.image} alt="" sizes="(min-width: 1000px) 40vw, 1px" focus={s.slug === 'move-in-move-out-cleaning' ? '40% 50%' : undefined} />
          </div>
        ))}
      </div>
    </div>
  )
}

const practices = [
  { t: 'You know who is coming', d: 'We send the names of the cleaners on your visit before the day, so the guardhouse and you both know who to expect.' },
  { t: 'Bathroom cloths never touch the kitchen', d: 'Cloths are colour-coded by room and washed after every visit. The toilet brush stays in the bathroom kit.' },
  { t: 'A checklist for every room', d: 'The team works from the same room checklist on every visit, and walks you through it before they leave if you are home.' },
  { t: 'The price is agreed before the clean', d: 'Your estimate is confirmed with you before anything is booked. If the job needs more time than planned, we ask first.' },
]

export default function Home() {
  useMeta('Home and office cleaning in Kuala Lumpur and the Klang Valley',
    `Regular, deep, move-out, post-renovation and office cleaning across ${site.marketLabel}. See your price per visit, from ${money(weekly.rate * minimumHours)}, before you book.`)
  const pair = galleryItems.find((g) => g.id === featuredPairId) ?? galleryItems.find((g) => g.before)
  const [pin, setPin] = useState<string>()

  return (
    <>
      <section className="hero">
        <div className="wrap hero__grid">
          <div className="hero__copy">
            <p className="eyebrow">Home and office cleaning · Klang Valley</p>
            <h1 className="hero__title">Come home to a place that's <span className="swash">kemas</span>.</h1>
            <p className="hero__def"><span lang="ms">kemas</span> <span aria-hidden="true">·</span> <em>adj.</em> neat, orderly, well kept</p>
            <p className="lead hero__lead">
              Uniformed cleaners for condos, landed homes and offices from Kepong to Putrajaya. Pick your home, see the price per visit, and send a request in a few minutes.
            </p>
            <ul className="hero__facts">
              <li><IconCheck size={18} /> Weekly from {money(weekly.rate * minimumHours)} a visit</li>
              <li><IconCheck size={18} /> Your supplies, or ours for +{money(suppliesFee)}</li>
              <li><IconCheck size={18} /> Nothing is booked until we confirm the time with you</li>
            </ul>
          </div>
          <div className="hero__media">
            <div className="photo photo--drop hero__photo">
              <Photo image="hero" alt="Two Seri Kemas cleaners at work in a condo kitchen overlooking the Kuala Lumpur skyline" sizes="(min-width: 1080px) 55vw, 100vw" priority focus="60% 50%" />
            </div>
            <p className="hero__tag" aria-hidden="true"><span className="hero__tag-dot" /> Same uniform, same checklist, every visit</p>
          </div>
        </div>
        <div className="wrap hero__finder" data-primary-cta>
          <SessionFinder />
        </div>
      </section>

      <section className="section" aria-labelledby="price-h">
        <div className="wrap split split--price">
          <Reveal className="split__text">
            <p className="eyebrow">How pricing works</p>
            <h2 id="price-h">One hourly rate. It drops the more often we come.</h2>
            <p>
              You pay for <strong>cleaner-hours</strong>: the number of cleaners times the hours they work. The smallest booking is {minimumHours} cleaner-hours,
              so one cleaner for {minimumHours} hours, or two cleaners for 2 hours each.
            </p>
            <p>Bring us in weekly and every hour costs {money(packageById('one-time')!.rate - weekly.rate)} less than a one-off visit.</p>
            <Link to="/pricing" className="text-link">Full pricing, extras and examples <span aria-hidden="true">→</span></Link>
          </Reveal>
          <Reveal className="split__tool">
            <PriceLadder />
          </Reveal>
        </div>
      </section>

      <section className="section band-air" aria-labelledby="svc-h">
        <div className="wrap">
          <div className="section-head section-head--row">
            <div>
              <p className="eyebrow">Services</p>
              <h2 id="svc-h">Five kinds of clean, each done its own way</h2>
            </div>
            <Link to="/services#find" className="btn btn--outline">Help me choose <IconArrow className="arrow" /></Link>
          </div>
          <ServiceIndex />
        </div>
      </section>

      <section className="section band-teal tiles feature" aria-labelledby="ba-h">
        <div className="wrap feature__grid">
          <Reveal className="feature__text">
            <p className="eyebrow">Deep cleaning</p>
            <h2 id="ba-h">{pair ? 'Drag across to see the difference' : 'For the build-up a weekly clean misses'}</h2>
            <p>{pair ? 'The same kitchen before and after a deep clean: hood and backsplash degreased, hob cleared, sink descaled and every counter wiped down.' : 'Hoods and backsplashes degreased, hobs cleared of burnt-on spills, sinks descaled and every counter wiped down.'}</p>
            <ul className="ticks">
              <li>Kitchen, bathrooms and the rest of the home in one visit</li>
              <li>Degreasers and descalers brought by the team</li>
              <li>Quoted per job, ideally from a couple of photos</li>
            </ul>
            <div className="feature__actions">
              <Link to="/services/deep-cleaning" className="btn btn--sun">See what a deep clean covers <IconArrow className="arrow" /></Link>
              <Link to="/gallery?filter=deep" className="btn btn--ghost-inverse">More of our work</Link>
            </div>
          </Reveal>
          <Reveal className="feature__media">
            {pair ? (
              <>
                <BeforeAfter before={pair.before!} after={pair.image} alt={pair.alt} hint sizes="(min-width: 1080px) 58vw, 100vw" />
                <p className="feature__caption">Illustrative comparison. The same frame before and after, staged to show a typical deep clean, not a specific customer's home.</p>
              </>
            ) : (
              <div className="photo"><Photo image="hood" alt="A Seri Kemas cleaner degreasing the underside of a cooker hood" sizes="(min-width: 1080px) 58vw, 100vw" /></div>
            )}
          </Reveal>
        </div>
      </section>

      <section className="section" aria-labelledby="door-h">
        <div className="wrap door">
          <Reveal className="door__media">
            <div className="photo photo--drop-r"><Photo image="kit" alt="The Seri Kemas cleaning kit laid out: caddy, colour-coded microfibre cloths, spray bottles, gloves, brushes, squeegee and shoe covers" sizes="(min-width: 1000px) 45vw, 100vw" /></div>
            <p className="door__caption">What the team brings when you add supplies: everything in one caddy, shoe covers included.</p>
          </Reveal>
          <Reveal className="door__text">
            <p className="eyebrow">Who comes to your door</p>
            <h2 id="door-h">The same habits on every visit</h2>
            <ol className="practice">
              {practices.map((p, i) => (
                <li key={p.t}>
                  <span className="practice__n" aria-hidden="true">{i + 1}</span>
                  <div><h3 className="practice__t">{p.t}</h3><p>{p.d}</p></div>
                </li>
              ))}
            </ol>
            <Link to="/about" className="text-link">About Seri Kemas <span aria-hidden="true">→</span></Link>
          </Reveal>
        </div>
      </section>

      <section className="section band-mint" aria-labelledby="area-h">
        <div className="wrap area">
          <div className="area__text">
            <p className="eyebrow">Coverage</p>
            <h2 id="area-h">From Kepong down to Putrajaya</h2>
            <p>{site.coverage.reduce((n, g) => n + g.areas.length, 0)} areas across {site.coverage.length} parts of the Klang Valley, plus a few just outside on request. Tap a dot or type your postcode.</p>
            <CoverageCheck preset={pin} compact />
            <Link to="/coverage" className="text-link">Every area and postcode <span aria-hidden="true">→</span></Link>
          </div>
          <div className="area__map">
            <CoverageMap selected={pin} onSelect={setPin} />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-h">
        <div className="wrap wrap--mid faq-wrap">
          <div>
            <p className="eyebrow">Questions</p>
            <h2 id="faq-h">Before you book</h2>
            <p>Anything else? <Link to="/contact">Get in touch</Link>.</p>
          </div>
          <Faq items={[
            { q: 'Do I need to be home?', a: <p>No. Many customers leave a key with the guardhouse or use a lockbox. Tell us how to get in when you book, and we send the team's names beforehand.</p> },
            { q: 'What is the difference between cleaner-hours and time on site?', a: <p>Cleaner-hours are what you pay for: cleaners × hours. Time on site is how long the team is there. Two cleaners working 3 hours each is 6 cleaner-hours, but the team is only at your home for about 3 hours.</p> },
            { q: 'Do you bring cleaning supplies?', a: <p>If you'd like. It's {money(suppliesFee)} a visit for products, a vacuum, mop and bucket, cloths and brushes. Otherwise we use what you have at home.</p> },
            { q: 'Can I keep the same cleaner?', a: <p>On a weekly or fortnightly plan we send the same cleaner where we can, and tell you beforehand if that changes.</p> },
            { q: 'Is my booking confirmed when I send the form?', a: <p>Not yet. The form sends a request with your preferred time. We check the schedule and reply to confirm the time and price before anything is booked.</p> },
          ]} />
        </div>
      </section>
    </>
  )
}
