import type { ReactNode } from 'react'

export type FaqItem = { q: string; a: ReactNode }

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="faq">
      {items.map((item) => (
        <details key={item.q} className="faq__item">
          <summary className="faq__q">
            <span>{item.q}</span>
            <span className="faq__icon" aria-hidden="true" />
          </summary>
          <div className="faq__a">{item.a}</div>
        </details>
      ))}
    </div>
  )
}
