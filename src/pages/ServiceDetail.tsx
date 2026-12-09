import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BeforeAfter } from '../components/BeforeAfter'
import { CoverageCheck } from '../components/CoverageCheck'
import { Faq } from '../components/Faq'
import { HandoverChecklist } from '../components/HandoverChecklist'
import { Hotspots, type Hotspot } from '../components/Hotspots'
import { IconArrow, serviceIcon } from '../components/Icons'
import { OfficePlanner } from '../components/OfficePlanner'
import { Photo } from '../components/Photo'
import { RegularPlanner } from '../components/RegularPlanner'
import { RenoStages, type Stage } from '../components/RenoStages'
import { Reveal } from '../components/Reveal'
import { Switch } from '../components/Switch'
import { galleryItems } from '../config/gallery'
import { hasImage } from '../config/images'
import { minimumHours, money, packageById } from '../config/packages'
import { serviceBySlug, services, type Service } from '../config/services'
import { site } from '../config/site'
import { serviceCta } from '../lib/cta'
import { useEnquiry } from '../lib/enquiry'
import { useMeta } from '../lib/meta'
import NotFound from './NotFound'

/* ---------- Shared pieces ---------- */

const quoteBasis: Record<string, string> = {
  'deep-cleaning': 'by home size and how much build-up there is',
  'move-in-move-out-cleaning': 'by unit size and condition',
  'post-renovation-cleaning': 'by floor area and scope, ideally from photos',
  'office-cleaning': 'by floor area, frequency and cleaning window',
}

function Hero({ s, extra }: { s: Service; extra?: ReactNode }) {
  const { enquiry } = useEnquiry()
  const cta = serviceCta(s, enquiry.location)
  const Icon = serviceIcon[s.slug]
  const weekly = packageById('weekly')!
  return (
    <section className={`svc-hero tone-${s.tone}`}>
      <div className="wrap svc-hero__grid">
        <div className="svc-hero__copy">
          <nav className="breadcrumb" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li><li><Link to="/services">Services</Link></li><li><span aria-current="page">{s.name}</span></li></ol></nav>
          <span className="svc-hero__icon" aria-hidden="true"><Icon size={26} /></span>
          <h1>{s.name}</h1>
          <p className="lead">{s.tagline}</p>
          <p className="svc-hero__price">
            {s.route === 'book'
              ? <><strong>From {money(weekly.rate * minimumHours)} a visit</strong> on a weekly plan · {money(packageById('one-time')!.rate * minimumHours)} one-time</>
              : <><strong>{s.slug === 'office-cleaning' ? 'Monthly quote' : 'Quoted per job'}</strong> · {quoteBasis[s.slug]}</>}
          </p>
          <div className="svc-hero__actions">
            <Link to={cta.to} className="btn btn--primary btn--lg" data-primary-cta>{cta.label} <IconArrow className="arrow" /></Link>
            {extra}
          </div>
        </div>
        <div className="svc-hero__media photo photo--drop">
          <Photo image={s.image} alt={s.imageAlt} sizes="(min-width: 1000px) 50vw, 100vw" priority />
        </div>
      </div>
    </section>
  )
}

