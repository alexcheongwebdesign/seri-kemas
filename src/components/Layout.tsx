import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { site } from '../config/site'
import { serviceBySlug, services } from '../config/services'
import { packageById, money, minimumHours } from '../config/packages'
import { quoteLabel } from '../lib/cta'
import { IconArrow, IconChevron, IconClose, IconMail, IconPhone, IconChat, serviceIcon } from './Icons'

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false" className="logo-mark">
      <rect width="40" height="40" rx="12" fill="#0f766e" />
      <path d="M8.5 19.5 20 10l11.5 9.5" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10.5 30.5c4.6-3.4 14.4-3.4 19 0" stroke="#5fd6b2" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M20 15.5l1.5 3.6 3.6 1.5-3.6 1.5L20 25.7l-1.5-3.6-3.6-1.5 3.6-1.5z" fill="#ffc83d" />
    </svg>
  )
}

export function Logo({ size = 40, inverse = false }: { size?: number; inverse?: boolean }) {
  return (
    <span className={`logo ${inverse ? 'logo--inverse' : ''}`}>
      <LogoMark size={size} />
      <span className="logo__words">
        <span className="logo__name">Seri Kemas</span>
        <span className="logo__sub">Cleaning</span>
      </span>
    </span>
  )
}

const weekly = packageById('weekly')!
const oneTime = packageById('one-time')!

