import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react'

const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * One-time entrance for content below the fold. Content is visible by default:
 * it is only hidden once JavaScript confirms the element is off-screen and the
 * observer is running, and it shows immediately if anything inside gets focus.
 */
export function Reveal({
  as: Tag = 'div',
  className = '',
  children,
}: {
  as?: ElementType
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  const [state, setState] = useState<'static' | 'waiting' | 'shown'>('static')

  useEffect(() => {
    const el = ref.current
    if (!el || reduceMotion() || !('IntersectionObserver' in window)) return
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.92) return // already on screen: leave it alone
    setState('waiting')
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState('shown')
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    const onFocus = () => {
      setState('shown')
      io.disconnect()
    }
    el.addEventListener('focusin', onFocus)
    return () => {
      io.disconnect()
      el.removeEventListener('focusin', onFocus)
    }
  }, [])

  return (
    <Tag ref={ref} className={`reveal ${state === 'waiting' ? 'reveal--waiting' : ''} ${state === 'shown' ? 'reveal--shown' : ''} ${className}`}>
      {children}
    </Tag>
  )
}
