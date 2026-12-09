import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DeliveryPanel, Field } from '../components/form'
import { IconArrow, IconChat, IconMail, IconPhone, IconPin, IconSparkle, IconHome } from '../components/Icons'
import { site } from '../config/site'
import { deliveryMode } from '../lib/delivery'
import { useEnquiry } from '../lib/enquiry'
import { useMeta } from '../lib/meta'

const topics = ['A question before booking', 'A booking I already have', 'Feedback on a visit', 'Working with Seri Kemas']

const routes = [
  { to: '/book-a-clean', Icon: IconHome, t: 'Book a home clean', d: 'Regular or one-time cleaning, with your price worked out as you go.' },
  { to: '/request-a-quote', Icon: IconSparkle, t: 'Get a quote', d: 'Deep, move-out, post-renovation or office cleaning.' },
  { to: '/coverage', Icon: IconPin, t: 'Check your area', d: 'Every area and postcode we cover, on a map.' },
]

export default function Contact() {
  useMeta('Contact us', `How to reach ${site.businessName}: book a clean, ask for a quote, or send us a message.`)
  const { enquiry } = useEnquiry()
  const { phone, whatsapp, email, hours } = site.contact
  const mode = deliveryMode()
  const [topic, setTopic] = useState(topics[0])
  const [msg, setMsg] = useState('')
  const [name, setName] = useState('')
  const [ready, setReady] = useState(false)
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(false)

  const summary = [`Message for ${site.businessName}`, `About: ${topic}`, ...(name.trim() ? [`From: ${name.trim()}`] : []), ...(enquiry.location ? [`Area: ${enquiry.location}`] : []), '', msg.trim()].join('\n')
  const hasDirect = !!(phone || whatsapp || email)

  return (
    <>
      <section className="page-hero page-hero--slim tiles tiles--light">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li><li><span aria-current="page">Contact</span></li></ol></nav>
          <h1>Talk to us</h1>
          <p className="lead">Most people get what they need fastest through booking or a quote. For anything else, write to us below.</p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="wrap">
          <ul className="routes">
            {routes.map(({ to, Icon, t, d }) => (
              <li key={to}><Link to={to} className="routes__item"><span className="routes__icon" aria-hidden="true"><Icon size={24} /></span><span><strong>{t}</strong><span>{d}</span></span><IconArrow className="routes__arrow" /></Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section band-air" aria-labelledby="msg-h">
        <div className="wrap contact">
          <div className="contact__side">
            <p className="eyebrow">Reach us directly</p>
            {hasDirect ? (
              <ul className="contact__list">
                {whatsapp && <li><a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener"><IconChat size={20} /> WhatsApp us</a></li>}
                {phone && <li><a href={`tel:${phone.replace(/[^\d+]/g, '')}`}><IconPhone size={20} /> {phone}</a></li>}
                {email && <li><a href={`mailto:${email}`}><IconMail size={20} /> {email}</a></li>}
              </ul>
            ) : (
              <p>Our phone, WhatsApp and email are not listed on the site yet. Write your message here and keep it: copy it, download it or share it to send once you have our details.</p>
            )}
            {hours && <p><strong>Hours:</strong> {hours}</p>}
            <p className="small">We cover {site.marketLabel}. <Link to="/coverage">See every area</Link>.</p>
          </div>

          <div className="contact__form">
            <h2 id="msg-h" className="h3">Write a message</h2>
            {sent ? (
              <div className="notice notice--ok"><p><strong>Message sent.</strong> We'll reply as soon as we can.</p></div>
            ) : !ready ? (
              <form noValidate onSubmit={(e) => { e.preventDefault(); if (msg.trim().length < 5) { setErr('Write a few words so we know how to help.'); return } setErr(''); setReady(true) }}>
                <Field id="c-topic" label="What is it about?">
                  <select id="c-topic" className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>{topics.map((t) => <option key={t}>{t}</option>)}</select>
                </Field>
                <Field id="c-name" label="Your name (optional)">
                  <input id="c-name" className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
                </Field>
                <Field id="c-msg" label="Message" error={err}>
                  <textarea id="c-msg" name="message" className="input" rows={5} maxLength={1000} value={msg} onChange={(e) => { setMsg(e.target.value); setErr('') }}
                    aria-invalid={!!err || undefined} aria-describedby={err ? 'c-msg-error' : undefined} />
                </Field>
                <button type="submit" className="btn btn--primary">{mode === 'summary' ? 'Prepare my message' : 'Continue'} <IconArrow className="arrow" /></button>
              </form>
            ) : (
              <>
                <pre className="message-preview">{summary}</pre>
                <button type="button" className="text-link" onClick={() => setReady(false)}>Edit message</button>
                <DeliveryPanel kind="message" summary={summary} contact={null} payload={{ topic, message: msg.trim() }} onDelivered={() => setSent(true)} />
              </>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