const nav = [
  { to: '/pricing', label: 'Pricing' },
  { to: '/gallery', label: 'Our work' },
  { to: '/coverage', label: 'Coverage' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

const servicePrice = (slug: string) =>
  slug === 'regular-home-cleaning' ? `From ${money(weekly.rate * minimumHours)} a visit` : slug === 'office-cleaning' ? 'Monthly quote' : 'Quoted per job'

function ServicesMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus() } }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey) }
  }, [open])
  const active = pathname.startsWith('/services')
  return (
    <div className="mega" ref={ref} onMouseLeave={() => setOpen(false)}>
      <button ref={btnRef} type="button" className={`site-nav__link mega__btn ${active ? 'active' : ''}`} aria-expanded={open} aria-controls="mega-panel"
        onClick={() => setOpen((o) => !o)} onMouseEnter={() => setOpen(true)}>
        Services <IconChevron size={16} />
      </button>
      <div id="mega-panel" className={`mega__panel ${open ? 'is-open' : ''}`} hidden={!open}>
        <div className="mega__grid">
          <ul className="mega__list">
            {services.map((s) => {
              const Icon = serviceIcon[s.slug]
              return (
                <li key={s.slug}>
                  <Link to={`/services/${s.slug}`} className="mega__item">
                    <span className="mega__icon"><Icon /></span>
                    <span>
                      <span className="mega__name">{s.name}</span>
                      <span className="mega__meta">{servicePrice(s.slug)}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
          <div className="mega__side">
            <p className="mega__side-title">Not sure which clean you need?</p>
            <p>Answer three quick questions and we'll point you to the right service.</p>
            <Link to="/services#find" className="btn btn--sun btn--sm">Find my clean <IconArrow className="arrow" /></Link>
            <Link to="/services" className="text-link">All services and comparison <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    if (!open) return
    panelRef.current?.querySelector<HTMLElement>('a')?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggleRef.current?.focus() } }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => { setOpen(false); toggleRef.current?.focus() }

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="wrap site-header__inner">
        <Link to="/" className="brand" aria-label={`${site.businessName} home`}>
          <Logo />
        </Link>
        <nav className="site-nav" aria-label="Main">
          <ServicesMenu />
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} className="site-nav__link">{n.label}</NavLink>
          ))}
        </nav>
        <div className="site-header__actions">
          <Link to="/request-a-quote" className="site-header__quote">Get a quote</Link>
          <Link to="/book-a-clean" className="btn btn--primary btn--sm">Book a clean</Link>
        </div>
        <button ref={toggleRef} type="button" className="menu-toggle" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
          <span className="menu-toggle__icon" aria-hidden="true" />
          <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </div>

      <div id="mobile-menu" ref={panelRef} className={`mobile-menu ${open ? 'is-open' : ''}`} hidden={!open}>
        <nav aria-label="Mobile" className="mobile-menu__nav">
          <p className="mobile-menu__label">Services</p>
          <ul className="mobile-menu__services">
            {services.map((s) => {
              const Icon = serviceIcon[s.slug]
              return (
                <li key={s.slug}>
                  <NavLink to={`/services/${s.slug}`}><Icon size={20} /> {s.name}</NavLink>
                </li>
              )
            })}
          </ul>
          <ul className="mobile-menu__main">
            <li><NavLink to="/" end>Home</NavLink></li>
            <li><NavLink to="/services" end>All services</NavLink></li>
            {nav.map((n) => <li key={n.to}><NavLink to={n.to}>{n.label}</NavLink></li>)}
          </ul>
        </nav>
        <div className="mobile-menu__actions">
          <Link to="/book-a-clean" className="btn btn--primary btn--block">Book a home clean</Link>
          <Link to="/request-a-quote" className="btn btn--outline btn--block">Get a quote</Link>
          <button type="button" className="mobile-menu__close" onClick={close}><IconClose size={18} /> Close menu</button>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  const year = new Date().getFullYear()
  const { phone, whatsapp, email, hours } = site.contact
  const hasChannel = !!(phone || whatsapp || email)
  // The booking and quote forms are the call to action; repeating it below them only competes.
  const { pathname } = useLocation()
  const inFlow = pathname.startsWith('/book-a-clean') || pathname.startsWith('/request-a-quote')
  return (
    <footer className="site-footer tiles">
      <div className="wrap">
        {!inFlow && <div className="site-footer__cta">
          <div>
            <p className="site-footer__kicker">Kemas (adj.): neat, orderly, well kept.</p>
            <h2 className="site-footer__title">Let's get your place kemas.</h2>
          </div>
          <div className="site-footer__actions">
            <Link to="/book-a-clean" className="btn btn--sun">Book a home clean <IconArrow className="arrow" /></Link>
            <Link to="/request-a-quote" className="btn btn--ghost-inverse">Get a quote</Link>
          </div>
        </div>}
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <Link to="/" className="brand" aria-label={`${site.businessName} home`}><Logo size={38} inverse /></Link>
            <p>Home and office cleaning across {site.marketLabel}. One-time from {money(oneTime.rate * minimumHours)}, weekly from {money(weekly.rate * minimumHours)} a visit.</p>
          </div>
          <nav aria-label="Services">
            <h2 className="site-footer__h">Services</h2>
            <ul>{services.map((s) => <li key={s.slug}><Link to={`/services/${s.slug}`}>{s.name}</Link></li>)}</ul>
          </nav>
          <nav aria-label="Company">
            <h2 className="site-footer__h">Company</h2>
            <ul>
              <li><Link to="/about">About Seri Kemas</Link></li>
              <li><Link to="/pricing">Pricing</Link></li>
              <li><Link to="/gallery">Our work</Link></li>
              <li><Link to="/coverage">Areas we cover</Link></li>
              <li><Link to="/privacy">Privacy</Link></li>
            </ul>
          </nav>
          <div>
            <h2 className="site-footer__h">Get in touch</h2>
            <ul className="site-footer__contact">
              {whatsapp && <li><a href={`https://wa.me/${whatsapp}`} rel="noopener"><IconChat size={18} /> WhatsApp us</a></li>}
              {phone && <li><a href={`tel:${phone.replace(/[^\d+]/g, '')}`}><IconPhone size={18} /> {phone}</a></li>}
              {email && <li><a href={`mailto:${email}`}><IconMail size={18} /> {email}</a></li>}
              {!hasChannel && <li><Link to="/contact"><IconChat size={18} /> Contact options</Link></li>}
              <li><Link to="/book-a-clean">Book a home clean</Link></li>
              <li><Link to="/request-a-quote">Request a quote</Link></li>
              {hours && <li>{hours}</li>}
            </ul>
          </div>
        </div>
        <div className="site-footer__base">
          <p>© {year} {site.businessName}. Serving {site.marketLabel}.</p>
          <p className="site-footer__credit">Demo Site by Alex Cheong</p>
        </div>
      </div>
    </footer>
  )
}

