import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CoverageCheck } from '../components/CoverageCheck'
import { CoverageMap } from '../components/CoverageMap'
import { site } from '../config/site'
import type { CoverageResult } from '../lib/coverage'
import { useMeta } from '../lib/meta'

export default function Coverage() {
  useMeta('Areas we cover', `Check whether ${site.businessName} covers your area or postcode in ${site.marketLabel}, and see every area we serve.`)
  const [pin, setPin] = useState<string>()
  const [region, setRegion] = useState<string>('')
  const [found, setFound] = useState<string>()
  const total = site.coverage.reduce((n, g) => n + g.areas.length, 0)

  const onResult = (r: CoverageResult) => {
    if (r.status === 'covered') { setFound(r.area.name); setRegion(r.region) }
    else if (r.status === 'nearby') { setFound(r.area.name); setRegion('') }
    else setFound(undefined)
  }

  return (
    <>
      <section className="page-hero page-hero--slim tiles tiles--light">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li><li><span aria-current="page">Coverage</span></li></ol></nav>
          <h1>Where we clean</h1>
          <p className="lead">{total} areas across Kuala Lumpur and Selangor, from Kepong and Sungai Buloh down to Putrajaya and Bangi. A few places just beyond are covered on request.</p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="wrap covpage">
          <div className="covpage__side">
            <CoverageCheck heading="Check your area or postcode" onResult={onResult} preset={pin} />
            <div className="covpage__regions">
              <label htmlFor="region" className="field-label">Highlight a region</label>
              <select id="region" className="input" value={region} onChange={(e) => setRegion(e.target.value)}>
                <option value="">All regions</option>
                {site.coverage.map((g) => <option key={g.region} value={g.region}>{g.region} ({g.areas.length})</option>)}
              </select>
            </div>
            <ul className="covpage__legend">
              <li><span className="covpage__key covpage__key--in" aria-hidden="true" /> Regular coverage</li>
              <li><span className="covpage__key covpage__key--near" aria-hidden="true" /> On request, after a travel check</li>
            </ul>
          </div>
          <div className="covpage__map">
            <CoverageMap selected={pin ?? found} onSelect={setPin} highlightRegion={region || undefined} />
            <p className="small covpage__note">Dots sit at the centre of each area. The glow is not a boundary: if your street is near the edge, check the postcode.</p>
          </div>
        </div>
      </section>

      <section className="section band-air" aria-labelledby="list-h">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Every area</p>
            <h2 id="list-h">Areas and postcodes</h2>
            <p>The same list as the map, for reading or searching with your browser.</p>
          </div>
          <div className="arealist">
            {site.coverage.map((g) => (
              <section key={g.region} className={`arealist__group ${region && region !== g.region ? 'is-dim' : ''}`} aria-labelledby={`r-${g.region.replace(/\W+/g, '-')}`}>
                <h3 id={`r-${g.region.replace(/\W+/g, '-')}`}>{g.region}</h3>
                <ul>
                  {g.areas.map((a) => (
                    <li key={a.name}>
                      <button type="button" className="arealist__btn" onClick={() => { setPin(a.name); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>{a.name}</button>
                      <span className="arealist__pc">{a.postcodes.join(', ')}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <section className="arealist__group arealist__group--near" aria-labelledby="r-near">
              <h3 id="r-near">On request</h3>
              <p className="small">Regular plans and larger jobs, once we've checked team travel.</p>
              <ul>
                {site.nearby.map((a) => (
                  <li key={a.name}>
                    <button type="button" className="arealist__btn" onClick={() => { setPin(a.name); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>{a.name}</button>
                    <span className="arealist__pc">{a.postcodes.join(', ')}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </section>
    </>
  )
}
