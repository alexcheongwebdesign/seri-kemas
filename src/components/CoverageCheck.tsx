import { useEffect, useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../config/site'
import { serviceBySlug } from '../config/services'
import { allAreas, checkCoverage, type CoverageResult } from '../lib/coverage'
import { quoteLabel } from '../lib/cta'
import { useEnquiry } from '../lib/enquiry'
import { track } from '../lib/track'
import { IconPin } from './Icons'

/**
 * Area or postcode check. Each result offers the next step that fits, and the
 * typed place travels with the visitor into booking or a quote.
 */
export function CoverageCheck({ heading, service, onResult, preset, compact = false }: {
  heading?: string
  service?: string
  onResult?: (r: CoverageResult) => void
  /** Set from outside (a map pin), runs the check straight away. */
  preset?: string
  compact?: boolean
}) {
  const { enquiry, setLocation } = useEnquiry()
  const [value, setValue] = useState(enquiry.location)
  const [result, setResult] = useState<CoverageResult>({ status: 'empty' })
  const [touched, setTouched] = useState(false)
  const id = useId()

  const run = (v: string, from: string) => {
    setTouched(true)
    const r = checkCoverage(v)
    setResult(r)
    onResult?.(r)
    if (r.status === 'covered' || r.status === 'nearby' || r.status === 'unknown') {
      setLocation(r.status === 'unknown' ? v.trim() : r.matchedBy === 'postcode' ? v.trim() : r.area.name)
      track('coverage_result', { result: r.status, from })
    }
  }

  useEffect(() => {
    if (preset) { setValue(preset); run(preset, 'map') }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset])

  const submit = (e: FormEvent) => { e.preventDefault(); run(value, 'coverage_check') }

  const loc = encodeURIComponent(enquiry.location || value.trim())
  const svc = service ? serviceBySlug(service) : undefined
  const quoteSlug = svc && svc.route === 'quote' ? svc.slug : ''
  const quoteLink = `/request-a-quote?location=${loc}${quoteSlug ? `&service=${quoteSlug}` : ''}`
  const bookLink = `/book-a-clean?location=${loc}`
  const errorId = `${id}-error`
  const showError = touched && (result.status === 'invalid' || result.status === 'empty')

  return (
    <div className={`cov ${compact ? 'cov--compact' : ''}`}>
      {heading && <h2 className="cov__title">{heading}</h2>}
      <form onSubmit={submit} noValidate className="cov__form" role="search" aria-label="Check your area">
        <label htmlFor={id} className="field-label">Area or {site.postcode.label.toLowerCase()}</label>
        <div className="cov__row">
          <span className="cov__icon" aria-hidden="true"><IconPin size={20} /></span>
          <input id={id} className="input cov__input" type="text" autoComplete="postal-code" list={`${id}-areas`}
            value={value} placeholder="e.g. Bangsar or 47400" onChange={(e) => setValue(e.target.value)}
            aria-invalid={showError || undefined} aria-describedby={showError ? errorId : undefined} />
          <button type="submit" className="btn btn--primary cov__btn">Check</button>
        </div>
        <datalist id={`${id}-areas`}>
          {[...allAreas(), ...site.nearby].map((a) => <option key={a.name} value={a.name} />)}
        </datalist>
        {showError && (
          <p id={errorId} className="field-error">
            {result.status === 'invalid' ? `That isn't a postcode. Malaysian postcodes are ${site.postcode.hint}, or type your area name.` : 'Type your area or postcode first.'}
          </p>
        )}
      </form>

      <div className="cov__result" aria-live="polite">
        {result.status === 'covered' && (
          <div className="notice notice--ok">
            <p><strong>Yes, we cover {result.area.name}.</strong> {result.region !== result.area.name && <>It's in our {result.region} area. </>}
              {quoteSlug ? 'Tell us about the job and we will come back with a price.' : 'Book a home clean at our set rates, or ask for a quote for anything bigger.'}</p>
            <div className="notice__actions">
              {quoteSlug ? (
                <Link to={quoteLink} className="btn btn--primary btn--sm">{quoteLabel(svc!.name)}</Link>
              ) : (
                <>
                  <Link to={bookLink} className="btn btn--primary btn--sm">Book a home clean</Link>
                  <Link to={quoteLink} className="btn btn--outline btn--sm">Get a quote</Link>
                </>
              )}
            </div>
          </div>
        )}
        {result.status === 'nearby' && (
          <div className="notice notice--ask">
            <p><strong>{result.area.name} is just outside our regular area.</strong> We do go there for regular plans and larger jobs once we've checked team travel, so send your details and we'll confirm before anything else.</p>
            <div className="notice__actions">
              <Link to={quoteLink} className="btn btn--primary btn--sm">Ask us to confirm {result.area.name}</Link>
            </div>
          </div>
        )}
        {result.status === 'unknown' && (
          <div className="notice notice--ask">
            <p><strong>We don't have {result.query} on our list.</strong> {result.kind === 'postcode' ? 'It may be outside the Klang Valley, or a postcode we have not mapped yet.' : 'Try the postcode instead, or check the spelling.'} You can still ask and we'll tell you straight whether we can come.</p>
            <div className="notice__actions">
              <Link to={quoteLink} className="btn btn--outline btn--sm">Ask about {result.query}</Link>
              <Link to="/coverage" className="text-link">See every area <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