/** One fixed action on small screens, matched to the page. */
function MobileAction() {
  const { pathname } = useLocation()
  const [show, setShow] = useState(false)
  // Hidden near the top and whenever the page's own main action or the footer
  // call to action is on screen, so one viewport never shows the same button twice.
  useEffect(() => {
    const visible = new Set<Element>()
    let io: IntersectionObserver | null = null
    const on = () => setShow(window.scrollY > 420 && visible.size === 0)
    const t = setTimeout(() => {
      const targets = document.querySelectorAll('[data-primary-cta], .site-footer__cta')
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)))
        on()
      })
      targets.forEach((el) => io!.observe(el))
    }, 300)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => { clearTimeout(t); io?.disconnect(); window.removeEventListener('scroll', on) }
  }, [pathname])
  if (pathname.startsWith('/request-a-quote') || pathname.startsWith('/book-a-clean') || pathname.startsWith('/contact')) return null
  const svc = pathname.startsWith('/services/') ? serviceBySlug(pathname.split('/')[2] ?? '') : undefined
  const quote = svc?.route === 'quote'
  const to = quote ? `/request-a-quote?service=${svc!.slug}` : '/book-a-clean'
  const label = quote ? quoteLabel(svc!.name) : 'Book a home clean'
  return (
    <div className={`quote-bar ${show ? 'is-shown' : ''}`}>
      {!quote && <span className="quote-bar__price">Weekly from <strong>{money(weekly.rate * minimumHours)}</strong></span>}
      <Link to={to} className="btn btn--primary" tabIndex={show ? 0 : -1} aria-hidden={!show || undefined}>{label}</Link>
    </div>
  )
}

export function Layout() {
  const { pathname, hash } = useLocation()
  const first = useRef(true)

  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (hash) {
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView())
      return
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    const h1 = document.querySelector<HTMLElement>('main h1')
    if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }) }
  }, [pathname, hash])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" key={pathname} className="page-enter">
        <Outlet />
      </main>
      <Footer />
      <MobileAction />
      <a className="wa-fab" href={`https://wa.me/6588841997?text=${encodeURIComponent('Nice Demo Website!')}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp (opens in a new tab)">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false"><path fill="currentColor" d="M16.02 3C8.84 3 3 8.83 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.96 12.96 0 0 0 16.02 29C23.2 29 29 23.17 29 16S23.2 3 16.02 3Zm0 23.8c-1.95 0-3.87-.52-5.54-1.52l-.4-.24-3.96 1.04 1.06-3.86-.26-.4A10.76 10.76 0 0 1 5.2 16c0-5.96 4.85-10.8 10.82-10.8 5.96 0 10.8 4.84 10.8 10.8 0 5.97-4.84 10.8-10.8 10.8Zm5.93-8.09c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.27-.19.22-.38.25-.7.08-.33-.16-1.38-.51-2.62-1.62-.97-.86-1.63-1.93-1.82-2.26-.19-.33-.02-.5.14-.67.15-.14.33-.38.49-.57.16-.19.22-.33.33-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.77-1-2.42-.27-.64-.54-.55-.73-.56h-.63c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.72 0 1.6 1.17 3.15 1.33 3.37.16.22 2.3 3.5 5.56 4.91.78.34 1.39.54 1.86.69.78.25 1.5.21 2.06.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.42.19-1.55-.08-.14-.3-.22-.62-.38Z"/></svg>
      </a>
    </>
  )
}
