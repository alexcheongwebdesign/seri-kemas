import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { Link } from 'react-router-dom'
import type { GalleryItem } from '../config/gallery'
import { serviceBySlug } from '../config/services'
import { serviceCta } from '../lib/cta'
import { useEnquiry } from '../lib/enquiry'
import { track } from '../lib/track'
import { BeforeAfter } from './BeforeAfter'
import { IconClose, IconLeft, IconRight } from './Icons'
import { Photo } from './Photo'

/**
 * Full-screen viewer. Arrow keys and swipes move between photos, Escape closes
 * and focus returns to the photo that opened it. The page underneath keeps its
 * filter and scroll position.
 */
export function Lightbox({ items, index, onIndex, onClose }: {
  items: GalleryItem[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const [dir, setDir] = useState<'next' | 'prev'>('next')
  const { enquiry } = useEnquiry()
  const item = items[index]
  const s = serviceBySlug(item.service)!
  const cta = serviceCta(s, enquiry.location)

  const go = (d: 1 | -1) => { setDir(d === 1 ? 'next' : 'prev'); onIndex((index + d + items.length) % items.length) }

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null
    const y = window.scrollY
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = ''
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior })
      prevFocus?.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && !(e.target as HTMLElement).matches('input[type=range]')) go(1)
      else if (e.key === 'ArrowLeft' && !(e.target as HTMLElement).matches('input[type=range]')) go(-1)
      else if (e.key === 'Tab') {
        const f = dialog.current!.querySelectorAll<HTMLElement>('button, a[href], input')
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  const onTouchStart = (e: TouchEvent) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }
  const onTouchEnd = (e: TouchEvent) => {
    if (!touch.current || item.before) return
    const dx = e.changedTouches[0].clientX - touch.current.x
    const dy = e.changedTouches[0].clientY - touch.current.y
    touch.current = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1)
  }

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${item.title}, photo ${index + 1} of ${items.length}`} ref={dialog}>
      <div className="lightbox__backdrop" onClick={onClose} />
      <div className="lightbox__frame">
        <div className="lightbox__top">
          <p className="lightbox__count" aria-live="polite">{index + 1} / {items.length}</p>
          <button ref={closeRef} type="button" className="lightbox__close" onClick={onClose}><IconClose size={20} /><span className="visually-hidden">Close</span></button>
        </div>
        <div className={`lightbox__media lightbox__media--${dir}`} key={item.id} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {item.before ? (
            <BeforeAfter before={item.before} after={item.image} alt={item.alt} sizes="(min-width: 1000px) 70vw, 100vw" />
          ) : (
            <Photo image={item.image} alt={item.alt} sizes="(min-width: 1000px) 70vw, 100vw" className="lightbox__img" priority />
          )}
        </div>
        <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)}><IconLeft /><span className="visually-hidden">Previous photo</span></button>
        <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => go(1)}><IconRight /><span className="visually-hidden">Next photo</span></button>
        <div className="lightbox__info" key={`i-${item.id}`}>
          <div>
            <p className="lightbox__place">{item.place}{item.before ? ' · Illustrative comparison' : ''}</p>
            <h2 className="lightbox__title">{item.title}</h2>
            <p className="lightbox__detail">{item.detail}</p>
          </div>
          <div className="lightbox__actions">
            <Link to={`/services/${s.slug}`} className="btn btn--ghost-inverse btn--sm" onClick={() => track('gallery_to_service', { item: item.id, service: s.slug, from: 'lightbox' })}>About {s.name.toLowerCase()}</Link>
            <Link to={cta.to} className="btn btn--sun btn--sm" onClick={() => track('gallery_to_service', { item: item.id, service: s.slug, from: 'lightbox', to: s.route })}>{cta.label}</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
