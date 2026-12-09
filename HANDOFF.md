# Seri Kemas Cleaning: developer handoff

Built 7 December 2026 and redesigned on 8 December 2026. The stack is React 19, Vite, TypeScript and native CSS. Nothing is published. The internal design plan is in `DESIGN-PLAN.md`.

## Run it

```
npm install
npm run dev          # or: npx vite --port 4330
npm run build        # type-check and build to dist/
npm run lint         # oxlint (warnings only, no errors)
npm run images       # rebuild public/images and the image manifest from gen-photos/

# Browser checks (needs Chrome). The 2nd and 3rd URLs are optional test servers:
#   4331: VITE_FORM_ENDPOINT=/api/enquiry VITE_WHATSAPP=60123456789
#   4332: VITE_WHATSAPP=60123456789
# In Git Bash, prefix every command with MSYS_NO_PATHCONV=1, or /api/enquiry is rewritten into a Windows path.
node scripts/verify.mjs http://localhost:4330 http://localhost:4331 http://localhost:4332
```

The last run passed 491 of 491 checks. It covers 15 routes at 360, 390, 768, 1024, 1280 and 1440 px, 13 journeys, readable button contrast, phone behaviour, reduced motion and all three delivery modes. Screenshots are saved in `verification/`.

## Live site

- Repo: https://github.com/alexcheongwebdesign/seri-kemas (public)
- Live: https://alexcheongwebdesign.github.io/seri-kemas/
- Every push to `main` rebuilds and redeploys through `.github/workflows/pages.yml` (Pages source: GitHub Actions). The workflow sets `PAGES_BASE=/seri-kemas/`; locally the site still serves from `/`.
- Deep links such as `/seri-kemas/services/deep-cleaning` are served by a copy of `index.html` saved as `404.html`. Visitors see the right page, but the HTTP status is 404, which is fine while `noindex` is on. Move to a host with real rewrites before indexing.

## Identity

