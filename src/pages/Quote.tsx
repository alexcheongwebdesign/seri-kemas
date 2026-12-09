import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Calendar } from '../components/Calendar'
import { ContactFields, DeliveryNotice, DeliveryPanel, Field, Group, Progress, Received, Review, describedBy } from '../components/form'
import { IconCamera, IconClose, serviceIcon } from '../components/Icons'
import { homeSizes } from '../config/packages'
import { services, serviceBySlug } from '../config/services'
import { site } from '../config/site'
import { checkCoverage } from '../lib/coverage'
import { addDays, asksForContact, contactErrors, deliveryMode, formatDate, today, ymd } from '../lib/delivery'
import { useEnquiry } from '../lib/enquiry'
import { useMeta } from '../lib/meta'
import { track } from '../lib/track'

type Q = { id: string; label: string; type: 'radio' | 'checks'; options: string[]; required?: boolean; hint?: string }

const homeTypeLabels = site.propertyTypes.filter((p) => p.audience === 'home').map((p) => p.label)
const bedrooms = homeSizes.map((s) => s.label)
const baths = ['1', '2', '3', '4 or more']

/** Only what changes the price, per service. Office and renovation lead with floor area: it is what they are quoted on. */
const questions: Record<string, Q[]> = {
  'office-cleaning': [
    { id: 'premises', label: 'Type of premises', type: 'radio', options: site.propertyTypes.filter((p) => p.audience === 'business').map((p) => p.label), required: true },
    { id: 'floorArea', label: 'Floor area', type: 'radio', options: ['Under 1,000 sq ft', '1,000 to 2,500 sq ft', '2,500 to 5,000 sq ft', '5,000 to 10,000 sq ft', 'Over 10,000 sq ft'], required: true },
    { id: 'frequency', label: 'How often?', type: 'radio', options: ['Daily (weekdays)', 'Three times a week', 'Weekly', 'One-off clean'], required: true },
    { id: 'window', label: 'When should we clean?', type: 'radio', options: ['Before opening', 'After closing', 'During working hours'], required: true },
    { id: 'washrooms', label: 'Washrooms and pantries', type: 'radio', options: ['1', '2', '3 to 4', '5 or more'], required: true },
    { id: 'floors', label: 'Floors', type: 'radio', options: ['Mostly carpet', 'Mostly hard floor', 'A mix'] },
  ],
  'deep-cleaning': [
    { id: 'propertyType', label: 'Type of home', type: 'radio', options: homeTypeLabels, required: true },
    { id: 'bedrooms', label: 'Bedrooms', type: 'radio', options: bedrooms, required: true },
    { id: 'bathrooms', label: 'Bathrooms', type: 'radio', options: baths, required: true },
    { id: 'lastClean', label: 'Last thorough clean', type: 'radio', options: ['Within 3 months', '3 to 12 months ago', 'Over a year ago or not sure'], required: true },
    { id: 'focus', label: 'Where is the most build-up? (optional)', type: 'checks', options: ['Kitchen grease', 'Bathroom limescale', 'Inside cabinets', 'Windows and grilles', 'Mattresses'] },
  ],
  'move-in-move-out-cleaning': [
    { id: 'role', label: 'You are', type: 'radio', options: ['A tenant moving out', 'An owner moving in', 'A landlord between tenants'], required: true },
    { id: 'propertyType', label: 'Type of home', type: 'radio', options: homeTypeLabels, required: true },
    { id: 'bedrooms', label: 'Bedrooms', type: 'radio', options: bedrooms, required: true },
    { id: 'bathrooms', label: 'Bathrooms', type: 'radio', options: baths, required: true },
    { id: 'empty', label: 'Will the unit be empty on the day?', type: 'radio', options: ['Yes, fully empty', 'Mostly, a few large items left', 'Not sure yet'], required: true },
  ],
  'post-renovation-cleaning': [
    { id: 'premises', label: 'Type of property', type: 'radio', options: site.propertyTypes.map((p) => p.label), required: true },
    { id: 'floorArea', label: 'Floor area', type: 'radio', options: ['Under 1,000 sq ft', '1,000 to 1,800 sq ft', '1,800 to 2,500 sq ft', '2,500 to 5,000 sq ft', 'Over 5,000 sq ft'], required: true, hint: 'Your best guess is fine.' },
    { id: 'scope', label: 'What was renovated?', type: 'radio', options: ['The whole unit', 'Kitchen and bathrooms', 'One or two rooms'], required: true },
    { id: 'dust', label: 'How dusty is it now?', type: 'radio', options: ['A light layer', 'Heavy on every surface', 'Not sure'], required: true },
    { id: 'residue', label: 'Anything left behind? (optional)', type: 'checks', options: ['Paint spots', 'Film or tape on windows', 'Grout haze on new tiles', 'Sawdust inside cabinets', 'Sticker marks'] },
    { id: 'debris', label: 'Has the contractor removed the debris?', type: 'radio', options: ['Yes', 'Not yet'], required: true },
  ],
}

