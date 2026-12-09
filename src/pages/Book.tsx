import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatedNumber } from '../components/AnimatedNumber'
import { Calendar } from '../components/Calendar'
import { ContactFields, DeliveryNotice, DeliveryPanel, Field, Group, Progress, Received, Review, describedBy } from '../components/form'
import { IconCondo, IconTerrace, IconTownhouse, IconChevron } from '../components/Icons'
import { Stepper } from '../components/Stepper'
import {
  equipmentList, estimate, extras, homeSizes, hoursText, minimumHours, money, packageById, recurringIds,
  sizeById, suggestSession, suppliesFee, visitsPerMonth, type Frequency,
} from '../config/packages'
import { site } from '../config/site'
import { checkCoverage } from '../lib/coverage'
import { addDays, asksForContact, contactErrors, formatDate, tomorrow, ymd } from '../lib/delivery'
import { useEnquiry, type Booking } from '../lib/enquiry'
import { useMeta } from '../lib/meta'
import { track } from '../lib/track'

type Errors = Record<string, string | undefined>

const timeSlots = [
  { id: 'morning', label: 'Morning', note: '8 am to 12 pm' },
  { id: 'afternoon', label: 'Afternoon', note: '1 pm to 5 pm' },
  { id: 'either', label: 'Either', note: 'Whichever is free first' },
]
const homeTypes = [
  { id: 'condo', label: 'Condo or apartment', short: 'Condo', Icon: IconCondo },
  { id: 'landed', label: 'Landed house', short: 'Landed', Icon: IconTerrace },
  { id: 'townhouse', label: 'Townhouse', short: 'Townhouse', Icon: IconTownhouse },
]
const sizeShort: Record<string, string> = { 'studio-1': 'Studio or 1', '2-bed': '2', '3-bed': '3', '4-bed': '4', '5-bed': '5+' }
const planOrder: Frequency[] = ['weekly', 'fortnightly', 'monthly', 'one-time']

