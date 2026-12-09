import { site } from '../config/site'
import type { Contact } from './enquiry'

/**
 * How an enquiry leaves the site:
 * - endpoint: sent to a configured form endpoint; "received" only after a 2xx.
 * - channel:  handed to WhatsApp and/or email for the visitor to send.
 * - summary:  nothing is configured; the visitor gets a summary to copy.
 */
export type DeliveryMode = 'endpoint' | 'channel' | 'summary'

export const deliveryMode = (): DeliveryMode =>
  site.formEndpoint ? 'endpoint' : site.contact.whatsapp || site.contact.email ? 'channel' : 'summary'

/** Contact fields are only asked for when something can carry them to the business. */
export const asksForContact = () => deliveryMode() !== 'summary'

export function channelNames() {
  const c = [site.contact.whatsapp && 'WhatsApp', site.contact.email && 'email'].filter(Boolean)
  return c.join(' or ')
}

export const phoneOk = (v: string) => /^\+?[\d\s()-]{8,16}$/.test(v.trim()) && v.replace(/\D/g, '').length >= 8
export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

export function contactErrors(c: Contact) {
  const e: Partial<Record<keyof Contact, string>> = {}
  if (!c.name.trim()) e.name = 'Enter your name.'
  if (c.replyBy === 'email') {
    if (!emailOk(c.email)) e.email = 'Enter an email address, like name@example.com.'
  } else if (!phoneOk(c.phone)) {
    e.phone = 'Enter a mobile number with at least 8 digits, like 012-345 6789.'
  }
  return e
}

export const contactLines = (c: Contact) => [
  `Name: ${c.name.trim()}`,
  c.replyBy === 'email' ? `Reply by email: ${c.email.trim()}` : `Reply by ${c.replyBy === 'whatsapp' ? 'WhatsApp' : 'phone call'}: ${c.phone.trim()}`,
]

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

/** Local calendar date as YYYY-MM-DD (not UTC, which is a day behind in the morning in Malaysia). */
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const today = () => ymd(new Date())
export const tomorrow = () => ymd(addDays(new Date(), 1))
export const formatDate = (d: string) =>
  new Date(d + 'T00:00').toLocaleDateString(site.locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