const dateLabel: Record<string, string> = {
  'move-in-move-out-cleaning': 'Handover or move-in date',
  'post-renovation-cleaning': 'When the contractor finishes',
  'office-cleaning': 'Preferred start date',
  'deep-cleaning': 'Preferred date',
}
const quoteServices = services.filter((s) => s.route === 'quote')
const MAX_PHOTOS = 6
const MAX_MB = 10

export default function Quote() {
  useMeta('Get a cleaning quote', `Tell ${site.businessName} about a deep, move-in or move-out, post-renovation or office clean, add photos if you like, and get a quote.`)
  const { enquiry, updateQuote, updateContact, setLocation, setService, resetQuote } = useEnquiry()
  const q = enquiry.quote
  const [params] = useSearchParams()
  const withContact = asksForContact()
  const steps = ['The job', 'Photos and timing', ...(withContact ? ['Your details'] : []), 'Review']
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const [delivered, setDelivered] = useState(false)
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([])
  const [photoNote, setPhotoNote] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const first = useRef(true)

  const chooseService = (slug: string) => {
    if (slug === q.service) return
    // Answers for one service do not fit another; keep only shared ones.
    const keep = Object.fromEntries(Object.entries(q.details).filter(([k]) => (questions[slug] ?? []).some((f) => f.id === k && f.options.includes(String(q.details[k])))))
    updateQuote({ service: slug, details: keep })
    setService(slug)
    track('service_select', { service: slug, form: 'quote' })
  }

  useEffect(() => {
    const svc = params.get('service')
    if (svc && serviceBySlug(svc)?.route === 'quote') chooseService(svc)
    else if (!q.service && enquiry.service && serviceBySlug(enquiry.service)?.route === 'quote') chooseService(enquiry.service)
    const loc = params.get('location')
    if (loc) setLocation(loc.slice(0, 60))
    track('form_start', { form: 'quote' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  useEffect(() => {
    if (first.current) { first.current = false; return }
    headingRef.current?.focus()
  }, [step, delivered])

  useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.url)), []) // eslint-disable-line react-hooks/exhaustive-deps

  const svc = serviceBySlug(q.service)
  const qs = questions[q.service] ?? []
  const coverage = checkCoverage(enquiry.location)
  const reviewStep = steps.length - 1
  const contactStep = withContact ? 2 : -1
  const mode = deliveryMode()

  const setDetail = (id: string, v: string | string[]) => {
    updateQuote({ details: { ...q.details, [id]: v } })
    setErrors((e) => ({ ...e, [id]: undefined }))
  }

  const addPhotos = (e: ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files ?? [])
    e.target.value = ''
    const ok = list.filter((f) => f.type.startsWith('image/') && f.size <= MAX_MB * 1024 * 1024)
    const room = MAX_PHOTOS - photos.length
    const added = ok.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) }))
    setPhotos((p) => [...p, ...added])
    const skipped = list.length - added.length
    setPhotoNote(skipped > 0 ? `${skipped} ${skipped === 1 ? 'file was' : 'files were'} left out: photos only, up to ${MAX_MB} MB each and ${MAX_PHOTOS} in total.` : `${photos.length + added.length} of ${MAX_PHOTOS} photos added.`)
  }
  const removePhoto = (i: number) => {
    URL.revokeObjectURL(photos[i].url)
    setPhotos((p) => p.filter((_, n) => n !== i))
    setPhotoNote('Photo removed.')
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (step === 0) {
      if (!svc || svc.route !== 'quote') e.service = 'Choose the service you need.'
      for (const f of qs) if (f.required && !q.details[f.id]) e[f.id] = `Choose an option for ${f.label.toLowerCase().replace(/\?$/, '')}.`
      if (!enquiry.location.trim()) e.location = 'Enter your area or postcode.'
      else if (coverage.status === 'invalid') e.location = `That isn't a postcode. Use ${site.postcode.hint}, or type your area name.`
    }
    if (step === 1 && q.date && q.date < today()) e.date = 'Choose a date from today onwards.'
    if (step === contactStep) Object.assign(e, contactErrors(enquiry.contact))
    return e
  }

  const next = (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    const k = Object.keys(e)[0]
    if (k) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${k}"]`)?.focus())
      return
    }
    if (step === 0) track('coverage_result', { result: coverage.status })
    track('form_step', { form: 'quote', step: step + 2 })
    setStep((s) => Math.min(reviewStep, s + 1))
  }
  const back = () => { setErrors({}); setStep((s) => Math.max(0, s - 1)) }

  const covNote = coverage.status === 'covered' ? '' : coverage.status === 'nearby' ? ' (on request: we confirm travel first)' : ' (we confirm coverage first)'
  const detailLines = qs.filter((f) => q.details[f.id] && (q.details[f.id] as string | string[]).length)
    .map((f) => `${f.label.replace(/ \(optional\)$/, '').replace(/\?$/, '')}: ${([] as string[]).concat(q.details[f.id]).join(', ')}`)
  const photoLine = photos.length ? [`Photos: ${photos.length} ${mode === 'endpoint' ? 'attached' : 'to follow'}`] : []
  const summary = [
    `Quote request for ${site.businessName}`,
    `Service: ${svc?.name ?? ''}`,
    `Area: ${enquiry.location.trim()}${covNote}`,
    ...detailLines,
    ...(q.date ? [`${dateLabel[q.service] ?? 'Preferred date'}: ${formatDate(q.date)}`] : []),
    ...photoLine,
    ...(q.note.trim() ? [`Notes: ${q.note.trim()}`] : []),
  ].join('\n')

  if (delivered) {
    return <Received kind="quote" name={enquiry.contact.name} replyBy={enquiry.contact.replyBy} headingRef={headingRef}
      onReset={() => { resetQuote(); setPhotos([]); setDelivered(false); setStep(0) }} />
  }

  return (
    <>
      <section className="flow-head">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li><li><span aria-current="page">Get a quote</span></li></ol></nav>
          <h1>{svc && svc.route === 'quote' ? `Get ${/^[aeiou]/i.test(svc.name) ? 'an' : 'a'} ${svc.name.toLowerCase()} quote` : 'Get a cleaning quote'}</h1>
          <DeliveryNotice kind="quote" />
        </div>
      </section>

      <section className="flow">
        <div className="wrap wrap--mid">
          <Progress steps={steps} current={step} onStep={(i) => { setErrors({}); setStep(i) }} />
          <form ref={formRef} className="flow__form" noValidate onSubmit={next}>
            <div key={step} className="flow__panel">
              <h2 ref={headingRef} tabIndex={-1} className="flow__title">
                <span className="flow__count">{step === reviewStep ? 'Last check' : `Step ${step + 1} of ${steps.length}`}</span>
                {step === reviewStep ? 'Review your quote request' : steps[step]}
              </h2>

              {step === 0 && (
                <>
                  <Group name="service" label="Service" error={errors.service}>
                    <div className="svc-pick">
                      {quoteServices.map((s) => {
                        const Icon = serviceIcon[s.slug]
                        return (
                          <label key={s.slug} className={`svc-opt tone-${s.tone}`}>
                            <input type="radio" name="service" value={s.slug} checked={q.service === s.slug} onChange={() => { chooseService(s.slug); setErrors({}) }} />
                            <span><span className="svc-opt__icon" aria-hidden="true"><Icon size={22} /></span><span className="svc-opt__name">{s.name}</span></span>
                          </label>
                        )
                      })}
                    </div>
                    <p className="small">Regular home cleaning has set prices. <Link to="/book-a-clean">Book it directly</Link>.</p>
                  </Group>

                  {svc && svc.route === 'quote' && (
                    <div className="qset" key={svc.slug}>
                      {qs.map((f) => {
                        const v = q.details[f.id]
                        if (f.type === 'radio') return (
                          <Group key={f.id} name={f.id} label={f.label} error={errors[f.id]} hint={f.hint}>
                            <div className="pill-group">
                              {f.options.map((o) => (
                                <label key={o} className="pill">
                                  <input type="radio" name={f.id} value={o} checked={v === o} onChange={() => setDetail(f.id, o)} />
                                  <span>{o}</span>
                                </label>
                              ))}
                            </div>
                          </Group>
                        )
                        const arr = (v as string[]) ?? []
                        return (
                          <Group key={f.id} name={f.id} label={f.label} hint={f.hint}>
                            <div className="pill-group">
                              {f.options.map((o) => (
                                <label key={o} className="pill pill--check">
                                  <input type="checkbox" name={f.id} checked={arr.includes(o)} onChange={(e) => setDetail(f.id, e.target.checked ? [...arr, o] : arr.filter((x) => x !== o))} />
                                  <span>{o}</span>
                                </label>
                              ))}
                            </div>
                          </Group>
                        )
                      })}
                      {q.service === 'post-renovation-cleaning' && q.details.debris === 'Not yet' && (
                        <p className="notice notice--ask">We can quote now, but the clean needs to happen after debris is removed. We'll plan the date around that.</p>
                      )}
                    </div>
                  )}

                  <Field id="location" label={`Area or ${site.postcode.label.toLowerCase()}`} error={errors.location} hint={`For example Mont Kiara, or a postcode (${site.postcode.hint})`}>
                    <input id="location" name="location" className="input input--wide" type="text" autoComplete="postal-code" value={enquiry.location}
                      onChange={(e) => { setLocation(e.target.value); setErrors((x) => ({ ...x, location: undefined })) }}
                      aria-invalid={!!errors.location || undefined} aria-describedby={describedBy('location', errors.location, true)} />
                  </Field>
                  <div aria-live="polite" className="inline-status">
                    {!errors.location && coverage.status === 'covered' && <p className="status status--ok">We cover {coverage.area.name}.</p>}
                    {!errors.location && coverage.status === 'nearby' && <p className="status status--ask">{coverage.area.name} is just outside our regular area. We'll confirm travel with your quote.</p>}
                    {!errors.location && coverage.status === 'unknown' && enquiry.location.trim().length > 2 && (
                      <p className="status status--ask">We'll confirm coverage for {enquiry.location.trim()} with your quote.</p>
                    )}
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <div className="field">
                    <p className="field-label" id="photo-label">Photos (optional)</p>
                    <p className="field-hint" id="photo-hint">
                      A few wide shots of each area help us quote accurately. Up to {MAX_PHOTOS} photos.{' '}
                      {mode === 'endpoint' ? 'They are sent with your request and used only to prepare your quote.' : 'They stay on your device: nothing is uploaded from this page. You can share them with your summary at the end.'}
                    </p>
                    <div className="photos">
                      {photos.map((p, i) => (
                        <figure key={p.url} className="photos__item">
                          <img src={p.url} alt={`Your photo ${i + 1}: ${p.file.name}`} />
                          <button type="button" className="photos__remove" onClick={() => removePhoto(i)}><IconClose size={14} /><span className="visually-hidden">Remove photo {i + 1}</span></button>
                        </figure>
                      ))}
                      {photos.length < MAX_PHOTOS && (
                        <label className="photos__add">
                          <input type="file" accept="image/*" multiple onChange={addPhotos} aria-describedby="photo-hint" />
                          <IconCamera size={26} />
                          <span>Add photos</span>
                        </label>
                      )}
                    </div>
                    <p className="small" aria-live="polite">{photoNote}</p>
                  </div>

                  <div className={`field ${errors.date ? 'has-error' : ''}`}>
                    <p className="field-label">{dateLabel[q.service] ?? 'Preferred date'} (optional)</p>
                    <Calendar value={q.date} onChange={(d) => { updateQuote({ date: d }); setErrors((x) => ({ ...x, date: undefined })) }}
                      min={today()} max={ymd(addDays(new Date(), 120))} label={dateLabel[q.service] ?? 'Preferred date'} invalid={!!errors.date} describedBy={errors.date ? 'date-error' : undefined} />
                    <p className="field-hint" aria-live="polite">
                      {q.date ? <>Selected: {formatDate(q.date)} · <button type="button" className="text-link" onClick={() => updateQuote({ date: '' })}>Clear</button></> : 'We confirm the date when we send the quote.'}
                    </p>
                    {errors.date && <p id="date-error" className="field-error">{errors.date}</p>}
                  </div>
                  <Field id="note" label="Anything else? (optional)" hint="Access, parking, stubborn stains, building rules.">
                    <textarea id="note" name="note" className="input" rows={3} maxLength={500} value={q.note} onChange={(e) => updateQuote({ note: e.target.value })} aria-describedby="note-hint" />
                  </Field>
                </>
              )}

              {step === contactStep && (
                <ContactFields contact={enquiry.contact} errors={errors} onChange={(p) => { updateContact(p); setErrors({}) }} />
              )}

              {step === reviewStep && (
                <>
                  <Review onEdit={(s) => { setErrors({}); setStep(s) }} items={[
                    { label: 'Service', value: svc?.name ?? '', step: 0 },
                    { label: 'Area', value: enquiry.location.trim() + covNote, step: 0 },
                    { label: 'Job', value: detailLines.join(' · '), step: 0 },
                    { label: 'Photos', value: photos.length ? `${photos.length} ${photos.length === 1 ? 'photo' : 'photos'}${mode === 'endpoint' ? ', sent with your request' : ', kept on your device'}` : '', step: 1 },
                    { label: 'Date', value: q.date ? formatDate(q.date) : '', step: 1 },
                    { label: 'Notes', value: q.note.trim(), step: 1 },
                    ...(withContact ? [{ label: 'Reply to', value: `${enquiry.contact.name.trim()}, ${enquiry.contact.replyBy === 'email' ? enquiry.contact.email.trim() : enquiry.contact.phone.trim()}`, step: contactStep }] : []),
                  ]} />
                  {photos.length > 0 && <div className="photos photos--small" aria-hidden="true">{photos.map((p) => <img key={p.url} src={p.url} alt="" />)}</div>}
                  <DeliveryPanel kind="quote" summary={summary} contact={withContact ? enquiry.contact : null} files={photos.map((p) => p.file)}
                    payload={{ quote: q, location: enquiry.location }} onDelivered={() => setDelivered(true)} />
                </>
              )}
            </div>

            <div className="flow__nav">
              {step > 0 && <button type="button" className="btn btn--outline" onClick={back}>Back</button>}
              {step < reviewStep && <button type="submit" className="btn btn--primary btn--lg">{step === reviewStep - 1 ? 'Review your request' : 'Continue'}</button>}
            </div>
          </form>
        </div>
      </section>
    </>
  )
}