function Scope({ s, title = "What's included" }: { s: Service; title?: string }) {
  return (
    <section className="section" aria-labelledby="scope-h">
      <div className="wrap">
        <div className="section-head"><p className="eyebrow">Scope</p><h2 id="scope-h">{title}</h2></div>
        <div className="scope">
          {s.covered.map((c) => (
            <Reveal key={c.area} className="scope__col">
              <h3>{c.area}</h3>
              <ul className="ticks">{c.tasks.map((t) => <li key={t}>{t}</li>)}</ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Limits({ s }: { s: Service }) {
  return (
    <section className="section band-air" aria-labelledby="limits-h">
      <div className="wrap two-col">
        <div>
          <p className="eyebrow">Good to know</p>
          <h2 id="limits-h" className="h2">Not part of this service</h2>
          <ul className="crosses">{s.exclusions.map((t) => <li key={t}>{t}</li>)}</ul>
          {s.addOns.length > 0 && <p className="small">Can be added: {s.addOns.join(', ').toLowerCase()}.</p>}
        </div>
        <div>
          <p className="eyebrow">Before we arrive</p>
          <h2 className="h2">How to get ready</h2>
          <ol className="prep">{s.preparation.map((t) => <li key={t}>{t}</li>)}</ol>
        </div>
      </div>
    </section>
  )
}

function WorkStrip({ s, skip = [] }: { s: Service; skip?: string[] }) {
  const items = galleryItems.filter((g) => g.service === s.slug && g.image !== s.image && !skip.includes(g.id) && !g.before).slice(0, 3)
  if (!items.length) return null
  return (
    <section className="section section--tight" aria-labelledby="work-h">
      <div className="wrap">
        <div className="section-head section-head--row">
          <div><p className="eyebrow">On the job</p><h2 id="work-h" className="h2">{s.name} in practice</h2></div>
          <Link to={`/gallery?filter=${s.gallery}`} className="text-link">See more in our work <span aria-hidden="true">→</span></Link>
        </div>
        <div className={`strip strip--${items.length}`}>
          {items.map((g) => (
            <figure key={g.id} className="strip__item">
              <div className="photo"><Photo image={g.image} alt={g.alt} sizes="(min-width: 900px) 33vw, 100vw" /></div>
              <figcaption><strong>{g.title}.</strong> {g.detail}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

function Next({ s }: { s: Service }) {
  const others = services.filter((o) => o.slug !== s.slug).slice(0, 4)
  return (
    <section className="section band-mint" aria-labelledby="next-h">
      <div className="wrap next">
        <CoverageCheck heading="Check we cover your area" service={s.slug} />
        <nav aria-labelledby="next-h" className="next__other">
          <h2 id="next-h" className="h4">Other services</h2>
          <ul>
            {others.map((o) => {
              const Icon = serviceIcon[o.slug]
              return <li key={o.slug}><Link to={`/services/${o.slug}`}><span className={`next__icon tone-${o.tone}`} aria-hidden="true"><Icon size={18} /></span>{o.name}</Link></li>
            })}
          </ul>
        </nav>
      </div>
    </section>
  )
}

function Factors({ s, intro }: { s: Service; intro: string }) {
  return (
    <div className="factors">
      <h3>What the quote depends on</h3>
      <p className="small">{intro}</p>
      <ol>{s.factors.map((f) => <li key={f}>{f}</li>)}</ol>
    </div>
  )
}

/* ---------- Regular ---------- */

const kitchenSpots: Hotspot[] = [
  { id: 'sink', label: 'Sink and tap', x: 23, y: 50, regular: ['Scrub the basin and drain cover', 'Wipe the tap and dry it to a shine'], deep: ['Descale the tap base and aerator', 'Scrub the drain area and sink edges by hand'] },
  { id: 'hob', label: 'Hob and counters', x: 51, y: 54, regular: ['Wipe the hob surface streak-free', 'Clear, wipe and reset the counters'], deep: ['Lift burnt-on rings with a hob scraper', 'Wipe behind and under counter appliances'] },
  { id: 'hood', label: 'Hood and backsplash', x: 52, y: 22, regular: ['Wipe the hood front and buttons', 'Spot-clean splashes on the backsplash'], deep: ['Degrease the hood underside and filters', 'Degrease every backsplash tile and grout line'] },
  { id: 'appliances', label: 'Microwave and kettle', x: 80, y: 47, regular: ['Wipe appliance fronts and handles'], deep: ['Clean inside the microwave', 'Descale the kettle'] },
  { id: 'cabinets', label: 'Cabinets and drawers', x: 51, y: 72, regular: ['Wipe cabinet fronts and handles'], deep: ['Wipe inside emptied cabinets and drawers', 'Clean the plinth and cabinet tops'] },
  { id: 'floor', label: 'Floor', x: 35, y: 92, regular: ['Vacuum, then mop with a fresh-water rinse'], deep: ['Scrub edges and corners by hand', 'Clean under the plinth line'] },
]

function Regular({ s }: { s: Service }) {
  return (
    <>
      <section className="section" aria-labelledby="plan-h">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Work out your visit</p>
            <h2 id="plan-h">Your home, your plan, your price</h2>
            <p>Start from the session we'd suggest for your home, then change anything. The price is per visit, and the four-weekly total shows what a plan costs you over a month.</p>
          </div>
          <RegularPlanner />
        </div>
      </section>
      <section className="section band-air" aria-labelledby="room-h">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Room by room</p>
            <h2 id="room-h">Tap a spot to see what we clean</h2>
            <p>The numbered points work with a mouse, a tap or the keyboard. Switch to deep clean to see what changes when a home needs more.</p>
          </div>
          <Hotspots image="kitchen-clean" alt="A clean white condo kitchen with a sink by the window, an induction hob under a steel hood, a microwave and a kettle" spots={kitchenSpots} title="Kitchen" withDeep />
        </div>
      </section>
      <Scope s={s} title="Every regular visit covers" />
    </>
  )
}

/* ---------- Deep ---------- */

const deepAdds: { area: string; regular: string[]; deep: string[] }[] = [
  { area: 'Kitchen', regular: ['Counters and cabinet fronts wiped', 'Hob surface wiped', 'Sink and tap cleaned'], deep: ['Hood exterior and backsplash degreased', 'Inside empty cabinets and drawers', 'Sink and drain area scrubbed'] },
  { area: 'Bathrooms', regular: ['Toilet, basin and shower cleaned', 'Mirror and fittings wiped'], deep: ['Taps, glass and tiles descaled', 'Grout lines scrubbed', 'Behind the toilet and exhaust fan cover'] },
  { area: 'Whole home', regular: ['Reachable surfaces dusted', 'Floors vacuumed and mopped'], deep: ['High ledges, fans and light fittings', 'Doors, frames, switches and skirting', 'Window tracks and inside glass', 'Under movable furniture'] },
]

function Deep({ s }: { s: Service }) {
  const [area, setArea] = useState(deepAdds[0].area)
  const a = deepAdds.find((d) => d.area === area)!
  const pair = galleryItems.find((g) => g.id === 'bath-pair')
  return (
    <>
      <section className="section" aria-labelledby="adds-h">
        <div className="wrap">
          <div className="section-head section-head--row">
            <div><p className="eyebrow">Deep versus regular</p><h2 id="adds-h">What a deep clean adds</h2></div>
            <Switch idBase="adds" label="Area" value={area} onChange={setArea} options={deepAdds.map((d) => ({ id: d.area, label: d.area }))} />
          </div>
          <div id="adds-panel" role="tabpanel" aria-labelledby={`adds-tab-${area}`} className="adds" key={area}>
            <div className="adds__col">
              <h3>Regular clean</h3>
              <ul className="ticks">{a.regular.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
            <div className="adds__plus" aria-hidden="true">+</div>
            <div className="adds__col adds__col--deep">
              <h3>Deep clean also does</h3>
              <ul className="ticks">{a.deep.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {pair && (
        <section className="section band-teal tiles feature" aria-labelledby="dba-h">
          <div className="wrap feature__grid feature__grid--flip">
            <Reveal className="feature__media">
              <BeforeAfter before={pair.before!} after={pair.image} alt={pair.alt} hint sizes="(min-width: 1080px) 58vw, 100vw" />
              <p className="feature__caption">Illustrative comparison: the same bathroom frame staged before and after, not a specific customer's home.</p>
            </Reveal>
            <Reveal className="feature__text">
              <p className="eyebrow">Bathrooms</p>
              <h2 id="dba-h">Limescale, soap film, grey grout</h2>
              <p>Glass and taps are descaled, not just wiped. Grout lines are scrubbed one at a time with a narrow brush, then rinsed so no residue dries back on.</p>
            </Reveal>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="signs-h">
        <div className="wrap signs">
          <div className="signs__media">
            <div className="photo photo--drop-r"><Photo image="grout" alt="A cleaner kneeling to scrub floor tile grout with a narrow brush" sizes="(min-width: 1000px) 45vw, 100vw" /></div>
          </div>
          <div>
            <p className="eyebrow">When to book one</p>
            <h2 id="signs-h">Signs it's time</h2>
            <ul className="ticks">{s.chooseWhen.map((c) => <li key={c}>{c}</li>)}</ul>
            <h3 className="h4 signs__sub">How it runs</h3>
            <ol className="steps-inline">
              <li><strong>Photos and details.</strong> A short form, plus a few photos if you can.</li>
              <li><strong>A fixed quote.</strong> With the team size and how long it takes.</li>
              <li><strong>Top to bottom.</strong> High dusting first, floors last.</li>
              <li><strong>Walk-through.</strong> We check the list with you before we go.</li>
            </ol>
            <Factors s={s} intro="No two homes are alike, so we quote each one. These are what move the price." />
          </div>
        </div>
      </section>
    </>
  )
}

/* ---------- Move ---------- */

const moveWho = {
  tenant: { label: 'Tenants', title: 'Getting your deposit back', points: ['Landlords check inside cabinets, tracks and bathroom grout first, so we start there', 'Book for the day after you move out and before the inspection', 'Take your own photos after we finish, for your records'] },
  owner: { label: 'Homeowners', title: 'Moving into your own place', points: ['Every cabinet and wardrobe wiped inside before your things go in', 'Bathrooms descaled after the previous occupants', 'Book after the movers if you have renovation touch-ups first'] },
  landlord: { label: 'Landlords', title: 'Ready for the next tenant', points: ['A consistent standard between tenants, ready for viewing photos', 'We can collect keys from the management office if you arrange it', 'Air-conditioner filter wash can be added to the same visit'] },
} as const

function Move({ s }: { s: Service }) {
  const [who, setWho] = useState<keyof typeof moveWho>('tenant')
  const w = moveWho[who]
  return (
    <>
      <section className="section" aria-labelledby="who-h">
        <div className="wrap who">
          <div>
            <p className="eyebrow">Who it's for</p>
            <h2 id="who-h">Moving out, moving in or between tenants</h2>
            <Switch idBase="who" label="I am a" value={who} onChange={setWho} options={(Object.keys(moveWho) as (keyof typeof moveWho)[]).map((k) => ({ id: k, label: moveWho[k].label }))} />
            <div id="who-panel" role="tabpanel" aria-labelledby={`who-tab-${who}`} className="who__panel" key={who}>
              <h3>{w.title}</h3>
              <ul className="ticks">{w.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          </div>
          <div className="who__media photo photo--drop-r"><Photo image="move-cabinet" alt="A Seri Kemas cleaner wiping the inside shelf of an empty kitchen cabinet" sizes="(min-width: 1000px) 40vw, 100vw" /></div>
        </div>
      </section>
      <section className="section band-air" aria-labelledby="check-h">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Handover checklist</p>
            <h2 id="check-h">Tick it off on the day</h2>
            <p>What we clean, and what you need to sort, in the order it happens. It works on your phone during the walk-through.</p>
          </div>
          <HandoverChecklist />
        </div>
      </section>
      <section className="section" aria-labelledby="mt-h">
        <div className="wrap two-col">
          <div>
            <p className="eyebrow">Timing</p>
            <h2 id="mt-h" className="h2">Plan around your handover date</h2>
            <ol className="timeline">
              <li><strong>A week or two before.</strong> Send the quote form with your handover date. We confirm a slot and the price.</li>
              <li><strong>Moving day.</strong> Belongings and rubbish out. Book the service lift for us if the building needs it.</li>
              <li><strong>Cleaning day.</strong> Empty unit, water and power on. Most units are done in one visit.</li>
              <li><strong>Inspection.</strong> Walk through with the landlord or agent, checklist in hand.</li>
            </ol>
          </div>
          <Factors s={s} intro="An empty unit can be priced quite closely from a few answers and photos." />
        </div>
      </section>
    </>
  )
}

/* ---------- Post-renovation ---------- */

const renoStages: Stage[] = [
  { id: 'dust', short: 'Fine dust', title: 'Vacuum the dust before anything gets wet', text: 'Renovation dust is fine enough to turn into paste on a damp cloth. It comes off every surface with a HEPA vacuum first.', tasks: ['Ledges, sills and tracks', 'Tops of doors, frames and cabinets', 'Air-conditioner covers and vents'], image: 'reno-dust', alt: 'A Seri Kemas cleaner vacuuming fine renovation dust from a window sill' },
  { id: 'surface', short: 'Surfaces', title: 'Wipe down, top to bottom', text: 'Walls, doors, switches and fittings are wiped from the ceiling down, so dust only ever falls onto areas still to be done.', tasks: ['Walls and doors wiped where safe', 'Switches, sockets and fittings', 'Light fittings and fan blades within reach'] },
  { id: 'film', short: 'Film and residue', title: 'Protective film, tape and paint spots', text: 'Film on new frames is peeled, adhesive lines are cleaned off, and light paint spots are lifted from glass and tile with blades safe for each surface.', tasks: ['Protective film peeled', 'Tape and sticker marks removed', 'Light paint spots on glass and tile'], image: 'reno-film', alt: 'Gloved hands peeling blue protective film off a new aluminium window frame' },
  { id: 'cabinets', short: 'Cabinets', title: 'Inside every cabinet and wardrobe', text: 'Sawdust settles inside built-ins. Every shelf, drawer and hinge line is vacuumed and wiped before you unpack.', tasks: ['Kitchen cabinets and drawers', 'Wardrobes and built-ins', 'Bathroom vanity and mirror cabinet'] },
  { id: 'floors', short: 'Floors', title: 'Floors, twice', text: 'One pass lifts the dust; the second clears the grout haze and footprints the first pass leaves behind.', tasks: ['First vacuum and mop', 'Grout haze wiped from new tiles', 'Second mop with clean water'], image: 'reno-floor', alt: 'Two Seri Kemas cleaners mopping newly laid tiles' },
  { id: 'final', short: 'Final check', title: 'Walk-through and touch-ups', text: 'We walk the space with you, in good light, and touch up anything missed before we leave.', tasks: ['Glass and mirrors checked in daylight', 'Fittings polished', 'Bins out and the space ready to furnish'] },
]

function Reno({ s }: { s: Service }) {
  return (
    <>
      <section className="section" aria-labelledby="stage-h">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Six stages</p>
            <h2 id="stage-h">The order matters more than the effort</h2>
            <p>Wipe before you vacuum and the dust smears. Mop before the cabinets and it settles again. This is the order we work in, every time.</p>
          </div>
          <RenoStages stages={renoStages} />
        </div>
      </section>
      <section className="section band-air" aria-labelledby="rready-h">
        <div className="wrap two-col">
          <div>
            <p className="eyebrow">Before you book</p>
            <h2 id="rready-h" className="h2">When the contractors are truly done</h2>
            <p>Book after the last contractor visit, once debris has gone. If touch-ups are still to come, we'd rather come once, after them.</p>
            <ul className="ticks">{s.chooseWhen.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
          <Factors s={s} intro="Photos of each room are the quickest way to an accurate quote. You can attach them in the quote form." />
        </div>
      </section>
    </>
  )
}

/* ---------- Office ---------- */

function Office({ s }: { s: Service }) {
  return (
    <>
      <section className="section band-teal tiles" aria-labelledby="op-h">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Start your quote here</p>
            <h2 id="op-h">Set your schedule</h2>
            <p>Choose how often and when. The week below shows where we fit around your hours, and your answers start the quote form for you.</p>
          </div>
          <OfficePlanner />
        </div>
      </section>
      <Scope s={s} title="Each visit covers" />
      <section className="section band-air" aria-labelledby="bld-h">
        <div className="wrap signs">
          <div className="signs__media"><div className="photo photo--drop-r">{hasImage('office-night')
            ? <Photo image="office-night" alt="A Seri Kemas cleaner vacuuming office carpet after hours" sizes="(min-width: 1000px) 45vw, 100vw" />
            : <Photo image="team" alt="Five Seri Kemas cleaners in teal uniforms standing together in a building lobby" sizes="(min-width: 1000px) 45vw, 100vw" />}</div></div>
          <div>
            <p className="eyebrow">Working with your building</p>
            <h2 id="bld-h">Set up once, then it just happens</h2>
            <ul className="ticks">
              <li>We register the team with building management and security</li>
              <li>Access cards and keys are signed for and kept with the team lead</li>
              <li>Secure rooms you tell us about stay closed</li>
              <li>The same team on each visit, briefed on your layout</li>
              <li>One monthly invoice for the schedule you agree</li>
            </ul>
            <Factors s={s} intro="Office quotes are monthly, for the schedule you choose." />
          </div>
        </div>
      </section>
    </>
  )
}

/* ---------- Page ---------- */

const faqs: Record<string, { q: string; a: string }[]> = {
  'regular-home-cleaning': [
    { q: 'Will I get the same cleaner each time?', a: 'On weekly and fortnightly plans we send the same cleaner where we can, and tell you beforehand if that changes.' },
    { q: 'What if my home needs more than upkeep?', a: 'If it has been a while, start with a deep clean. Regular visits then keep it at that level for less time each visit.' },
  ],
  'deep-cleaning': [
    { q: 'How long does a deep clean take?', a: 'It depends on the home and its condition. We tell you the team size and how long to expect with your quote.' },
    { q: 'Do I need to empty my cabinets?', a: 'Only the ones you want cleaned inside. We do not move your belongings in and out of cupboards.' },
  ],
  'move-in-move-out-cleaning': [
    { q: 'Does the unit need to be empty?', a: 'Yes, or nearly. Furniture left behind can stay, but we cannot clean inside cabinets that are still full.' },
    { q: 'Can you guarantee my deposit?', a: 'No one can promise that; the landlord decides. We clean to the checklist above, which covers what inspections usually look at.' },
  ],
  'post-renovation-cleaning': [
    { q: 'Can you remove cement or construction debris?', a: 'No. Debris removal and heavy cement are the contractor\'s job. We handle dust and light residue afterwards.' },
    { q: 'Is one visit enough?', a: 'Usually, for a home. Very dusty jobs may need a second, shorter visit once dust has settled. We say so in the quote.' },
  ],
  'office-cleaning': [
    { q: 'Do you clean during working hours?', a: 'We can, but before opening or after closing is quicker and less disruptive. You choose in the quote.' },
    { q: 'Do you supply toilet paper and soap?', a: 'We refill what you provide. Consumables are not included in the quote.' },
  ],
}

export default function ServiceDetail() {
  const { slug } = useParams()
  const s = serviceBySlug(slug)
  useMeta(s ? `${s.name} in Kuala Lumpur and the Klang Valley` : 'Service not found', s?.metaDescription ?? `${site.businessName} services`)
  if (!s) return <NotFound />

  const body = {
    'regular-home-cleaning': <Regular s={s} />,
    'deep-cleaning': <Deep s={s} />,
    'move-in-move-out-cleaning': <Move s={s} />,
    'post-renovation-cleaning': <Reno s={s} />,
    'office-cleaning': <Office s={s} />,
  }[s.slug]

  const compare = <Link to="/services#compare" className="btn btn--outline btn--lg">Compare services</Link>
  return (
    <>
      <Hero s={s} extra={s.slug === 'office-cleaning' ? <a href="#op-h" className="btn btn--outline btn--lg">Set your schedule</a> : compare} />
      {body}
      {s.slug !== 'regular-home-cleaning' && s.slug !== 'office-cleaning' && s.slug !== 'post-renovation-cleaning' && <Scope s={s} />}
      <Limits s={s} />
      <WorkStrip s={s} skip={s.slug === 'move-in-move-out-cleaning' ? ['move-cabinet'] : s.slug === 'office-cleaning' ? ['office-desks'] : s.slug === 'post-renovation-cleaning' ? ['reno-dust', 'reno-film'] : ['grout']} />
      <section className="section section--tight" aria-labelledby="sfaq-h">
        <div className="wrap wrap--mid faq-wrap">
          <div><p className="eyebrow">Questions</p><h2 id="sfaq-h" className="h2">About {s.name.toLowerCase()}</h2></div>
          <Faq items={faqs[s.slug].map((f) => ({ q: f.q, a: <p>{f.a}</p> }))} />
        </div>
      </section>
      <Next s={s} />
    </>
  )
}