- **Type:** Bricolage Grotesque for display and Plus Jakarta Sans for text, both self-hosted through @fontsource.
- **Colour:** teal (`--teal-700` #0f766e to `--teal-950`) on white and soft blue-green (`--air`), with mint accents. Sun yellow is used sparingly for the main call to action on dark bands. Charcoal ink is used for text. There are no ivory backgrounds.
- **Motifs:** a single rounded "droplet" corner on photos, a faint tile grid on hero and teal bands, and a swash under "kemas". The `kemas` definition line carries the brand meaning.

## Pages and interactive pieces

| Page | What it does |
| --- | --- |
| `/` | **Hero:** new headline and a session finder. Choosing home, bedrooms and frequency shows the price and carries into booking. **Price ladder:** cleaner-hours stepper and supplies toggle. **Service index:** hover list with a sticky photo. **Deep-clean band:** before/after slider, or a single photo if no matched pair exists. Then "who comes to your door" practices, a coverage map with a check, and an FAQ. |
| `/services` | A homes and businesses switch, a 3-question recommender that carries answers into booking or a quote, and a 2–3 service comparison table. |
| `/pricing` | The price ladder, a cleaner-hours and time-on-site explainer, suggested sessions by home size with plan tabs, extras and supplies, the basis for each quoted service, and a pricing FAQ. |
| `/services/regular-home-cleaning` | A planner covering home, bedrooms, frequency, cleaners, hours, extras and supplies. It shows the price per visit, the 4-weekly total and the saving against one-time, then continues to booking. Also a room hotspot demo (regular and deep modes; works by mouse, touch and keyboard, with a chip list as the small-screen alternative). |
| `/services/deep-cleaning` | What a deep clean adds, area by area. A bathroom before/after slider when the pair exists. Signs, process and quote factors. |
| `/services/move-in-move-out-cleaning` | Tenant, homeowner and landlord views, an interactive handover checklist with progress and copy, and a timeline. |
| `/services/post-renovation-cleaning` | Six-stage tabs with photos, a progress meter and previous/next. |
| `/services/office-cleaning` | A schedule planner (premises, floor area, frequency, before opening or after closing) with a week visual. It continues into the office quote with the answers filled in. |
| `/gallery` | Justified photo rows that never leave holes, with animated filters (All, Home, Deep, Moving, Renovation, Office) kept in `?filter=`. The lightbox has previous/next, arrow keys, Escape, swipe, captions, the service and a next step. Closing it keeps the filter and scroll position and returns focus. |
| `/coverage` | A map that plots every area at its real latitude and longitude, with no drawn boundaries. Search by area, alias or postcode. Results are covered, nearby (on request), unknown or invalid. Map pins are buttons. A region filter and a full list of areas and postcodes give a text alternative. |
| `/about` | The story, what "Seri" and "Kemas" mean, the team and their roles, and four working practices. |
| `/contact` | Routes to booking, a quote or coverage. Contact channels are shown only when configured. A message composer hands off honestly. |
| `/book-a-clean` | Steps: plan and area, then your home, then date and time, then review. Plan tiles show prices. Home tiles, bedroom pills, cleaner and hour steppers, extras and supplies. A month calendar that works by keyboard, and time slots. A sticky estimate on desktop and an estimate drawer on phones. |
| `/request-a-quote` | Steps: the job (service-specific questions), then photos and timing (up to 6 photos with previews; optional date), then review. Office asks about premises, floor area, frequency, window, washrooms and floors. Move asks about role, property, rooms and whether the unit is empty. Renovation asks about scope, dust, residue and debris, and warns if debris is still on site. |

A floating WhatsApp button sits bottom right on every page (`wa-fab` in `src/components/Layout.tsx`). It opens wa.me/6588841997 with the message "Nice Demo Website!" in a new tab, which is a fixed link Alex asked for and is separate from the enquiry delivery modes. On phones it lifts above the bottom action bar and the booking estimate bar, and steps aside while the estimate drawer or menu is open.

Selections (location, service, booking, quote answers) are held in memory for the visit and carry between pages. Nothing is stored after the tab closes.

## Pricing (all from `src/config/packages.ts`)

The price is cleaner-hours × the plan rate. The minimum is 4 cleaner-hours. Supplies and equipment are +RM 30 a visit.

| Plan | Rate | 4 cleaner-hours | With supplies |
| --- | --- | --- | --- |
| One-time | RM 40 | RM 160 | RM 190 |
| Monthly | RM 38 | RM 152 | RM 182 |
| Fortnightly | RM 36 | RM 144 | RM 174 |
| Weekly | RM 34 | RM 136 | RM 166 |

Suggested sessions: 1 or 2 bedrooms, 1 cleaner × 4 h; 3 bedrooms, 2 × 3 h; 4 bedrooms, 2 × 4 h; 5 or more, 2 × 5 h. Landed homes add 1 hour per cleaner. Extras add cleaner-hours at the plan rate. Time on site is about the cleaner-hours divided by the number of cleaners.

## Enquiry delivery

The site picks one of three modes from what is configured (`src/lib/delivery.ts`):

1. **Summary only (current preview).** A note before the form says nothing is sent. There is no contact step. The review offers Copy, Download (.txt), Share (photos included where the device supports it) and Email draft (no recipient filled in). Quote photos stay on the device.
2. **Channel (WhatsApp and/or email set).** A contact step is added. The review opens WhatsApp or a mailto with the message ready. Photos must be attached in that chat. It never claims the request was received.
3. **Endpoint (`VITE_FORM_ENDPOINT` set).** Send posts JSON, or multipart (`data` and `photos`) when photos are attached. "Request received" appears only after a 2xx response. A failure shows an error, a retry and the channel fallback.

Journey events go to `window.dataLayer` only if an analytics tag creates it. They carry no personal data.

## Photography

All photos are AI-generated (Canva) for this concept and show one consistent, uniformed, fictional Seri Kemas team in Klang Valley settings. Sources are in `gen-photos/`. `npm run images` writes WebP files at three widths to `public/images/` and records the sizes in `src/config/image-manifest.json`.

- Before/after pairs are generated as matched frames and are always labelled "Illustrative comparison". They never claim to be a customer's home. One pair exists now (`kitchen-before` / `kitchen-after`, used on the homepage and in the gallery).
- Not generated yet, because Canva's image quota kept cooling down: `bath-before` and `bath-after` (the deep-cleaning page shows its bathroom slider only once both exist), `office-night` (the office page uses the team photo instead), `reno-floor` (the last renovation stage keeps the previous photo), and `about-check` / `about-door` (the about page uses the kit and bedroom photos). Drop a JPG with that name into `gen-photos/` and run `npm run images`; the page picks it up.
- Gallery captions name the kind of room ("Condo kitchen"), never a suburb or a customer.
- `src/config/images.ts` `hasImage()` means a missing photo never shows as a broken image. Pairs without both frames drop out of the gallery. Sections fall back to another photo or a single image.
- `raw-photos/` holds the earlier Unsplash set. It is no longer used and can be deleted.

## Open business inputs (needed before launch)

- **Pricing:** confirm the rates, the minimum, the supplies fee, the suggested sessions, the landed-home extra hour and the extras.
- **Delivery and contact:** choose a form endpoint, a WhatsApp number and/or an email address. Supply business hours.
- **Policies:** supply reschedule, cancellation and re-clean policies. `site.policies` is empty, so none are promised.
- **Working practices shown on the site:** confirm each one before launch. These are:
  - cleaner names are sent before the visit
  - colour-coded cloths
  - a room checklist walk-through
  - the price is agreed first and extra time is asked about
  - registration with building management
  - access cards kept by the team lead
  - the same team for offices
  - one monthly invoice
  - "same cleaner where we can" on weekly and fortnightly plans
- **Coverage:** confirm the areas and postcodes. They were spot-checked, not taken from an official list.
- **About page story:** it is fictional (a founder from hotel housekeeping, starting in PJ and Bangsar). Replace it with the real story.
- **Photos:** replace them with real team and job photos, and real matched before/after pairs, when available.
- **Privacy:** get a PDPA review of the privacy page.
- **Trust content:** supply any testimonials, ratings, insurance or accreditation. None are shown until supplied.

## Notes

- The footer credit "Demo Site by Alex Cheong" is the only demo wording. The check script enforces this.
- `noindex` is on, and a sitemap and canonicals are produced only once `siteUrl` is set.
- The map projection and pins are in `src/components/CoverageMap.tsx`. Each area's coordinates are in `src/config/site.ts`.
