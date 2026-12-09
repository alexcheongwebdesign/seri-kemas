import { Component, useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { imageRatio, imageSrc, imageSrcSet, type ImageKey } from '../config/images'

type PairProps = { before: ImageKey; after: ImageKey; alt: string; sizes?: string; hint?: boolean }

const defaultSizes = '(min-width: 1100px) 760px, 100vw'

/** Two static images, used if the interactive slider fails for any reason. */
function StaticPair({ before, after, alt }: PairProps) {
  return (
    <div className="ba-static">
      <figure>
        <img src={imageSrc(before, 640)} alt={`Before cleaning: ${alt}`} loading="lazy" width={640} height={Math.round(640 / imageRatio(before))} />
        <figcaption>Before</figcaption>
      </figure>
      <figure>
        <img src={imageSrc(after, 640)} alt={`After cleaning: ${alt}`} loading="lazy" width={640} height={Math.round(640 / imageRatio(after))} />
        <figcaption>After</figcaption>
      </figure>
    </div>
  )
}

class Fallback extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function Slider({ before, after, alt, sizes = defaultSizes, hint = false }: PairProps) {
  const [pos, setPos] = useState(50)
  const touched = useRef(false)
  // A one-time nudge when the slider first scrolls into view, so people see it moves.
  useEffect(() => {
    const el = box.current
    if (!hint || !el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver((en) => {
      if (!en[0].isIntersecting) return
      io.disconnect()
      const frames = [50, 40, 32, 28, 32, 42, 54, 64, 70, 66, 58, 50]
      frames.forEach((f, i) => setTimeout(() => { if (!touched.current) setPos(f) }, 400 + i * 70))
    }, { threshold: 0.6 })
    io.observe(el)
    return () => io.disconnect()
  }, [hint])
  const [dragging, setDragging] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const id = useId()

  const fromPointer = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    touched.current = true
    fromPointer(e.clientX)
    setDragging(true)
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onMove = (e: PointerEvent) => dragging && fromPointer(e.clientX)
  const onUp = () => setDragging(false)

  const ratio = imageRatio(after)
  return (
    <div
      ref={box}
      className={`ba ${dragging ? 'is-dragging' : ''}`}
      style={{ aspectRatio: String(ratio) }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <img className="ba__img" src={imageSrc(after)} srcSet={imageSrcSet(after)} sizes={sizes} alt={`After cleaning: ${alt}`} loading="lazy" draggable={false} width={1280} height={Math.round(1280 / ratio)} />
      <div className="ba__before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img className="ba__img" src={imageSrc(before)} srcSet={imageSrcSet(before)} sizes={sizes} alt={`Before cleaning: ${alt}`} loading="lazy" draggable={false} width={1280} height={Math.round(1280 / ratio)} />
      </div>
      <span className="ba__tag ba__tag--before" style={{ opacity: pos < 14 ? 0 : 1 }} aria-hidden="true">Before</span>
      <span className="ba__tag ba__tag--after" style={{ opacity: pos > 86 ? 0 : 1 }} aria-hidden="true">After</span>
      <div className="ba__handle" style={{ left: `${pos}%` }} aria-hidden="true">
        <span className="ba__grip" />
      </div>
      <label htmlFor={id} className="visually-hidden">
        Comparison divider. Move left to see more of the result after cleaning, right to see more of before.
      </label>
      <input
        id={id}
        className="ba__range"
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(pos)}
        aria-valuetext={`${Math.round(pos)}% before, ${100 - Math.round(pos)}% after`}
        onChange={(e) => { touched.current = true; setPos(Number(e.target.value)) }}
      />
    </div>
  )
}

export function BeforeAfter(props: PairProps) {
  return (
    <Fallback fallback={<StaticPair {...props} />}>
      <Slider {...props} />
    </Fallback>
  )
}
