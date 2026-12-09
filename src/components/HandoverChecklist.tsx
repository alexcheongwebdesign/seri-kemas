import { useState } from 'react'
import { copyText } from '../lib/delivery'

type Who = 'us' | 'you'
const groups: { room: string; items: { t: string; who: Who }[] }[] = [
  { room: 'Before the day', items: [
    { t: 'All belongings, rubbish and bulky items removed', who: 'you' },
    { t: 'Service lift and access cards booked with management', who: 'you' },
    { t: 'Water and electricity still connected', who: 'you' },
  ] },
  { room: 'Kitchen', items: [
    { t: 'Inside every cabinet and drawer wiped', who: 'us' },
    { t: 'Hob, hood exterior and backsplash degreased', who: 'us' },
    { t: 'Sink, tap and drain area descaled', who: 'us' },
  ] },
  { room: 'Bathrooms', items: [
    { t: 'Toilet, basin and shower scrubbed and descaled', who: 'us' },
    { t: 'Mirror, glass and fittings polished', who: 'us' },
    { t: 'Exhaust fan cover wiped', who: 'us' },
  ] },
  { room: 'Bedrooms and living', items: [
    { t: 'Inside wardrobes and built-ins wiped', who: 'us' },
    { t: 'Switches, sockets, doors and handles wiped', who: 'us' },
    { t: 'Marks on walls spot-cleaned where safe', who: 'us' },
  ] },
  { room: 'Windows and balcony', items: [
    { t: 'Sliding door and window tracks brushed out', who: 'us' },
    { t: 'Inside glass and frames wiped', who: 'us' },
    { t: 'Balcony floor swept and washed', who: 'us' },
  ] },
  { room: 'Handover', items: [
    { t: 'Walk through the unit with our team at the end', who: 'you' },
    { t: 'Photos taken for your own handover record', who: 'you' },
    { t: 'Keys and access cards returned', who: 'you' },
  ] },
]
const all = groups.flatMap((g) => g.items.map((i) => `${g.room}: ${i.t}`))

/**
 * A working handover checklist. Tick items as they are done; the progress ring
 * fills. Items marked "You" are what the tenant or owner looks after.
 */
export function HandoverChecklist() {
  const [done, setDone] = useState<string[]>([])
  const [copied, setCopied] = useState(false)
  const pct = Math.round((done.length / all.length) * 100)
  const C = 2 * Math.PI * 34

  const copy = async () => {
    const text = ['Move-out handover checklist', ...groups.flatMap((g) => [``, g.room.toUpperCase(), ...g.items.map((i) => `[${done.includes(`${g.room}: ${i.t}`) ? 'x' : ' '}] ${i.t}${i.who === 'you' ? ' (you)' : ''}`)])].join('\n')
    setCopied(await copyText(text))
  }

  return (
    <div className="handover">
      <div className="handover__side">
        <div className="handover__ring" aria-hidden="true">
          <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" className="handover__track" /><circle cx="40" cy="40" r="34" className="handover__fill" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - pct / 100) }} /></svg>
          <span>{pct}%</span>
        </div>
        <p className="handover__count" aria-live="polite">{done.length} of {all.length} done</p>
        <p className="small">Use it on the day. <span className="tag tag--us">Us</span> is what our team cleans; <span className="tag tag--you">You</span> is yours to sort.</p>
        <div className="handover__actions">
          <button type="button" className="btn btn--outline btn--sm" onClick={copy}>{copied ? 'Copied' : 'Copy the checklist'}</button>
          {done.length > 0 && <button type="button" className="text-link" onClick={() => setDone([])}>Clear ticks</button>}
        </div>
      </div>
      <div className="handover__groups">
        {groups.map((g) => (
          <fieldset key={g.room} className="handover__group">
            <legend>{g.room}</legend>
            {g.items.map((i) => {
              const k = `${g.room}: ${i.t}`
              const on = done.includes(k)
              return (
                <label key={k} className={`handover__item ${on ? 'is-done' : ''}`}>
                  <input type="checkbox" checked={on} onChange={() => setDone((d) => on ? d.filter((x) => x !== k) : [...d, k])} />
                  <span className="handover__box" aria-hidden="true" />
                  <span className="handover__text">{i.t}</span>
                  <span className={`tag tag--${i.who}`}>{i.who === 'us' ? 'Us' : 'You'}</span>
                </label>
              )
            })}
          </fieldset>
        ))}
      </div>
    </div>
  )
}
