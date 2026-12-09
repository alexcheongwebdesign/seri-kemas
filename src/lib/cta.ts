import type { Service } from '../config/services'

/** "Get a deep cleaning quote" / "Get an office cleaning quote". */
export const quoteLabel = (name: string) => `Get ${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name.toLowerCase()} quote`

/** The next step for a service: booking for standard home cleaning, a service-specific quote for everything else. */
export function serviceCta(s: Service, location = '') {
  const loc = location.trim() ? `location=${encodeURIComponent(location.trim())}` : ''
  if (s.route === 'book') return { to: `/book-a-clean${loc ? `?${loc}` : ''}`, label: 'Book a home clean', short: 'Book' }
  return { to: `/request-a-quote?service=${s.slug}${loc ? `&${loc}` : ''}`, label: quoteLabel(s.slug === 'move-in-move-out-cleaning' ? 'Move cleaning' : s.name), short: 'Get a quote' }
}
