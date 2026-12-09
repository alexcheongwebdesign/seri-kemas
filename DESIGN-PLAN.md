# Seri Kemas Cleaning: redesign plan (internal)

## Review of the current build (7 Dec)
- Function is sound: booking maths, quote branching, delivery modes, coverage lookup, journey continuity.
- Look is generic: every section is a bordered rounded card, cool-grey page, Source Sans throughout, one teal. No brand motif.
- Photography is unrelated stock: cleaners in street clothes, European interiors, no Malaysian cues, no consistent team.
- Home repeats itself: three path cards, then the full service list, then two coverage forms, then steps that restate the booking form.
- Gallery is 15 identical cards with two links each. No lightbox, no comparisons.
- About repeats service and pricing copy. No story, no team.
- Coverage is a list and a filter, no sense of place.
- Booking works but looks like a generic form: selects for cleaners/hours, native date input (the previous review hit a date that did not register), no mobile estimate.
- Summary-only ending (Copy summary) feels unfinished.

## What the references do well (patterns, not copies)
- Helpling SG / Maideasy MY: price per visit is visible before any form; hours tied to home size.
- Luce SG: separate home and business paths; carousels the user controls.
- Auntie Cleaner SG: WhatsApp-first contact; job types easy to find.
- Ultra Cleaning MY: draggable before/after as proof of work.
- Recommend.my: ask only what changes the session.
- Good international cleaning sites (e.g. Molly Maid, Helpling DE): one hero action, trust content about who enters your home, room checklists.

## Creative direction: "Kemas" (neat, orderly, in Malay)
- Idea: Seri = radiance, Kemas = neat and tidy. The brand is the satisfying moment a space becomes kemas. Visual language comes from the wipe stroke (a single clean arc), the sparkle, and the grid of Malaysian floor tiles.
- Palette: deep teal ink #0B4F4C, Seri teal #0F766E, fresh mint #7FE0C2 / mint wash #E3F7F0, blue-green air #EEF7F6, white, charcoal #15202B, slate #4A5A66. Accent: glove yellow #FFC83D used sparingly (highlights, price chips, focus on key numbers).
- Type: Bricolage Grotesque (headings, friendly but sturdy, slightly condensed) + Plus Jakarta Sans (UI and body; designed in Jakarta, a regional sans). Moderate heading sizes, tight rhythm, no oversized editorial type, no ivory.
- Shapes: photos with one large "droplet" corner; mint colour blocks that bleed off the page edge; tile-grid texture at 4% opacity behind data sections; wipe-stroke underline under one key word per page.
- Photography: one generated set with a consistent uniform (teal polo, charcoal trousers, yellow gloves), a multi-ethnic Malaysian team, KL/PJ condos, terrace houses and Klang Valley offices. Natural light, unglamorous but tidy homes. Matched illustrative before/after pairs made from the same frame, labelled as illustrative.
- Motion: short (150 to 300 ms), reveal once, wipe-in on images, animated price numbers, gallery filter transitions, hotspot pulses on focus only. All off under reduced motion.

## Information architecture
- Header: Services (mega menu with five services + "Not sure? Find your clean"), Pricing, Our work, Coverage, About, Contact. Actions: Get a quote (text) + Book a clean (button).
- New routes: /pricing, /contact. Keep all existing routes.
- Home: hero with built-in session finder (home: bedrooms + frequency → session and price → Book; business → floor area → office quote) → price ladder (per visit, cleaner-hour maths, supplies) → services strip (image-led, asymmetrical) → featured before/after story → "Who comes to your door" trust block → coverage map teaser with one area check → short FAQ → closing CTA.
- Services: Home/Business switch, image-led service rows, interactive compare (pick two), 3-question recommender that carries answers into booking or quote.
- Service pages: shared shell, service-specific centrepiece: regular = session planner + room hotspots; deep = regular-vs-deep hotspot toggle + process; move = audience tabs + interactive handover checklist; post-reno = six-stage visual process; office = schedule builder + zones, straight into office quote.
- Gallery: mosaic with varied ratios, animated filters, full-screen lightbox (keys, swipe, captions, service actions), before/after pairs on top.
- Coverage: SVG map plotted from real coordinates (no invented boundaries), region list as accessible alternative, one search box (area or postcode) with covered / nearby on request / unknown / invalid outcomes.
- About: meaning of the name, story, how a visit runs, team and equipment, quality and feedback, short timeline.
- Contact: configured channels only; otherwise booking, quote and a prepared message the visitor sends through their own app.
- Booking: plan tiles with savings, property illustrations, cleaner and hour steppers with cleaner-hours vs time-on-site explanation, animated estimate, custom calendar, mobile estimate drawer, polished review.
- Quote: fewer steps, service-specific questions, optional photos (sent only with an endpoint; otherwise kept on the device and the visitor attaches them in their own message), finish with send / share / download / copy depending on configuration.
