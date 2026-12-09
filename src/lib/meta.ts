import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { site } from '../config/site'

function setMeta(selector: string, attr: string, key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = value
}

/** Sets the page title, description, social tags and (for a live domain) canonical. */
export function useMeta(title: string, description: string) {
  const { pathname } = useLocation()
  useEffect(() => {
    const full = pathname === '/' ? `${site.businessName} | ${title}` : `${title} | ${site.businessName}`
    document.title = full
    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', full)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[name="robots"]', 'name', 'robots', site.noindex ? 'noindex, nofollow' : 'index, follow')

    const existing = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (site.siteUrl) {
      const link = existing ?? document.createElement('link')
      link.rel = 'canonical'
      link.href = site.siteUrl.replace(/\/$/, '') + pathname
      if (!existing) document.head.appendChild(link)
    } else {
      existing?.remove()
    }
  }, [title, description, pathname])
}
