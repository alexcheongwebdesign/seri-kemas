import { hasImage } from '../config/images'
import { Link } from 'react-router-dom'
import { IconArrow } from '../components/Icons'
import { Photo } from '../components/Photo'
import { Reveal } from '../components/Reveal'
import { site } from '../config/site'
import { useMeta } from '../lib/meta'

const roles = [
  { t: 'Cleaners', d: 'The people in your home. They work from the room checklist and carry the colour-coded kit.' },
  { t: 'Team leads', d: 'Lead the two- and three-person jobs, check the work against the list and walk you through it at the end.' },
  { t: 'Scheduling', d: 'Confirm your time and price, send the team names, and answer when you need to change something.' },
]

const promises = [
  { t: 'We tell you the price before the visit', d: 'Your estimate is confirmed before anything is booked. If a job needs more time than planned, we ask before carrying on.' },
  { t: 'We say no to work we shouldn’t do', d: 'Mould on walls, biohazards, heavy cement: these need specialists, and we will say so rather than make it worse.' },
  { t: 'We leave things where we found them', d: 'We tidy, but we do not reorganise. Papers on desks stay where they are, and cupboards are only opened if you ask.' },
  { t: 'We check before we leave', d: 'Every visit ends with the room checklist. If you are home, we go through it with you.' },
]

export default function About() {
  useMeta('About us', `${site.businessName}: a Klang Valley cleaning company named for what we leave behind, a home that is neat, bright and well kept.`)
  return (
    <>
      <section className="about-hero">
        <div className="wrap about-hero__grid">
          <div>
            <nav className="breadcrumb" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li><li><span aria-current="page">About</span></li></ol></nav>
            <h1>Named for what we leave behind</h1>
            <p className="lead">Seri Kemas began with a simple idea from hotel housekeeping: a room is only clean when every room is cleaned the same way, every time, whoever does it.</p>
          </div>
          <dl className="words">
            <div className="words__item"><dt lang="ms">Seri</dt><dd>Radiance, a quiet brightness. What a room has when the light hits a clean surface.</dd></div>
            <div className="words__item words__item--sun"><dt lang="ms">Kemas</dt><dd>Neat, orderly, well kept. What your home feels like when we close the door.</dd></div>
          </dl>
        </div>
      </section>

      <section className="section" aria-labelledby="story-h">
        <div className="wrap story">
          <Reveal className="story__media photo photo--drop">
            {hasImage('about-door')
              ? <Photo image="about-door" alt="A Seri Kemas cleaner slipping on shoe covers at a condo front door before starting work" sizes="(min-width: 1000px) 45vw, 100vw" />
              : <Photo image="kit" alt="The Seri Kemas cleaning kit laid out: caddy, colour-coded microfibre cloths, spray bottles, gloves, brushes, squeegee and shoe covers" sizes="(min-width: 1000px) 45vw, 100vw" />}
          </Reveal>
          <Reveal className="story__text">
            <p className="eyebrow">Our story</p>
            <h2 id="story-h">From hotel corridors to Klang Valley homes</h2>
            <p>Our founder spent years running housekeeping teams in Kuala Lumpur hotels, where forty rooms a day had to look exactly alike. The method was simple: a checklist for every room, the right cloth for every surface, and someone who checks.</p>
            <p>Home cleaning, by comparison, often came down to luck: who turned up, what they remembered, what they brought. Seri Kemas set out to bring the hotel method home, at a price that works for a weekly visit.</p>
            <p>We started with condos around Petaling Jaya and Bangsar, and now cover homes and offices from Kepong down to Putrajaya.</p>
          </Reveal>
        </div>
      </section>

      <section className="section band-air" aria-labelledby="team-h">
        <div className="wrap">
          <div className="section-head section-head--row">
            <div>
              <p className="eyebrow">The team</p>
              <h2 id="team-h">Recognisable at the door</h2>
              <p>The teal uniform, the caddy and the shoe covers are the same on every visit. So is the checklist.</p>
            </div>
          </div>
          <div className="team">
            <div className="team__photo photo">
              <Photo image="team" alt="Five Seri Kemas cleaners in teal uniforms standing together in a condo lobby with their cleaning kit" sizes="(min-width: 1000px) 60vw, 100vw" focus="50% 40%" />
            </div>
            <ul className="team__roles">
              {roles.map((r) => <li key={r.t}><h3>{r.t}</h3><p>{r.d}</p></li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="prom-h">
        <div className="wrap story story--flip">
          <Reveal className="story__media photo photo--drop-r">
            {hasImage('about-check')
              ? <Photo image="about-check" alt="A Seri Kemas team lead ticking off a room checklist on a tablet" sizes="(min-width: 1000px) 45vw, 100vw" />
              : <Photo image="bedroom" alt="A Seri Kemas cleaner smoothing a fresh bedsheet in a bedroom" sizes="(min-width: 1000px) 45vw, 100vw" />}
          </Reveal>
          <Reveal className="story__text">
            <p className="eyebrow">How we work</p>
            <h2 id="prom-h">Four things we hold to</h2>
            <dl className="promises">
              {promises.map((p) => <div key={p.t}><dt>{p.t}</dt><dd>{p.d}</dd></div>)}
            </dl>
          </Reveal>
        </div>
      </section>

      <section className="section section--tight band-mint">
        <div className="wrap about-next">
          <p className="h3">See the work for yourself, or find out what your clean would cost.</p>
          <div className="about-next__actions">
            <Link to="/gallery" className="btn btn--outline">Our work</Link>
            <Link to="/pricing" className="btn btn--primary">Pricing <IconArrow className="arrow" /></Link>
          </div>
        </div>
      </section>
    </>
  )
}
