import { hasImage, type ImageKey } from './images'

export type GalleryGroup = 'home' | 'deep' | 'move' | 'reno' | 'work'

export const galleryGroups: { id: GalleryGroup; label: string; short: string }[] = [
  { id: 'home', label: 'Home cleaning', short: 'Home' },
  { id: 'deep', label: 'Deep cleaning', short: 'Deep' },
  { id: 'move', label: 'Move-in and move-out', short: 'Moving' },
  { id: 'reno', label: 'Post-renovation', short: 'Renovation' },
  { id: 'work', label: 'Office cleaning', short: 'Office' },
]

export type GalleryItem = {
  id: string
  group: GalleryGroup
  image: ImageKey
  alt: string
  /** Short caption shown on the tile. */
  title: string
  /** Where, shown in the lightbox. */
  place: string
  /** What the team is doing and why, shown in the lightbox. */
  detail: string
  service: string
  /** Mosaic shape. */
  shape?: 'wide' | 'tall' | 'square'
  /** Matched pair: same frame, before the clean. Illustrative only. */
  before?: ImageKey
}

// Photos show the Seri Kemas team and the kind of work each service covers, in
// staged settings. Places are kinds of room, never a customer's address.
// Pairs marked `before` are illustrative: the same frame shown before and after,
// not a record of a specific customer's home.
const allItems: GalleryItem[] = [
  { id: 'kitchen-pair', group: 'deep', image: 'kitchen-after', before: 'kitchen-before', shape: 'wide', alt: 'A condo kitchen with clean counters, hob, hood and backsplash', title: 'Kitchen reset', place: 'Condo kitchen', detail: 'Hood and backsplash degreased, hob cleared of burnt-on spills, sink descaled and counters cleared and wiped. Illustrative comparison of the same kitchen before and after a deep clean.', service: 'deep-cleaning' },
  { id: 'living', group: 'home', image: 'living', shape: 'wide', alt: 'A Seri Kemas cleaner vacuuming a woven rug in a condo living room', title: 'Weekly living room', place: 'Condo living room', detail: 'Rug and floor vacuumed after dusting shelves and ledges top to bottom, so nothing settles back on a clean floor.', service: 'regular-home-cleaning' },
  { id: 'bathroom', group: 'home', image: 'bathroom', shape: 'tall', alt: 'A Seri Kemas cleaner in a teal hijab scrubbing shower wall tiles', title: 'Shower walls', place: 'Condo bathroom', detail: 'Shower tiles scrubbed with a separate bathroom-only cloth and brush. Colour-coded cloths keep bathroom and kitchen work apart.', service: 'regular-home-cleaning' },
  { id: 'bedroom', group: 'home', image: 'bedroom', shape: 'tall', alt: 'A Seri Kemas cleaner smoothing a fresh bedsheet in a terrace house bedroom', title: 'Fresh linen', place: 'Terrace house bedroom', detail: 'Beds made with the fresh linen you leave out, after the room has been dusted and the floor done.', service: 'regular-home-cleaning' },
  { id: 'hob', group: 'home', image: 'hob', shape: 'wide', alt: 'Gloved hands wiping a black induction hob with a blue microfibre cloth', title: 'Hob and counters', place: 'Condo kitchen', detail: 'Induction hob wiped streak-free with a damp then dry microfibre. Counters cleared, wiped and set back as you left them.', service: 'regular-home-cleaning' },
  { id: 'hood', group: 'deep', image: 'hood', shape: 'tall', alt: 'A Seri Kemas cleaner degreasing the underside of a cooker hood', title: 'Cooker hood degreasing', place: 'Terrace house kitchen', detail: 'The underside of the hood holds years of cooking oil. It is degreased by hand, then the mosaic backsplash below is done.', service: 'deep-cleaning' },
  { id: 'grout', group: 'deep', image: 'grout', shape: 'wide', alt: 'A cleaner kneeling to scrub floor tile grout with a narrow brush', title: 'Grout lines', place: 'Bathroom floor', detail: 'Grout lines scrubbed one by one with a narrow brush. Part of every deep clean, never part of a regular visit.', service: 'deep-cleaning' },
  { id: 'bath-pair', group: 'deep', image: 'bath-after', before: 'bath-before', shape: 'wide', alt: 'A clean condo bathroom with clear shower glass and bright grout', title: 'Bathroom descale', place: 'Condo bathroom', detail: 'Shower glass descaled, grout scrubbed, basin and tap polished. Illustrative comparison of the same bathroom before and after a deep clean.', service: 'deep-cleaning' },
  { id: 'move-window', group: 'move', image: 'move-window', shape: 'wide', alt: 'A Seri Kemas cleaner wiping the balcony door frame of an empty condo with the KL skyline outside', title: 'Handover day', place: 'Empty condo', detail: 'Sliding door tracks and frames are where landlords look first. They are brushed out, wiped and checked before handover.', service: 'move-in-move-out-cleaning' },
  { id: 'move-cabinet', group: 'move', image: 'move-cabinet', shape: 'tall', alt: 'A Seri Kemas cleaner wiping the inside shelf of an empty kitchen cabinet', title: 'Inside every cabinet', place: 'Vacated apartment', detail: 'Every cabinet, drawer and wardrobe is emptied by you and wiped inside by us, shelf by shelf.', service: 'move-in-move-out-cleaning' },
  { id: 'reno-dust', group: 'reno', image: 'reno-dust', shape: 'wide', alt: 'A Seri Kemas cleaner using an industrial vacuum on a dusty window sill', title: 'Fine dust, first pass', place: 'Renovated terrace house', detail: 'Fine dust is vacuumed with a HEPA vacuum before anything is wiped. Wiping first only turns dust into paste.', service: 'post-renovation-cleaning' },
  { id: 'reno-film', group: 'reno', image: 'reno-film', shape: 'tall', alt: 'Gloved hands peeling blue protective film off a new aluminium window frame', title: 'Protective film off', place: 'New windows', detail: 'Protective film left on new frames is peeled and the adhesive line cleaned off without scratching the finish.', service: 'post-renovation-cleaning' },
  { id: 'office-desks', group: 'work', image: 'office-desks', shape: 'wide', alt: 'A Seri Kemas cleaner wiping cleared office workstations in the evening', title: 'After-hours desks', place: 'Open-plan office', detail: 'Cleared desks wiped after the team has gone home. Desks with papers are left as they are.', service: 'office-cleaning' },
  { id: 'team', group: 'home', image: 'team', shape: 'wide', alt: 'Five Seri Kemas cleaners in teal uniforms standing together in a condo lobby', title: 'The Seri Kemas team', place: 'Condo lobby', detail: 'The same uniform, the same kit and the same checklist on every visit, whichever team you get.', service: 'regular-home-cleaning' },
]

/** Only items whose photos exist (a pair needs both frames). */
export const galleryItems = allItems.filter((g) => hasImage(g.image) && (!g.before || hasImage(g.before)))

/** The homepage feature pair. */
export const featuredPairId = 'kitchen-pair'

export const galleryForService = (slug: string) => galleryItems.filter((g) => g.service === slug)
