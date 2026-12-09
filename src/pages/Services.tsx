import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Compare } from '../components/Compare'
import { IconArrow, serviceIcon } from '../components/Icons'
import { Photo } from '../components/Photo'
import { Recommender } from '../components/Recommender'
import { Switch } from '../components/Switch'
import { minimumHours, money, packageById } from '../config/packages'
import { services, type Audience } from '../config/services'
import { site } from '../config/site'
import { serviceCta } from '../lib/cta'
import { useEnquiry } from '../lib/enquiry'
import { useMeta } from '../lib/meta'

const weekly = packageById('weekly')!

export default function Services() {
  useMeta('Cleaning services', `Regular, deep, move-in and move-out, post-renovation and office cleaning across ${site.marketLabel}. Compare them side by side or answer three questions to find the right one.`)
  const { enquiry } = useEnquiry()
  const [who, setWho] = useState<Audience>('home')
  const list = services.filter((s) => s.audience.includes(who))

  return (
    <>
      <section className="page-hero tiles tiles--light">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li><li><span aria-current="page">Services</span></li></ol></nav>
          <h1>What kind of clean does your place need?</h1>
          <p className="lead">Five services, each with its own checklist, kit and price basis. Standard home cleaning is booked at set rates; the others are quoted once we know the job.</p>
          <div className="page-hero__actions">
            <a href="#find" className="btn btn--primary">Find my clean in 3 questions <IconArrow className="arrow" /></a>
            <a href="#compare" className="btn btn--outline">Compare side by side</a>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="list-h">
        <div className="wrap">
          <div className="section-head section-head--row">
            <h2 id="list-h" className="visually-hidden">Services for {who === 'home' ? 'homes' : 'businesses'}</h2>
            <Switch idBase="svc" label="Show services for" value={who} onChange={setWho}
              options={[{ id: 'home', label: 'Homes' }, { id: 'business', label: 'Businesses' }]} />
            <p className="small">{list.length} services for {who === 'home' ? 'condos, apartments and landed homes' : 'offices, shops, clinics and studios'}</p>
          </div>
          <div id="svc-panel" role="tabpanel" aria-labelledby={`svc-tab-${who}`} className="srows" key={who}>
            {list.map((s, i) => {
              const Icon = serviceIcon[s.slug]
              const cta = serviceCta(s, enquiry.location)
              return (
                <article key={s.slug} className={`srow ${i % 2 ? 'srow--flip' : ''}`}>
                  <div className={`srow__media photo ${i % 2 ? 'photo--drop-r' : 'photo--drop'}`}>
                    <Photo image={s.image} alt={s.imageAlt} sizes="(min-width: 1000px) 45vw, 100vw" />
                  </div>
                  <div className="srow__body">
                    <span className={`srow__icon tone-${s.tone}`} aria-hidden="true"><Icon size={24} /></span>
                    <h3 className="srow__name"><Link to={`/services/${s.slug}`}>{s.name}</Link></h3>
                    <p className="srow__tag">{s.tagline}</p>
                    <dl className="srow__facts">
                      <div><dt>Best for</dt><dd>{s.bestFor}</dd></div>
                      <div><dt>Price</dt><dd>{s.route === 'book' ? `From ${money(weekly.rate * minimumHours)} a visit (weekly, ${minimumHours} cleaner-hours)` : s.priceBasis}</dd></div>
                    </dl>
                    <div className="srow__actions">
                      <Link to={`/services/${s.slug}`} className="btn btn--outline btn--sm">What's included</Link>
                      <Link to={cta.to} className="text-link">{cta.label} <span aria-hidden="true">→</span></Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section id="find" className="section band-teal tiles" aria-labelledby="find-h">
        <div className="wrap find">
          <div className="find__text">
            <p className="eyebrow">Not sure?</p>
            <h2 id="find-h">Find the right clean</h2>
            <p>Answer a few quick questions about your place. We'll suggest a service, explain why, and carry your answers into the booking or quote so you don't type them twice.</p>
          </div>
          <Recommender />
        </div>
      </section>

      <section id="compare" className="section" aria-labelledby="cmp-h">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Compare</p>
            <h2 id="cmp-h">Side by side</h2>
            <p>Choose two or three services to see how they differ on condition, tasks, kit and price.</p>
          </div>
          <Compare />
        </div>
      </section>
    </>
  )
}
