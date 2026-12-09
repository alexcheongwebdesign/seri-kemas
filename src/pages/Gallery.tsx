import { imageRatio } from '../config/images'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { IconExpand } from '../components/Icons'
import { Lightbox } from '../components/Lightbox'
import { Photo } from '../components/Photo'
import { galleryGroups, galleryItems, type GalleryGroup } from '../config/gallery'
import { site } from '../config/site'
import { useMeta } from '../lib/meta'

type Filter = 'all' | GalleryGroup
const filters: { id: Filter; label: string }[] = [{ id: 'all', label: 'All' }, ...galleryGroups.map((g) => ({ id: g.id, label: g.short }))]

export default function Gallery() {
  useMeta('Our work', `Photos of the ${site.shortName} team at work in homes, empty units, renovated spaces and offices across ${site.marketLabel}.`)
  const [params, setParams] = useSearchParams()
  const raw = params.get('filter') as Filter | null
  const filter: Filter = raw && filters.some((f) => f.id === raw) ? raw : 'all'
  const items = filter === 'all' ? galleryItems : galleryItems.filter((g) => g.group === filter)
  const [open, setOpen] = useState<number | null>(null)
  const btns = useRef<(HTMLButtonElement | null)[]>([])
  const thumb = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  // Sliding highlight behind the active filter.
  useLayoutEffect(() => {
    const i = filters.findIndex((f) => f.id === filter)
    const el = btns.current[i]
    if (el && thumb.current) { thumb.current.style.width = `${el.offsetWidth}px`; thumb.current.style.transform = `translateX(${el.offsetLeft}px)` }
  }, [filter])

  const choose = (f: Filter) => {
    const next = new URLSearchParams(params)
    if (f === 'all') next.delete('filter'); else next.set('filter', f)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const count = (f: Filter) => (f === 'all' ? galleryItems.length : galleryItems.filter((g) => g.group === f).length)

  return (
    <>
      <section className="page-hero page-hero--slim tiles tiles--light">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li><li><span aria-current="page">Our work</span></li></ol></nav>
          <h1>Our work</h1>
          <p className="lead">The team at work in condos, landed homes, empty units, renovated spaces and offices. Open any photo for what was done and why. Before and after pairs are illustrative.</p>
        </div>
      </section>

      <section className="section section--tight gallery">
        <div className="wrap">
          <div className="gfilter" ref={bar} role="group" aria-label="Filter photos by service">
            <span className="gfilter__thumb" ref={thumb} aria-hidden="true" />
            {filters.map((f, i) => (
              <button key={f.id} ref={(el) => { btns.current[i] = el }} type="button" aria-pressed={filter === f.id} onClick={() => choose(f.id)}>
                {f.label} <span className="gfilter__n">{count(f.id)}</span>
              </button>
            ))}
          </div>
          <p className="visually-hidden" aria-live="polite">{items.length} photos shown</p>

          <ul className="mosaic" key={filter}>
            {items.map((g, i) => (
              <li key={g.id} className="mosaic__item" style={{ animationDelay: `${Math.min(i, 10) * 45}ms`, ['--ar' as string]: imageRatio(g.image).toFixed(3) }}>
                <button type="button" className="mosaic__btn" ref={(el) => { if (el) el.dataset.idx = String(i) }} onClick={() => setOpen(i)}
                  aria-label={`${g.title}${g.before ? ', before and after' : ''}. Open larger`}>
                  <Photo image={g.image} alt="" sizes="(min-width: 1100px) 33vw, (min-width: 640px) 50vw, 100vw" />
                  {g.before && <span className="mosaic__pair" aria-hidden="true">Before · After</span>}
                  <span className="mosaic__cap" aria-hidden="true">
                    <span className="mosaic__group">{galleryGroups.find((x) => x.id === g.group)?.short}</span>
                    <span className="mosaic__title">{g.title}</span>
                  </span>
                  <span className="mosaic__zoom" aria-hidden="true"><IconExpand size={18} /></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {open !== null && <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  )
}
