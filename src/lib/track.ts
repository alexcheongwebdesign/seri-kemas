// Non-personal journey markers. Pushes to window.dataLayer when an analytics tag
// is installed; otherwise does nothing. Never pass names, phone numbers, email,
// addresses or free-text notes here.
export type JourneyEvent =
  | 'package_select'
  | 'service_select'
  | 'coverage_result'
  | 'form_start'
  | 'form_step'
  | 'gallery_to_service'
  | 'summary_copied'
  | 'channel_handoff'
  | 'lead_delivered'
  | 'delivery_failed'

type Props = Record<string, string | number | boolean>

declare global {
  interface Window { dataLayer?: unknown[] }
}

export function track(event: JourneyEvent, props: Props = {}) {
  if (typeof window === 'undefined' || !Array.isArray(window.dataLayer)) return
  window.dataLayer.push({ event, ...props })
}
