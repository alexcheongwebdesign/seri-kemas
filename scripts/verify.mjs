// Browser checks for the site. Needs the dev or preview server running.
// Usage: node scripts/verify.mjs [baseUrl] [endpointUrl] [channelUrl]
//   baseUrl:     no contact settings (summary-only mode), default http://localhost:4330
//   endpointUrl: built with VITE_FORM_ENDPOINT=/api/enquiry and VITE_WHATSAPP set (optional)
//   channelUrl:  built with VITE_WHATSAPP only (optional)
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const BASE = process.argv[2] ?? 'http://localhost:4330'
const ENDPOINT_BASE = process.argv[3]
const CHANNEL_BASE = process.argv[4]
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const OUT = 'verification'
mkdirSync(OUT, { recursive: true })

const routes = ['/', '/services', '/pricing', '/gallery', '/book-a-clean', '/services/regular-home-cleaning', '/services/deep-cleaning', '/services/move-in-move-out-cleaning', '/services/post-renovation-cleaning', '/services/office-cleaning', '/coverage', '/about', '/contact', '/request-a-quote', '/privacy']
const widths = [360, 390, 768, 1024, 1280, 1440]
const results = []
const ok = (name, pass, detail = '') => { results.push({ name, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`) }

// Give React a moment to commit after each user action, as a person would.
const slow = (page) => { for (const m of ['click', 'tap', 'selectOption', 'check']) { const f = page[m].bind(page); page[m] = async (...a) => { const r = await f(...a); await page.waitForTimeout(120); return r } } return page }

const browser = await chromium.launch({ executablePath: CHROME, headless: true })

// 1. Every route at every width: renders, one h1, no horizontal overflow, no console errors, footer credit.
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 })
  const page = slow(await ctx.newPage())
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  for (const r of routes) {
    await page.goto(BASE + r, { waitUntil: 'networkidle' })
    const info = await page.evaluate(() => ({
      h1: document.querySelectorAll('main h1').length,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      credit: [...document.querySelectorAll('footer')].map((f) => f.innerText).join(' ').includes('Demo Site by Alex Cheong'),
      title: document.title,
      robots: document.querySelector('meta[name=robots]')?.content,
      wa: (() => { const a = document.querySelector('a.wa-fab'); if (!a) return ''; const b = a.getBoundingClientRect(); return getComputedStyle(a).position === 'fixed' && b.right > innerWidth - 40 && b.bottom > innerHeight - 140 && b.width >= 44 ? a.href : 'misplaced' })(),
    }))
    const name = `${r} @${w}`
    ok(`${name} renders one h1`, info.h1 === 1, `h1=${info.h1}`)
    ok(`${name} no horizontal overflow`, info.overflow <= 0, `overflow=${info.overflow}px`)
    ok(`${name} footer credit`, info.credit)
    ok(`${name} WhatsApp button bottom right`, info.wa === 'https://wa.me/6588841997?text=Nice%20Demo%20Website!', info.wa)
    if (w === 1440) ok(`${r} title + noindex`, !!info.title && info.robots?.includes('noindex'), info.title)
    if (w === 1440) {
      // Filled buttons: text against their own background must reach 4.5:1.
      const low = await page.evaluate(() => {
        const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number)
        const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
        return [...document.querySelectorAll('.btn')].filter((b) => b.offsetParent).flatMap((b) => {
          const s = getComputedStyle(b); const bg = rgb(s.backgroundColor)
          if (bg.length < 3 || (bg.length === 4 && bg[3] < 1)) return []
          const a = lum(rgb(s.color)), c = lum(bg); const ratio = (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)
          return ratio < 4.5 ? [`${b.textContent.trim().slice(0, 30)} ${ratio.toFixed(2)}`] : []
        })
      })
      ok(`${r} filled buttons have readable text`, low.length === 0, low.join(' | '))
    }
    if ([390, 1440].includes(w))
    {
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 80)) } scrollTo({ top: 0, behavior: 'instant' }) })
      await page.waitForTimeout(400)
      await page.screenshot({ path: `${OUT}/${w}${r === '/' ? '_home' : r.replace(/\//g, '_')}.png`, fullPage: true })
    }
  }
  ok(`no console errors @${w}`, errors.length === 0, errors.slice(0, 3).join(' | '))
  await ctx.close()
}

// 2. Demo wording appears only in the footer credit.
{
  const page = await browser.newPage()
  const hits = []
  for (const r of routes) {
    await page.goto(BASE + r, { waitUntil: 'networkidle' })
    const text = await page.evaluate(() => {
      const meta = [...document.querySelectorAll('meta')].map((m) => m.content).join(' ')
      const alts = [...document.querySelectorAll('img')].map((i) => i.alt).join(' ')
      const labels = [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ')
      return document.title + ' ' + document.body.innerText + ' ' + meta + ' ' + alts + ' ' + labels
    })
    const cleaned = text.replaceAll('Demo Site by Alex Cheong', '')
    const m = cleaned.match(/\b(demo|placeholder|lorem|sample|portfolio|fictional|mock-?up|alex cheong)\b/gi)
    if (m) hits.push(`${r}: ${[...new Set(m)].join(', ')}`)
  }
  ok('demo wording only in footer credit', hits.length === 0, hits.join(' | '))
  await page.close()
}

// 3. Internal links all resolve to a real page.
{
  const page = await browser.newPage()
  const links = new Set()
  for (const r of routes) {
    await page.goto(BASE + r, { waitUntil: 'networkidle' })
    for (const h of await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')))) links.add(h.split('#')[0])
  }
  const bad = []
  for (const l of links) {
    await page.goto(BASE + l, { waitUntil: 'networkidle' })
    const h1 = await page.textContent('main h1')
    if (/could not find/i.test(h1 ?? '')) bad.push(l)
  }
  ok(`internal links resolve (${links.size} checked)`, bad.length === 0, bad.join(', '))
  await page.close()
}

// 4. Journeys in summary-only mode (nothing configured: no endpoint, WhatsApp or email).
const pad = (n) => String(n).padStart(2, '0')
const localDay = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }
const activeName = (page) => page.evaluate(() => document.activeElement?.getAttribute('name') || document.activeElement?.id)
const text = (page, sel) => page.locator(sel).first().innerText()
const pickDay = async (page, n) => {
  const day = localDay(n)
  for (let i = 0; i < 3 && !(await page.locator(`.cal__day[data-date="${day}"]`).count()); i++) await page.click('.cal__nav >> nth=1')
  await page.click(`.cal__day[data-date="${day}"]`)
  return day
}
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] })
  const page = slow(await ctx.newPage())
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))

  // J1. Homepage finder: price per visit, carried into booking.
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  ok('J1 home finder: 2-bed condo weekly is RM 136', /136/.test(await text(page, '.finder__price')) && /4 cleaner-hours × RM 34/.test(await text(page, '.finder__math')))
  await page.click('.finder label.opt:has-text("One-time")')
  await page.waitForTimeout(500)
  ok('J1 home finder: one-time is RM 160', /160/.test(await text(page, '.finder__price')))
  await page.click('.finder label.opt:has-text("3")')
  await page.waitForTimeout(500)
  ok('J1 home finder: 3 bedrooms suggests 2 cleaners × 3 hours = RM 240 one-time', /2 cleaners × 3 hours/.test(await text(page, '.finder__session')) && /240/.test(await text(page, '.finder__price')))
  await page.click('.finder__actions a')
  await page.waitForURL(/book-a-clean/); await page.waitForTimeout(300)
  ok('J1 finder -> booking keeps plan', await page.isChecked('input[name=frequency][value=one-time]'))

  // J2. Price ladder: all four plans and supplies.
  await page.goto(BASE + '/pricing', { waitUntil: 'networkidle' })
  const ladder = async () => (await page.locator('.ladder__row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' '))
  const rows = await ladder()
  ok('J2 ladder: one-time 160, monthly 152, fortnightly 144, weekly 136', /160/.test(rows[0]) && /152/.test(rows[1]) && /144/.test(rows[2]) && /136/.test(rows[3]), rows.map((r) => r.match(/RM ?(\d+) a visit/)?.[1]).join(','))
  await page.click('.ladder .toggle')
  await page.waitForTimeout(600)
  const rows2 = await ladder()
  ok('J2 ladder: supplies make weekly RM 166', /166/.test(rows2[3]) && /190/.test(rows2[0]))
  await page.click('.ladder .stepper__btn[aria-label^="More"]')
  await page.waitForTimeout(600)
  ok('J2 ladder: 5 cleaner-hours weekly with supplies is RM 200', /200/.test((await ladder())[3]))

  // J3. Full booking: weekly, 2-bed condo, supplies -> RM 166, calendar date, review, copy.
  await page.goto(BASE + '/book-a-clean?plan=weekly&location=47400', { waitUntil: 'networkidle' })
  ok('J3 booking: summary-mode notice and 4 steps', /Online sending is not switched on yet/.test(await text(page, '.delivery-note')) && (await page.locator('.steps li').count()) === 4)
  ok('J3 booking: postcode 47400 recognised as covered', /We cover/.test(await text(page, '.inline-status')))
  await page.click('.flow__nav button[type=submit]')
  await page.click('.flow__nav button[type=submit]')
  ok('J3 booking: empty step 2 focuses first missing answer', (await activeName(page)) === 'propertyType')
  await page.click('label.home-opt:has(input[value=condo])')
  await page.click('label.pill:has(input[value="2-bed"])')
  await page.click('.supplies label:has(input[value=team])')
  await page.waitForTimeout(600)
  ok('J3 booking: weekly 2-bed with supplies estimates RM 166', /166/.test(await text(page, '.est__price')), await text(page, '.est__price'))
  ok('J3 booking: cleaner-hours vs time on site explained', /4\s*cleaner-hours you pay for/.test(await text(page, '.session__math')) && /the team is at your home/.test(await text(page, '.session__math')))
  await page.click('.flow__nav button[type=submit]')
  await page.click('.flow__nav button[type=submit]')
  ok('J3 booking: date and time required, focus on the calendar', (await activeName(page)) === 'date' && (await page.locator('.field-error').count()) >= 2)
  const day = await pickDay(page, 5)
  ok('J3 booking: chosen calendar day registers as selected', (await page.getAttribute(`.cal__day[data-date="${day}"]`, 'aria-label')).includes('selected'))
  await page.click('.slot:has(input[value=morning])')
  await page.click('.flow__nav button[type=submit]')
  const review = await text(page, '.flow__panel')
  ok('J3 booking: review shows plan, area, session, supplies, date', /Weekly/.test(review) && /47400/.test(review) && /1 cleaner/.test(review) && /Brought by the team/.test(review) && /RM 166/.test(review))
  ok('J3 booking: no contact fields and no "received" claim', (await page.locator('#name, #phone, #email').count()) === 0 && !/request received|booking confirmed/i.test(await page.innerText('main')))
  ok('J3 booking: summary mode says nothing has been sent', /Nothing has been sent/.test(await text(page, '.deliver')) && (await page.locator('.btn--whatsapp, .deliver__send').count()) === 0)
  await page.click('button:has-text("Copy summary")')
  await page.waitForTimeout(250)
  const clip = await page.evaluate(() => navigator.clipboard.readText())
  ok('J3 booking: copied summary has price and "not yet confirmed"', /Booking request/.test(clip) && /RM 166/.test(clip) && /not yet confirmed/.test(clip))
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.deliver__tools button:has-text("Download")')])
  ok('J3 booking: summary downloads as a text file', /\.txt$/.test(dl.suggestedFilename()))
  await page.screenshot({ path: OUT + '/1440_booking_review.png', fullPage: true })

  // J4. Booking edits: plan change from review, 3-bed one-time, extras.
  await page.click('button[aria-label="Edit plan"]')
  await page.click('label.plan:has(input[value=one-time])')
  await page.click('.flow__nav button[type=submit]')
  await page.click('label.pill:has(input[value="3-bed"])')
  await page.click('.supplies label:has(input[value=own])')
  await page.waitForTimeout(600)
  ok('J4 booking: 3-bed one-time is 2 × 3 h = 6 cleaner-hours = RM 240', /240/.test(await text(page, '.est__price')) && /6\s*cleaner-hours/.test(await text(page, '.session__math')))
  await page.click('.extra:has-text("Inside the oven")')
  await page.waitForTimeout(600)
  ok('J4 booking: oven extra adds a cleaner-hour (RM 280)', /280/.test(await text(page, '.est__price')))
  await page.click('.stepper__btn[aria-label="More: cleaners"]')
  await page.waitForTimeout(500)
  ok('J4 booking: 3 cleaners × 3 h + oven = 10 cleaner-hours = RM 400', /400/.test(await text(page, '.est__price')))

  // J5. Office planner on the service page carries into an office quote.
  await page.goto(BASE + '/services/office-cleaning', { waitUntil: 'networkidle' })
  await page.click('.office label.opt:has-text("Weekly")')
  await page.click('.office label.opt:has-text("Before opening")')
  await page.click('.office ~ * a[data-primary-cta], a[data-primary-cta]:has-text("office quote")')
  await page.waitForURL(/request-a-quote/); await page.waitForTimeout(300)
  ok('J5 office planner -> quote: service and answers carried', (await page.isChecked('input[name=service][value=office-cleaning]')) && (await page.isChecked('input[name=frequency][value="Weekly"]')) && (await page.isChecked('input[name=window][value^="Before opening"]')))
  await page.fill('#location', 'Bangsar')
  await page.click('.flow__nav button[type=submit]')
  ok('J5 office quote: missing washrooms/floors flagged', (await page.locator('.field-error').count()) >= 1)
  for (const g of ['washrooms', 'floors']) await page.locator(`input[name=${g}]`).first().check({ force: true })
  await page.click('.flow__nav button[type=submit]')
  await page.click('.flow__nav button[type=submit]')
  const qreview = await text(page, '.flow__panel')
  ok('J5 office quote: review lists office details and area', /Office cleaning/.test(qreview) && /Bangsar/.test(qreview) && /Weekly/.test(qreview))
  ok('J5 office quote: nothing claimed as sent', /Nothing has been sent/.test(await text(page, '.deliver')) && !/received/i.test(await page.innerText('main h1')))

  // J6. Post-renovation quote: photos optional, previews, removal, debris warning.
  await page.goto(BASE + '/request-a-quote?service=post-renovation-cleaning&location=Puchong', { waitUntil: 'networkidle' })
  await page.locator('input[name=debris][value="Not yet"]').check({ force: true })
  ok('J6 reno quote: debris "Not yet" shows a planning note', /after debris is removed/.test(await page.innerText('.qset')))
  for (const [k, v] of [['premises', 0], ['floorArea', 0], ['dust', 0], ['residue', 0]]) await page.locator(`input[name=${k}]`).nth(v).check({ force: true })
  await page.locator('input[name=scope]').first().check({ force: true })
  await page.click('.flow__nav button[type=submit]')
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  await page.setInputFiles('.photos__add input[type=file]', [{ name: 'hall.png', mimeType: 'image/png', buffer: png }, { name: 'kitchen.png', mimeType: 'image/png', buffer: png }])
  ok('J6 reno quote: two photo previews shown', (await page.locator('.photos__item').count()) === 2)
  ok('J6 reno quote: photo wording says they stay on this device', /stay on (this|your) device|not uploaded|aren't sent|are not sent/i.test(await page.innerText('.flow__panel')))
  await page.click('.photos__remove >> nth=0')
  ok('J6 reno quote: a photo can be removed', (await page.locator('.photos__item').count()) === 1)
  await page.click('.flow__nav button[type=submit]')
  ok('J6 reno quote: review notes 1 photo', /1 photo/.test(await text(page, '.flow__panel')))

  // J7. Move quote: role and occupancy questions; service switch clears answers.
  await page.goto(BASE + '/request-a-quote?service=move-in-move-out-cleaning', { waitUntil: 'networkidle' })
  const mv = await page.innerText('.qset')
  ok('J7 move quote: asks who you are and if the unit is empty', /tenant/i.test(mv) && /empty/i.test(mv))
  await page.locator('input[name=role]').first().check({ force: true })
  await page.click('label.svc-opt:has(input[value=deep-cleaning])')
  ok('J7 quote: switching service shows that service\'s questions', /last/i.test(await page.innerText('.qset')) && (await page.locator('input[name=role]').count()) === 0)

  // J8. Coverage: covered, nearby, unknown, invalid; map pin; carried into booking.
  await page.goto(BASE + '/coverage', { waitUntil: 'networkidle' })
  const cov = page.locator('.cov').first()
  const check = async (v) => { await cov.locator('input').fill(v); await cov.locator('button[type=submit]').click(); await page.waitForTimeout(150); return (await cov.innerText()).replace(/\s+/g, ' ') }
  ok('J8 coverage: postcode 47400 is covered', /Petaling Jaya/.test(await check('47400')) && /cover/i.test(await cov.innerText()))
  ok('J8 coverage: "TTDI" alias is covered', /Taman Tun Dr Ismail/.test(await check('TTDI')))
  ok('J8 coverage: Rawang is nearby, on request', /Ask us to confirm Rawang/.test(await check('Rawang')))
  ok('J8 coverage: unknown place handled', /not on our list|don't have|isn't on/i.test(await check('Ipoh')))
  ok('J8 coverage: invalid postcode shows an error', /5 digits/.test(await check('123')))
  await page.click('.cmap__pin:has-text("Cheras")')
  await page.waitForTimeout(200)
  ok('J8 coverage: tapping a map pin checks that area', /Cheras/.test(await cov.innerText()) && (await page.getAttribute('.cmap__pin:has-text("Cheras")', 'aria-pressed')) === 'true')
  await cov.getByRole('link', { name: 'Book a home clean' }).click()
  await page.waitForURL(/book-a-clean/); await page.waitForTimeout(300)
  ok('J8 coverage -> booking with area filled', /Cheras/.test(await page.inputValue('#location')))
  await page.goto(BASE + '/coverage', { waitUntil: 'networkidle' })
  await page.selectOption('.covpage select', { index: 2 })
  ok('J8 coverage: region select dims other pins', (await page.locator('.cmap__pin.is-dim').count()) > 0)
  ok('J8 coverage: accessible list of areas and postcodes', (await page.locator('.arealist li').count()) >= 29)

  // J9. Gallery: filter, lightbox keys, Escape, filter and scroll kept.
  await page.goto(BASE + '/gallery', { waitUntil: 'networkidle' })
  const all = await page.locator('.mosaic__item').count()
  await page.click('.gfilter button:has-text("Home")')
  await page.waitForTimeout(300)
  const homeCount = await page.locator('.mosaic__item').count()
  ok('J9 gallery: filter narrows and updates the URL', homeCount < all && /filter=home/.test(page.url()))
  await page.evaluate(() => scrollTo({ top: 400, behavior: 'instant' }))
  await page.waitForTimeout(150)
  await page.locator('.mosaic__btn').nth(1).click()
  await page.waitForSelector('.lightbox')
  const yOpen = await page.evaluate(() => scrollY)
  const t1 = await text(page, '.lightbox__title')
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(250)
  const t2 = await text(page, '.lightbox__title')
  await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(250)
  ok('J9 lightbox: arrow keys move between photos', t1 !== t2 && (await text(page, '.lightbox__title')) === t1)
  ok('J9 lightbox: count shows position within the filter', new RegExp(`2 / ${homeCount}`).test(await text(page, '.lightbox__count')))
  ok('J9 lightbox: caption and service action shown', (await page.locator('.lightbox__detail').count()) === 1 && (await page.locator('.lightbox__actions a').count()) >= 1)
  await page.keyboard.press('Escape'); await page.waitForTimeout(500)
  const after = await page.evaluate(() => ({ y: scrollY, focus: !!document.activeElement?.classList.contains('mosaic__btn') }))
  ok('J9 lightbox: Escape closes, filter and scroll kept, focus returned', (await page.locator('.lightbox').count()) === 0 && /filter=home/.test(page.url()) && after.y === yOpen && after.focus, JSON.stringify({ ...after, yOpen }))
  await page.click('.gfilter button:has-text("Deep")')
  await page.waitForTimeout(300)
  const pairBtn = page.locator('.mosaic__btn:has(.mosaic__pair)')
  if (await pairBtn.count()) {
    await pairBtn.first().click()
    ok('J9 lightbox: before/after pair is labelled illustrative and has a slider', /Illustrative/.test(await text(page, '.lightbox__place')) && (await page.locator('.lightbox [role=slider], .lightbox input[type=range]').count()) === 1)
    await page.keyboard.press('Escape')
  } else ok('J9 gallery: no before/after pair shown without both frames', true)

  // J10. Services: recommender and comparison.
  await page.goto(BASE + '/services', { waitUntil: 'networkidle' })
  await page.click('.rec__opt:has-text("My home")')
  await page.click('.rec__opt:has-text("Grease and grime")')
  await page.click('.rec__opt:has-text("2 bedrooms")')
  ok('J10 recommender: build-up recommends deep cleaning', /Deep cleaning/.test(await text(page, '.rec__title')))
  await page.click('.rec a.btn--primary')
  await page.waitForURL(/service=deep-cleaning/); await page.waitForTimeout(300)
  ok('J10 recommender -> deep quote preselected', await page.isChecked('input[name=service][value=deep-cleaning]'))
  await page.goto(BASE + '/services', { waitUntil: 'networkidle' })
  await page.click('.rec__opt:has-text("My home")')
  await page.click('.rec__opt:has-text("Lived-in")')
  await page.click('.rec__opt:has-text("Every two weeks")')
  await page.click('.rec__opt:has-text("3 bedrooms")')
  ok('J10 recommender: kept home, fortnightly, 3 bedrooms -> regular at RM 216', /Regular home cleaning/.test(await text(page, '.rec__title')) && /216/.test(await text(page, '.rec')))
  await page.click('.rec a.btn--primary')
  await page.waitForURL(/book-a-clean/); await page.waitForTimeout(300)
  ok('J10 recommender -> booking with plan carried', await page.isChecked('input[name=frequency][value=fortnightly]'))
  await page.goto(BASE + '/services#compare', { waitUntil: 'networkidle' })
  await page.click('.compare button:has-text("Office cleaning")')
  ok('J10 compare: adding a third service adds a column', (await page.locator('.compare thead th[scope=col]').count()) === 3)

  // J11. Regular planner -> booking.
  await page.goto(BASE + '/services/regular-home-cleaning', { waitUntil: 'networkidle' })
  ok('J11 planner: default weekly 2-bed is RM 136', /136/.test(await text(page, '.planner__price')))
  await page.click('.planner label:has-text("Fortnightly")')
  await page.click('.planner .toggle')
  await page.waitForTimeout(600)
  ok('J11 planner: fortnightly with supplies is RM 174', /174/.test(await text(page, '.planner__price')))
  await page.click('.planner__out a[data-primary-cta]')
  await page.waitForURL(/book-a-clean/); await page.waitForTimeout(300)
  ok('J11 planner -> booking: plan carried', await page.isChecked('input[name=frequency][value=fortnightly]'))

  // J12. Hotspots by keyboard; handover checklist; renovation stages.
  await page.goto(BASE + '/services/regular-home-cleaning', { waitUntil: 'networkidle' })
  await page.locator('.hotspot').nth(2).focus()
  await page.keyboard.press('Enter')
  ok('J12 hotspots: keyboard selects a spot and shows its tasks', (await page.getAttribute('.hotspot >> nth=2', 'aria-pressed')) === 'true' && (await page.locator('.hotspots__panel li').count()) > 0)
  await page.click('.hotspots button:has-text("Deep clean")')
  ok('J12 hotspots: deep clean mode adds steps', /Deep clean adds/.test(await page.innerText('.hotspots__panel')))
  await page.goto(BASE + '/services/move-in-move-out-cleaning', { waitUntil: 'networkidle' })
  await page.locator('.handover__item input').nth(0).check()
  await page.locator('.handover__item input').nth(1).check()
  ok('J12 handover: ticking items updates progress', /2 of \d+ done/.test(await text(page, '.handover__count')))
  await page.goto(BASE + '/services/post-renovation-cleaning', { waitUntil: 'networkidle' })
  await page.click('.stages__nav button:has-text("Next")')
  ok('J12 reno stages: next moves to stage 2', /Stage 2 of 6/i.test(await page.innerText('.stages__panel')))
  await page.locator('.stages__tabs [role=tab]').nth(1).focus()
  await page.keyboard.press('ArrowDown')
  ok('J12 reno stages: arrow keys move between stage tabs', (await page.getAttribute('.stages__tabs [role=tab] >> nth=2', 'aria-selected')) === 'true')

  // J13. Navigation: mega menu, contact composer, answers kept across pages.
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  await page.click('.mega__btn')
  ok('J13 mega menu: lists all five services with prices', (await page.locator('.mega__item').count()) === 5 && /RM 136/.test(await page.innerText('.mega__panel')))
  await page.keyboard.press('Escape')
  ok('J13 mega menu: Escape closes', await page.locator('#mega-panel').isHidden())
  await page.goto(BASE + '/contact', { waitUntil: 'networkidle' })
  await page.fill('#c-msg', 'Do you clean on public holidays?')
  await page.click('.contact__form button[type=submit]')
  ok('J13 contact: message prepared with copy option, nothing claimed sent', /Nothing has been sent/.test(await page.innerText('.contact__form')) && !/Message sent/.test(await page.innerText('.contact__form')))
  await page.goto(BASE + '/book-a-clean?plan=monthly&location=Cheras', { waitUntil: 'networkidle' })
  await page.click('header >> text=Our work')
  await page.click('header >> text=Book a clean')
  ok('J13 booking answers kept across pages in one visit', (await page.isChecked('input[name=frequency][value=monthly]')) && (await page.inputValue('#location')) === 'Cheras')

  ok('journeys: no console errors', errors.length === 0, errors.slice(0, 3).join(' | '))
  await ctx.close()
}

// 5. Phones: menu, page-aware sticky action, drawer, no duplicate CTA, reduced motion.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })
  const page = slow(await ctx.newPage())
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  await page.screenshot({ path: OUT + '/390_home_first_view.png' })
  await page.click('.menu-toggle')
  const menu = await page.innerText('#mobile-menu')
  ok('mobile menu: lists services, pricing, work, coverage, about, contact and both forms', ['Pricing', 'Our work', 'Coverage', 'About', 'Contact', 'Book a', 'quote', 'Deep cleaning'].every((w) => menu.includes(w)))
  await page.keyboard.press('Escape')
  ok('mobile menu: Escape closes and returns focus', (await page.locator('#mobile-menu').isHidden()) && (await page.evaluate(() => document.activeElement?.classList.contains('menu-toggle'))))
  const bar = async (r) => { await page.goto(BASE + r, { waitUntil: 'networkidle' }); await page.evaluate(() => scrollTo({ top: document.body.scrollHeight * 0.45, behavior: 'instant' })); await page.waitForTimeout(400); return (await page.locator('.quote-bar.is-shown').count()) ? (await page.innerText('.quote-bar a')).trim() : '' }
  ok('mobile action: home -> Book a home clean', /Book a home clean/.test(await bar('/')))
  ok('mobile action: deep cleaning page -> deep quote', /deep cleaning quote/i.test(await bar('/services/deep-cleaning')))
  ok('mobile action: office page -> office quote', /office cleaning quote/i.test(await bar('/services/office-cleaning')))
  const clash = async (sel) => page.evaluate((sel) => { const a = document.querySelector('.wa-fab').getBoundingClientRect(), b = document.querySelector(sel).getBoundingClientRect(); return !(a.bottom <= b.top || a.top >= b.bottom || a.right <= b.left || a.left >= b.right) }, sel)
  await bar('/services/deep-cleaning'); await page.waitForTimeout(800)
  ok('mobile WhatsApp button sits above the bottom bar', !(await clash('.quote-bar')))
  ok('mobile action: hidden on booking, quote and contact', (await bar('/book-a-clean')) === '' && (await bar('/request-a-quote')) === '' && (await bar('/contact')) === '')
  // Never two booking CTAs in one viewport: when the page's own primary CTA is on screen, the bar hides.
  const dup = []
  for (const r of ['/', '/services/regular-home-cleaning', '/services/office-cleaning', '/pricing']) {
    await page.goto(BASE + r, { waitUntil: 'networkidle' })
    const H = await page.evaluate(() => document.body.scrollHeight)
    for (let y = 0; y < H; y += 300) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(120)
      const both = await page.evaluate(() => {
        const shown = document.querySelector('.quote-bar.is-shown')
        if (!shown) return false
        return [...document.querySelectorAll('[data-primary-cta], .site-footer__cta')].some((el) => { const b = el.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight - 90 && b.height > 0 })
      })
      if (both) { dup.push(`${r}@${y}`); break }
    }
  }
  ok('mobile action: never shown alongside the page\'s own primary CTA', dup.length === 0, dup.join(', '))
  await page.goto(BASE + '/book-a-clean?plan=weekly&location=47400', { waitUntil: 'networkidle' })
  await page.tap('.flow__nav button[type=submit]')
  await page.tap('label.home-opt:has(input[value=condo])')
  await page.tap('label.pill:has(input[value="2-bed"])')
  await page.tap('.supplies label:has(input[value=team])')
  await page.waitForTimeout(500)
  ok('mobile WhatsApp button clears the estimate drawer', !(await clash('.drawer__bar')))
  ok('mobile booking: estimate drawer shows RM 166', /166/.test(await text(page, '.drawer__price')))
  await page.tap('.drawer__bar')
  ok('mobile booking: drawer opens with the breakdown', await page.locator('#drawer-body').isVisible())
  await page.waitForTimeout(250)
  ok('mobile WhatsApp button steps aside while the drawer is open', await page.evaluate(() => getComputedStyle(document.querySelector('.wa-fab')).opacity === '0'))
  await page.screenshot({ path: OUT + '/390_booking_drawer.png' })
  await page.goto(BASE + '/gallery', { waitUntil: 'networkidle' })
  await page.tap('.gfilter button:has-text("Moving")')
  await page.waitForTimeout(300)
  await page.tap('.mosaic__btn >> nth=0')
  const s1 = await text(page, '.lightbox__title')
  const box = await page.locator('.lightbox__media').boundingBox()
  await page.evaluate(({ x, y, w }) => {
    const el = document.querySelector('.lightbox__media')
    const t = (cx) => [new Touch({ identifier: 1, target: el, clientX: cx, clientY: y })]
    el.dispatchEvent(new TouchEvent('touchstart', { touches: t(x + w * 0.8), changedTouches: t(x + w * 0.8), bubbles: true }))
    el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: t(x + w * 0.1), bubbles: true }))
  }, { x: box.x, y: box.y + box.height / 2, w: box.width })
  await page.waitForTimeout(300)
  ok('mobile lightbox: swipe moves to the next photo', (await text(page, '.lightbox__title')) !== s1)
  await ctx.close()

  const rm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const p2 = await rm.newPage()
  await p2.goto(BASE + '/', { waitUntil: 'networkidle' })
  ok('reduced motion: all sections visible without scrolling', (await p2.evaluate(() => [...document.querySelectorAll('.reveal')].filter((e) => getComputedStyle(e).opacity !== '1').length)) === 0)
  await p2.goto(BASE + '/gallery', { waitUntil: 'networkidle' })
  ok('reduced motion: gallery tiles not animated', await p2.$$eval('.mosaic__item', (ls) => ls.every((l) => getComputedStyle(l).animationName === 'none')))
  await rm.close()
}

