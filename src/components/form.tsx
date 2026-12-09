import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../config/site'
import { channelNames, contactLines, copyText, deliveryMode } from '../lib/delivery'
import type { Contact } from '../lib/enquiry'
import { track } from '../lib/track'
import { IconCheck, IconCopy, IconDownload, IconMail, IconChat, IconShare } from './Icons'

export function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id} className="field-label">{label}</label>
      {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      {children}
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  )
}

export function Group({ name, label, error, hint, children }: { name: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className={`field ${error ? 'has-error' : ''}`}
      aria-describedby={[hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ') || undefined}>
      <legend className="field-label">{label}</legend>
      {hint && <p id={`${name}-hint`} className="field-hint">{hint}</p>}
      {children}
      {error && <p id={`${name}-error`} className="field-error">{error}</p>}
    </fieldset>
  )
}

export const describedBy = (id: string, error?: string, hint?: boolean) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined

/** Numbered steps with a fill line. Done steps can be revisited. */
export function Progress({ steps, current, onStep }: { steps: string[]; current: number; onStep?: (i: number) => void }) {
  return (
    <nav className="steps" aria-label="Progress">
      <ol style={{ ['--n' as string]: steps.length, ['--at' as string]: current }}>
        {steps.map((s, i) => {
          const state = i === current ? 'is-current' : i < current ? 'is-done' : ''
          const inner = (
            <>
              <span className="steps__dot" aria-hidden="true">{i < current ? <IconCheck size={14} /> : i + 1}</span>
              <span className="steps__label">{s}</span>
              <span className="visually-hidden">{i < current ? ', done' : i === current ? ', current step' : ''}</span>
            </>
          )
          return (
            <li key={s} className={state} aria-current={i === current ? 'step' : undefined}>
              {i < current && onStep ? <button type="button" onClick={() => onStep(i)}>{inner}</button> : <span>{inner}</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** Says where the information goes, shown before any personal details are asked for. */
export function DeliveryNotice({ kind }: { kind: 'booking' | 'quote' }) {
  const mode = deliveryMode()
  const what = kind === 'booking' ? 'booking request' : 'quote request'
  return (
    <p className="delivery-note" role="note">
      {mode === 'summary' && <>Online sending is not switched on yet. This form works out your {kind === 'booking' ? 'session and price' : 'job details'} and gives you a summary to copy, download or share. It does not ask for your contact details.</>}
      {mode === 'endpoint' && <>Your {what} comes straight to our team. It is not a confirmed appointment until we reply to confirm.</>}
      {mode === 'channel' && <>At the end you send your {what} to us by {channelNames()}, with the message ready to check first.</>}
    </p>
  )
}

export function ContactFields({ contact, errors, onChange }: {
  contact: Contact
  errors: Partial<Record<keyof Contact, string>>
  onChange: (p: Partial<Contact>) => void
}) {
  return (
    <>
      <Field id="name" label="Your name" error={errors.name}>
        <input id="name" name="name" className="input" type="text" autoComplete="name" value={contact.name}
          onChange={(e) => onChange({ name: e.target.value })} aria-invalid={!!errors.name || undefined} aria-describedby={describedBy('name', errors.name)} />
      </Field>
      <Group name="replyBy" label="How should we reply?">
        <div className="pill-group">
          {([['whatsapp', 'WhatsApp'], ['phone', 'Phone call'], ['email', 'Email']] as const).map(([v, l]) => (
            <label key={v} className="pill">
              <input type="radio" name="replyBy" value={v} checked={contact.replyBy === v} onChange={() => onChange({ replyBy: v })} />
              <span>{l}</span>
            </label>
          ))}
        </div>
      </Group>
      {contact.replyBy === 'email' ? (
        <Field id="email" label="Email address" error={errors.email}>
          <input id="email" name="email" className="input" type="email" autoComplete="email" value={contact.email}
            onChange={(e) => onChange({ email: e.target.value })} aria-invalid={!!errors.email || undefined} aria-describedby={describedBy('email', errors.email)} />
        </Field>
      ) : (
        <Field id="phone" label="Mobile number" error={errors.phone}>
          <input id="phone" name="phone" className="input" type="tel" autoComplete="tel" inputMode="tel" value={contact.phone}
            onChange={(e) => onChange({ phone: e.target.value })} aria-invalid={!!errors.phone || undefined} aria-describedby={describedBy('phone', errors.phone)} />
        </Field>
      )}
    </>
  )
}

export type ReviewItem = { label: string; value: string; step: number }

export function Review({ items, onEdit }: { items: ReviewItem[]; onEdit: (step: number) => void }) {
  return (
    <dl className="review">
      {items.filter((i) => i.value).map((i) => (
        <div className="review__row" key={i.label}>
          <dt>{i.label}</dt>
          <dd>{i.value}</dd>
          <dd className="review__edit">
            <button type="button" className="text-link" onClick={() => onEdit(i.step)} aria-label={`Edit ${i.label.toLowerCase()}`}>Edit</button>
          </dd>
        </div>
      ))}
    </dl>
  )
}

const subject = (kind: 'booking' | 'quote' | 'message') => kind === 'booking' ? 'Booking request' : kind === 'quote' ? 'Quote request' : 'Message'

/**
 * The final actions. Shows only what is configured and never claims an enquiry
 * reached the business unless the endpoint accepted it. With nothing
 * configured, the visitor keeps the summary: copy, download or share it.
 */
export function DeliveryPanel({ kind, summary, contact, payload, files = [], onDelivered }: {
  kind: 'booking' | 'quote' | 'message'
  summary: string
  contact: Contact | null
  payload: Record<string, unknown>
  files?: File[]
  onDelivered: () => void
}) {
  const mode = deliveryMode()
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle')
  const [note, setNote] = useState('')
  const full = contact ? `${summary}\n${contactLines(contact).join('\n')}` : summary
  const { whatsapp, email } = site.contact
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator

  const send = async () => {
    setStatus('sending')
    try {
      const data = { kind, ...payload, contact, summary: full, page: window.location.pathname }
      let init: RequestInit
      if (files.length) {
        const fd = new FormData()
        fd.append('data', JSON.stringify(data))
        files.forEach((f) => fd.append('photos', f, f.name))
        init = { method: 'POST', body: fd, headers: { Accept: 'application/json' } }
      } else {
        init = { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json', Accept: 'application/json' } }
      }
      const res = await fetch(site.formEndpoint, init)
      if (!res.ok) throw new Error(String(res.status))
      track('lead_delivered', { kind })
      onDelivered()
    } catch {
      track('delivery_failed', { kind })
      setStatus('error')
    }
  }

  const copy = async () => {
    const ok = await copyText(full)
    setNote(ok ? 'Copied to your clipboard.' : 'Copying is blocked in this browser. Open the full summary below and copy it from there.')
    if (ok) track('summary_copied', { kind })
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([full], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${site.shortName.replace(/\s+/g, '-').toLowerCase()}-${subject(kind).toLowerCase().replace(/\s+/g, '-')}.txt`
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNote('Saved as a text file.')
    track('summary_copied', { kind, via: 'download' })
  }
  const share = async () => {
    const withFiles = files.length > 0 && navigator.canShare?.({ files })
    try {
      await navigator.share({ title: `${subject(kind)}: ${site.businessName}`, text: full, ...(withFiles ? { files } : {}) })
      setNote(withFiles ? 'Shared, with your photos.' : 'Shared.')
      track('channel_handoff', { kind, channel: 'share' })
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setNote('Sharing did not work here. Copy or download the summary instead.')
    }
  }

  const failed = status === 'error'
  return (
    <div className="deliver">
      {mode === 'endpoint' && (
        <div className="deliver__send">
          <button type="button" className="btn btn--primary btn--lg" onClick={send} disabled={status === 'sending'} aria-describedby="deliver-status">
            {status === 'sending' ? 'Sending…' : failed ? 'Try sending again' : `Send ${subject(kind).toLowerCase()}`}
          </button>
          {files.length > 0 && <p className="small">Your {files.length} {files.length === 1 ? 'photo goes' : 'photos go'} with it.</p>}
          <div id="deliver-status" aria-live="polite">
            {status === 'sending' && <p className="status">Sending…</p>}
            {failed && <p className="status status--error">Your request has not been sent. Check your connection and try again{whatsapp || email ? `, or send it by ${channelNames()} below` : ', or keep a copy below'}.</p>}
          </div>
        </div>
      )}

      {(mode === 'channel' || failed) && (whatsapp || email) && (
        <div className="deliver__channels">
          {whatsapp && (
            <a className="btn btn--whatsapp btn--lg" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(full)}`} target="_blank" rel="noopener"
              onClick={() => track('channel_handoff', { kind, channel: 'whatsapp' })}><IconChat size={20} /> Send on WhatsApp</a>
          )}
          {email && (
            <a className="btn btn--outline btn--lg" href={`mailto:${email}?subject=${encodeURIComponent(subject(kind))}&body=${encodeURIComponent(full)}`}
              onClick={() => track('channel_handoff', { kind, channel: 'email' })}><IconMail size={20} /> Send by email</a>
          )}
          <p className="small deliver__fine">
            {whatsapp ? 'WhatsApp opens with the message ready. It reaches us when you press send there.' : 'Your email app opens with the message ready. It reaches us when you send it.'}
            {files.length > 0 && ' Attach your photos in that chat or email: they are not uploaded from this page.'}
          </p>
        </div>
      )}

      <div className={`deliver__keep ${mode === 'summary' ? 'is-main' : ''}`}>
        {mode === 'summary' && <p className="deliver__lead">Nothing has been sent. Keep your summary and send it to us when you're ready:</p>}
        <div className="deliver__tools">
          <button type="button" className={`btn ${mode === 'summary' ? 'btn--primary' : 'btn--outline'}`} onClick={copy}><IconCopy size={18} /> Copy summary</button>
          <button type="button" className="btn btn--outline" onClick={download}><IconDownload size={18} /> Download</button>
          {canShare && <button type="button" className="btn btn--outline" onClick={share}><IconShare size={18} /> Share…</button>}
          {mode === 'summary' && (
            <a className="btn btn--outline" href={`mailto:?subject=${encodeURIComponent(`${subject(kind)}: ${site.businessName}`)}&body=${encodeURIComponent(full)}`}
              onClick={() => track('channel_handoff', { kind, channel: 'email_draft' })}><IconMail size={18} /> Email draft</a>
          )}
        </div>
        {mode === 'summary' && files.length > 0 && <p className="small">Your photos stay on this device. {canShare ? 'Share can include them where your phone supports it.' : 'Attach them yourself when you send the summary.'}</p>}
        <p className="small" aria-live="polite">{note}</p>
      </div>

      <details className="deliver__full">
        <summary>See the full summary</summary>
        <textarea className="input" readOnly rows={10} value={full} aria-label="Full summary" />
      </details>
    </div>
  )
}

export function Received({ kind, name, replyBy, headingRef, onReset }: {
  kind: 'booking' | 'quote'
  name: string
  replyBy: Contact['replyBy']
  headingRef: React.RefObject<HTMLHeadingElement | null>
  onReset: () => void
}) {
  return (
    <section className="section received">
      <div className="wrap wrap--narrow">
        <span className="received__icon" aria-hidden="true"><IconCheck size={30} /></span>
        <h1 ref={headingRef} tabIndex={-1}>{kind === 'booking' ? 'Booking request received' : 'Quote request received'}</h1>
        <p className="lead">
          Thank you{name ? `, ${name.trim().split(' ')[0]}` : ''}. We have your request and will reply by{' '}
          {replyBy === 'email' ? 'email' : replyBy === 'whatsapp' ? 'WhatsApp' : 'phone'}.
        </p>
        <ol className="received__steps">
          <li className="is-done"><strong>Request received.</strong> We have your details.</li>
          <li><strong>{kind === 'booking' ? 'Time and price confirmed.' : 'Quote sent.'}</strong> {kind === 'booking' ? 'Your preferred slot is not booked until we confirm it.' : 'We reply with the price and what it covers.'}</li>
          <li><strong>Clean confirmed.</strong> Only once you agree.</li>
        </ol>
        <div className="received__actions">
          <Link to="/" className="btn btn--primary">Back to home</Link>
          <button type="button" className="btn btn--outline" onClick={onReset}>Start a new request</button>
        </div>
      </div>
    </section>
  )
}