export default function Book() {
  useMeta('Book a home clean', `Choose a one-time or recurring home clean, see the price per visit and request a preferred time with ${site.businessName}.`)
  const { enquiry, updateBooking, updateContact, setLocation, setService, resetBooking } = useEnquiry()
  const b = enquiry.booking
  const [params] = useSearchParams()
  const withContact = asksForContact()
  const steps = ['Plan and area', 'Your home', 'Date and time', ...(withContact ? ['Your details'] : []), 'Review']
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Errors>({})
  const [delivered, setDelivered] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const first = useRef(true)

  useEffect(() => {
    const p: Partial<Booking> = {}
    const plan = params.get('plan')
    if (plan && packageById(plan)) p.frequency = plan as Frequency
    const type = params.get('type')
    if (type && homeTypes.some((t) => t.id === type)) p.propertyType = type
    const size = params.get('size')
    if (size && sizeById(size)) p.size = size
    if (p.propertyType || p.size) {
      const s = suggestSession(p.size ?? b.size, (p.propertyType ?? b.propertyType) === 'landed')
      if (s && !b.cleaners) { p.cleaners = s.cleaners; p.hours = s.hours }
    }
    if (Object.keys(p).length) updateBooking(p)
    const loc = params.get('location')
    if (loc) setLocation(loc.slice(0, 60))
    setService('regular-home-cleaning')
    track('form_start', { form: 'booking' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  useEffect(() => {
    if (first.current) { first.current = false; return }
    headingRef.current?.focus()
  }, [step, delivered])

  const landed = b.propertyType === 'landed'
  const suggestion = suggestSession(b.size, landed)
  const freq = (b.frequency || 'weekly') as Frequency
  const hasSession = !!(b.cleaners && b.hours)
  const est = estimate(freq, hasSession ? b.cleaners : 1, hasSession ? b.hours : minimumHours, b.extras, b.supplies === 'team')
  const coverage = checkCoverage(enquiry.location)
  const recurring = recurringIds.includes(b.frequency as Frequency)
  const reviewStep = steps.length - 1
  const contactStep = withContact ? 3 : -1

  const set = (p: Partial<Booking>) => {
    updateBooking(p)
    setErrors((e) => { const n = { ...e }; Object.keys(p).forEach((k) => delete n[k]); return n })
  }
  /** Changing the home resets the session to the new suggestion. */
  const setHome = (p: Partial<Booking>) => {
    const next = { ...b, ...p }
    const s = suggestSession(next.size, next.propertyType === 'landed')
    set({ ...p, cleaners: s?.cleaners ?? b.cleaners, hours: s?.hours ?? b.hours })
  }

  const validate = (): Errors => {
    const e: Errors = {}
    if (step === 0) {
      if (!b.frequency) e.frequency = 'Choose one-time or how often you would like us.'
      if (!enquiry.location.trim()) e.location = 'Enter your area or postcode.'
      else if (coverage.status === 'invalid') e.location = `That isn't a postcode. Use ${site.postcode.hint}, or type your area name.`
    }
    if (step === 1) {
      if (!b.propertyType) e.propertyType = 'Choose the type of home.'
      if (!b.size) e.size = 'Choose the number of bedrooms.'
      if (!b.supplies) e.supplies = 'Choose who brings the cleaning supplies.'
    }
    if (step === 2) {
      if (!b.date) e.date = recurring ? 'Pick a date for the first visit.' : 'Pick a date.'
      else if (b.date < tomorrow()) e.date = 'Pick a date from tomorrow onwards.'
      if (!b.time) e.time = 'Choose a time of day.'
    }
    if (step === contactStep) Object.assign(e, contactErrors(enquiry.contact))
    return e
  }

  const next = (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    const firstKey = Object.keys(e)[0]
    if (firstKey) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus())
      return
    }
    if (step === 0) { track('package_select', { plan: b.frequency }); track('coverage_result', { result: coverage.status }) }
    track('form_step', { form: 'booking', step: step + 2 })
    setStep((s) => Math.min(reviewStep, s + 1))
  }
  const back = () => { setErrors({}); setStep((s) => Math.max(0, s - 1)) }

  const pkg = packageById(b.frequency)
  const typeLabel = homeTypes.find((t) => t.id === b.propertyType)?.label ?? ''
  const extraLabels = extras.filter((x) => b.extras.includes(x.id)).map((x) => x.label)
  const slot = timeSlots.find((t) => t.id === b.time)
  const covNote = coverage.status === 'covered' ? '' : coverage.status === 'nearby' ? ' (on request: we confirm travel first)' : ' (we confirm coverage first)'

  const summary = [
    `Booking request for ${site.businessName}`,
    `Plan: ${pkg?.label ?? ''}${pkg ? ` (${money(pkg.rate)} per cleaner-hour)` : ''}`,
    `Area: ${enquiry.location.trim()}${covNote}`,
    `Home: ${typeLabel}, ${sizeById(b.size)?.label ?? ''}`,
    `Session: ${b.cleaners} ${b.cleaners === 1 ? 'cleaner' : 'cleaners'}, about ${hoursText(est.onSite)} on site (${est.cleanerHours} cleaner-hours)`,
    extraLabels.length ? `Extras: ${extraLabels.join(', ')}` : 'Extras: none',
    `Supplies and equipment: ${b.supplies === 'team' ? `brought by the team (${money(suppliesFee)})` : 'provided at home'}`,
    `Estimate: ${money(est.total)} per visit, to be confirmed`,
    `Preferred ${recurring ? 'first visit' : 'date'}: ${b.date ? formatDate(b.date) : ''}, ${slot ? `${slot.label.toLowerCase()} (${slot.note.toLowerCase()})` : ''} (not yet confirmed)`,
    ...(b.note.trim() ? [`Notes: ${b.note.trim()}`] : []),
  ].join('\n')

  if (delivered) {
    return <Received kind="booking" name={enquiry.contact.name} replyBy={enquiry.contact.replyBy} headingRef={headingRef}
      onReset={() => { resetBooking(); setDelivered(false); setStep(0) }} />
  }

  const oneTime = estimate('one-time', est.cleanerHours, 1, [], b.supplies === 'team')
  const estimateBody = (
    <>
      <dl className="est__lines">
        <div><dt>Plan</dt><dd>{pkg ? pkg.label : <span className="muted">Choose a plan</span>}</dd></div>
        <div><dt>Home</dt><dd>{b.propertyType && b.size ? `${homeTypes.find((t) => t.id === b.propertyType)?.short}, ${sizeById(b.size)?.label.toLowerCase()}` : <span className="muted">Step 2</span>}</dd></div>
        <div><dt>Team</dt><dd>{hasSession ? `${b.cleaners} × ${hoursText(b.hours)}, ~${hoursText(est.onSite)} on site` : <span className="muted">Step 2</span>}</dd></div>
        <div><dt>Labour</dt><dd>{est.cleanerHours} cleaner-hours × {money(est.rate)}</dd></div>
        {b.supplies === 'team' && <div><dt>Supplies</dt><dd>{money(suppliesFee)}</dd></div>}
        {b.date && <div><dt>Preferred</dt><dd>{formatDate(b.date)}{slot ? `, ${slot.label.toLowerCase()}` : ''}</dd></div>}
      </dl>
      {pkg && b.frequency !== 'one-time' && (
        <p className="est__save">Saves <strong>{money(oneTime.total - est.total)}</strong> a visit against one-time{visitsPerMonth[freq] > 1 && <>, <strong>{money((oneTime.total - est.total) * visitsPerMonth[freq])}</strong> every 4 weeks</>}.</p>
      )}
      <p className="est__fine">An estimate, confirmed with you before anything is booked.</p>
    </>
  )

  return (
    <>
      <section className="flow-head">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li><li><Link to="/services/regular-home-cleaning">Regular home cleaning</Link></li><li><span aria-current="page">Book</span></li></ol></nav>
          <h1>Book a home clean</h1>
          <DeliveryNotice kind="booking" />
        </div>
      </section>

      <section className="flow">
        <div className="wrap flow__grid">
          <div className="flow__main">
            <Progress steps={steps} current={step} onStep={(i) => { setErrors({}); setStep(i) }} />
            <form ref={formRef} className="flow__form" noValidate onSubmit={next}>
              <div key={step} className="flow__panel">
                <h2 ref={headingRef} tabIndex={-1} className="flow__title">
                  <span className="flow__count">{step === reviewStep ? 'Last check' : `Step ${step + 1} of ${steps.length}`}</span>
                  {step === reviewStep ? 'Review your booking request' : steps[step]}
                </h2>

                {step === 0 && (
                  <>
                    <Group name="frequency" label="How often?" error={errors.frequency}>
                      <div className="plans">
                        {planOrder.map((id) => {
                          const p = packageById(id)!
                          const save = (packageById('one-time')!.rate - p.rate) * minimumHours
                          return (
                            <label key={id} className={`plan ${id === 'weekly' ? 'plan--best' : ''}`}>
                              <input type="radio" name="frequency" value={id} checked={b.frequency === id} onChange={() => set({ frequency: id })} />
                              <span className="plan__body">
                                {id === 'weekly' && <span className="plan__flag">Lowest rate</span>}
                                <span className="plan__name">{p.label}</span>
                                <span className="plan__price"><strong>{money(p.rate * minimumHours)}</strong> <small>a visit</small></span>
                                <span className="plan__rate">{money(p.rate)} per cleaner-hour, minimum {minimumHours}</span>
                                <span className="plan__note">{save > 0 ? `${money(save)} less than one-time` : p.note}</span>
                              </span>
                            </label>
                          )
                        })}
                      </div>
                    </Group>
                    <Field id="location" label={`Area or ${site.postcode.label.toLowerCase()}`} error={errors.location} hint={`For example Mont Kiara, or a postcode (${site.postcode.hint})`}>
                      <input id="location" name="location" className="input input--wide" type="text" autoComplete="postal-code" value={enquiry.location}
                        onChange={(e) => { setLocation(e.target.value); setErrors((x) => ({ ...x, location: undefined })) }}
                        aria-invalid={!!errors.location || undefined} aria-describedby={describedBy('location', errors.location, true)} />
                    </Field>
                    <div aria-live="polite" className="inline-status">
                      {!errors.location && coverage.status === 'covered' && <p className="status status--ok">We cover {coverage.area.name}.</p>}
                      {!errors.location && coverage.status === 'nearby' && <p className="status status--ask">{coverage.area.name} is just outside our regular area. Send your request and we'll confirm travel first.</p>}
                      {!errors.location && coverage.status === 'unknown' && enquiry.location.trim().length > 2 && (
                        <p className="status status--ask">{enquiry.location.trim()} is not on our list. You can still send this and we'll confirm coverage first.</p>
                      )}
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <Group name="propertyType" label="Type of home" error={errors.propertyType}>
                      <div className="homes">
                        {homeTypes.map(({ id, label, Icon }) => (
                          <label key={id} className="home-opt">
                            <input type="radio" name="propertyType" value={id} checked={b.propertyType === id} onChange={() => setHome({ propertyType: id })} />
                            <span><Icon size={40} /><span>{label}</span></span>
                          </label>
                        ))}
                      </div>
                    </Group>
                    <Group name="size" label="Bedrooms" error={errors.size}>
                      <div className="pill-group">
                        {homeSizes.map((h) => (
                          <label key={h.id} className="pill">
                            <input type="radio" name="size" value={h.id} checked={b.size === h.id} onChange={() => setHome({ size: h.id })} aria-label={h.label} />
                            <span>{sizeShort[h.id]}</span>
                          </label>
                        ))}
                      </div>
                    </Group>

                    {suggestion && hasSession && (
                      <div className="session">
                        <div className="session__head">
                          <p className="session__title">Your session</p>
                          {(suggestion.cleaners !== b.cleaners || suggestion.hours !== b.hours) && (
                            <button type="button" className="text-link" onClick={() => set({ cleaners: suggestion.cleaners, hours: suggestion.hours })}>
                              Back to our suggestion ({suggestion.cleaners} × {hoursText(suggestion.hours)})
                            </button>
                          )}
                        </div>
                        <div className="session__controls">
                          <Stepper label="Cleaners" value={b.cleaners} min={1} max={3} onChange={(v) => set({ cleaners: v })} name="cleaners" />
                          <Stepper label="Hours each" value={b.hours} min={2} max={8} onChange={(v) => set({ hours: v })} format={hoursText} name="hours" />
                        </div>
                        <div className="session__math" aria-live="polite">
                          <span className="session__chip"><strong>{est.cleanerHours}</strong> cleaner-hours you pay for</span>
                          <span className="session__chip"><strong>~{hoursText(est.onSite)}</strong> the team is at your home</span>
                        </div>
                        {b.cleaners * b.hours < minimumHours && <p className="status status--ask">The smallest booking is {minimumHours} cleaner-hours, so the price uses {minimumHours}.</p>}
                      </div>
                    )}

                    <Group name="extras" label="Extras (optional)" hint="Each adds time to the session, at your plan's hourly rate.">
                      <div className="extras">
                        {extras.map((x) => (
                          <label key={x.id} className="extra">
                            <input type="checkbox" name="extras" checked={b.extras.includes(x.id)}
                              onChange={(e) => set({ extras: e.target.checked ? [...b.extras, x.id] : b.extras.filter((i) => i !== x.id) })} />
                            <span><span>{x.label}</span><small>+{hoursText(x.addHours)} · {money(x.addHours * est.rate)}</small></span>
                          </label>
                        ))}
                      </div>
                    </Group>

                    <Group name="supplies" label="Cleaning supplies and equipment" error={errors.supplies}>
                      <div className="supplies">
                        <label className="choice">
                          <input type="radio" name="supplies" value="team" checked={b.supplies === 'team'} onChange={() => set({ supplies: 'team' })} />
                          <span className="choice__body">
                            <span className="choice__title">We bring everything <span className="choice__price">+{money(suppliesFee)}</span></span>
                            <span className="choice__text">{equipmentList.join(', ')}.</span>
                          </span>
                        </label>
                        <label className="choice">
                          <input type="radio" name="supplies" value="own" checked={b.supplies === 'own'} onChange={() => set({ supplies: 'own' })} />
                          <span className="choice__body">
                            <span className="choice__title">I'll provide them <span className="choice__price">RM 0</span></span>
                            <span className="choice__text">Leave out products, a vacuum, a mop and a bucket for the team.</span>
                          </span>
                        </label>
                      </div>
                    </Group>
                  </>
                )}

                {step === 2 && (
                  <>
                    <p className="form-intro">Pick the day that suits you. Nothing is booked yet: we check the schedule and reply to confirm.</p>
                    <div className={`field ${errors.date ? 'has-error' : ''}`}>
                      <p className="field-label" id="date-label">{recurring ? 'Preferred date for the first visit' : 'Preferred date'}</p>
                      <Calendar value={b.date} onChange={(d) => set({ date: d })} min={tomorrow()} max={ymd(addDays(new Date(), 60))}
                        label={recurring ? 'Preferred date for the first visit' : 'Preferred date'} invalid={!!errors.date} describedBy={errors.date ? 'date-error' : undefined} />
                      <p className="field-hint" aria-live="polite">{b.date ? `Selected: ${formatDate(b.date)}` : 'Choose any day up to 60 days ahead.'}</p>
                      {errors.date && <p id="date-error" className="field-error">{errors.date}</p>}
                    </div>
                    <Group name="time" label="Time of day" error={errors.time}>
                      <div className="slots">
                        {timeSlots.map((t) => (
                          <label key={t.id} className="slot">
                            <input type="radio" name="time" value={t.id} checked={b.time === t.id} onChange={() => set({ time: t.id })} />
                            <span><strong>{t.label}</strong><small>{t.note}</small></span>
                          </label>
                        ))}
                      </div>
                    </Group>
                    {recurring && <p className="small">After the first visit we agree a regular {pkg?.short.toLowerCase()} day and time with you.</p>}
                    <Field id="note" label="Anything we should know? (optional)" hint="Access, pets, parking, rooms to skip.">
                      <textarea id="note" name="note" className="input" rows={3} maxLength={500} value={b.note}
                        onChange={(e) => set({ note: e.target.value })} aria-describedby="note-hint" />
                    </Field>
                  </>
                )}

                {step === contactStep && (
                  <ContactFields contact={enquiry.contact} errors={errors} onChange={(p) => { updateContact(p); setErrors({}) }} />
                )}

                {step === reviewStep && (
                  <>
                    <div className="review-total">
                      <span>Estimated per visit</span>
                      <strong>{money(est.total)}</strong>
                      <small>{est.cleanerHours} cleaner-hours × {money(est.rate)}{b.supplies === 'team' ? ` + ${money(suppliesFee)} supplies` : ''}</small>
                    </div>
                    <Review onEdit={(s) => { setErrors({}); setStep(s) }} items={[
                      { label: 'Plan', value: `${pkg?.label} · ${money(est.rate)} per cleaner-hour`, step: 0 },
                      { label: 'Area', value: enquiry.location.trim() + covNote, step: 0 },
                      { label: 'Home', value: `${typeLabel} · ${sizeById(b.size)?.label}`, step: 1 },
                      { label: 'Session', value: `${b.cleaners} ${b.cleaners === 1 ? 'cleaner' : 'cleaners'} · about ${hoursText(est.onSite)} on site · ${est.cleanerHours} cleaner-hours`, step: 1 },
                      { label: 'Extras', value: extraLabels.join(', ') || 'None', step: 1 },
                      { label: 'Supplies', value: b.supplies === 'team' ? `Brought by the team (${money(suppliesFee)})` : 'Provided at home', step: 1 },
                      { label: recurring ? 'First visit' : 'Date', value: `${formatDate(b.date)}, ${slot?.label.toLowerCase()} (${slot?.note.toLowerCase()})`, step: 2 },
                      { label: 'Notes', value: b.note.trim(), step: 2 },
                      ...(withContact ? [{ label: 'Reply to', value: `${enquiry.contact.name.trim()}, ${enquiry.contact.replyBy === 'email' ? enquiry.contact.email.trim() : enquiry.contact.phone.trim()}`, step: contactStep }] : []),
                    ]} />
                    <DeliveryPanel kind="booking" summary={summary} contact={withContact ? enquiry.contact : null}
                      payload={{ booking: b, location: enquiry.location, estimate: est.total }} onDelivered={() => setDelivered(true)} />
                  </>
                )}
              </div>

              <div className="flow__nav">
                {step > 0 && <button type="button" className="btn btn--outline" onClick={back}>Back</button>}
                {step < reviewStep && <button type="submit" className="btn btn--primary btn--lg">{step === reviewStep - 1 ? 'Review your request' : 'Continue'}</button>}
              </div>
            </form>
          </div>

          <aside className="est" aria-label="Your estimate">
            <div className="est__card">
              <p className="est__label">{pkg ? `${pkg.short} · per visit` : 'Per visit, from'}</p>
              <p className="est__price"><span>RM</span><AnimatedNumber value={est.total} /></p>
              {estimateBody}
            </div>
            <p className="small est__more">Need more than upkeep? <Link to="/request-a-quote?service=deep-cleaning">Get a deep cleaning quote</Link>.</p>
          </aside>
        </div>
      </section>

      {step !== reviewStep && (
        <div className={`drawer ${drawer ? 'is-open' : ''}`}>
          <button type="button" className="drawer__bar" aria-expanded={drawer} aria-controls="drawer-body" onClick={() => setDrawer((d) => !d)}>
            <span className="drawer__label">{pkg ? pkg.short : 'From'} · per visit</span>
            <span className="drawer__price">{money(est.total)}</span>
            <span className="drawer__toggle">{drawer ? 'Hide' : 'Details'} <IconChevron size={16} /></span>
          </button>
          <div id="drawer-body" className="drawer__body" hidden={!drawer}>{estimateBody}</div>
        </div>
      )}
    </>
  )
}