// 6. Configured delivery: endpoint success and failure, WhatsApp handoff.
async function fillBooking(page, base) {
  await page.goto(base + '/book-a-clean?plan=one-time&location=Bangsar', { waitUntil: 'networkidle' })
  await page.click('.flow__nav button[type=submit]')
  await page.click('label.home-opt:has(input[value=condo])')
  await page.click('label.pill:has(input[value="2-bed"])')
  await page.click('.supplies label:has(input[value=own])')
  await page.click('.flow__nav button[type=submit]')
  await pickDay(page, 4)
  await page.click('.slot:has(input[value=either])')
  await page.click('.flow__nav button[type=submit]')
}
if (ENDPOINT_BASE) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = slow(await ctx.newPage())
  let posted = null
  let fail = false
  await page.route('**/api/enquiry', async (route) => {
    const req = route.request()
    posted = (req.headers()['content-type'] ?? '').includes('json') ? JSON.parse(req.postData() ?? '{}') : { multipart: true, body: req.postData() ?? '' }
    await route.fulfill(fail ? { status: 500, body: 'error' } : { status: 200, contentType: 'application/json', body: '{"ok":true}' })
  })
  await fillBooking(page, ENDPOINT_BASE)
  ok('endpoint mode: notice says it is not confirmed until we reply', /not a confirmed appointment until we reply/.test(await text(page, '.delivery-note')))
  ok('endpoint mode: contact step shown', /Your details/.test(await text(page, '.flow__title')))
  await page.click('.flow__nav button[type=submit]')
  ok('endpoint mode: contact validation focuses name', (await activeName(page)) === 'name')
  await page.fill('#name', 'Nurul Aina')
  await page.fill('#phone', '012-345 6789')
  await page.click('.flow__nav button[type=submit]')
  fail = true
  await page.click('button:has-text("Send booking request")')
  await page.waitForSelector('.status--error')
  ok('endpoint failure: error shown, nothing claimed as sent', /has not been sent/.test(await text(page, '.deliver')) && !/received/i.test(await page.innerText('main h1')))
  ok('endpoint failure: retry and WhatsApp fallback offered', (await page.isVisible('button:has-text("Try sending again")')) && (await page.getAttribute('.btn--whatsapp', 'href')).startsWith('https://wa.me/60123456789?text='))
  fail = false
  await page.click('button:has-text("Try sending again")')
  await page.waitForSelector('text=Booking request received')
  ok('endpoint success: "received" only after the endpoint accepts', posted?.kind === 'booking' && posted?.contact?.name === 'Nurul Aina')
  ok('endpoint success: says the slot is not booked until confirmed', /not booked until we confirm/.test(await page.innerText('.received__steps')))
  await page.screenshot({ path: OUT + '/1440_booking_received.png' })
  // Quote with a photo goes as multipart.
  await page.goto(ENDPOINT_BASE + '/request-a-quote?service=deep-cleaning&location=Bangsar', { waitUntil: 'networkidle' })
  for (const k of ['propertyType', 'bedrooms', 'bathrooms', 'lastClean']) await page.locator(`input[name=${k}]`).first().check({ force: true })
  await page.click('.flow__nav button[type=submit]')
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  await page.setInputFiles('.photos__add input[type=file]', [{ name: 'oven.png', mimeType: 'image/png', buffer: png }])
  ok('endpoint mode: photo wording says photos are sent with the request', /sent with|go with|uploaded with|included with/i.test(await page.innerText('.flow__panel')))
  await page.click('.flow__nav button[type=submit]')
  await page.fill('#name', 'Nurul Aina'); await page.fill('#phone', '012-345 6789')
  await page.click('.flow__nav button[type=submit]')
  await page.click('button:has-text("Send quote request")')
  await page.waitForSelector('text=Quote request received')
  ok('endpoint mode: quote with photo posts multipart with the file', posted?.multipart && /oven\.png/.test(posted.body))
  await ctx.close()
}
if (CHANNEL_BASE) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = slow(await ctx.newPage())
  await fillBooking(page, CHANNEL_BASE)
  ok('channel mode: notice names WhatsApp', /send your booking request to us by WhatsApp/.test(await text(page, '.delivery-note')))
  await page.fill('#name', 'Nurul Aina')
  await page.fill('#phone', '012-345 6789')
  await page.click('.flow__nav button[type=submit]')
  const href = await page.getAttribute('.btn--whatsapp', 'href')
  const msg = decodeURIComponent(href.split('text=')[1] ?? '')
  ok('channel mode: WhatsApp link carries full request and contact', href.startsWith('https://wa.me/60123456789') && /Booking request/.test(msg) && /Nurul Aina/.test(msg) && /Bangsar/.test(msg))
  ok('channel mode: no "received" claim on handoff', !/request received/i.test(await page.innerText('main')))
  await ctx.close()
}

await browser.close()
const failed = results.filter((r) => !r.pass)
console.log('\n' + (results.length - failed.length) + '/' + results.length + ' checks passed')
if (failed.length) console.log('Failed:\n' + failed.map((f) => '  ' + f.name + '  ' + f.detail).join('\n'))
process.exit(failed.length ? 1 : 0)
