import { useEffect, useRef, useState } from 'react'

const reduce = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Counts smoothly to a new value. Screen readers get the final value only. */
export function AnimatedNumber({ value, format = (n: number) => String(Math.round(n)), duration = 420 }: { value: number; format?: (n: number) => string; duration?: number }) {
  const [shown, setShown] = useState(value)
  const [bump, setBump] = useState(false)
  const from = useRef(value)
  useEffect(() => {
    if (from.current === value) return
    if (reduce()) { setShown(value); from.current = value; return }
    const start = performance.now()
    const a = from.current
    let raf = 0
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / duration)
      const e = 1 - Math.pow(1 - p, 3)
      setShown(a + (value - a) * e)
      if (p < 1) raf = requestAnimationFrame(step)
      else from.current = value
    }
    raf = requestAnimationFrame(step)
    setBump(true)
    const t = setTimeout(() => setBump(false), 400)
    return () => { cancelAnimationFrame(raf); clearTimeout(t); from.current = value }
  }, [value, duration])
  return (
    <span className={`tick-num ${bump ? 'is-bump' : ''}`}>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="visually-hidden">{format(value)}</span>
    </span>
  )
}
