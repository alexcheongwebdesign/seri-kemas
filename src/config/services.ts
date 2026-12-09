import type { ImageKey } from './images'
import type { GalleryGroup } from './gallery'
import { minimumHours, money, packageById } from './packages'

export type Audience = 'home' | 'business'

export type Service = {
  slug: string
  name: string
  audience: Audience[]
  summary: string
  /** One-line purpose used in the comparison table. */
  purpose: string
  bestFor: string
  image: ImageKey
  imageAlt: string
  /** Recurring frequency choices; absent means one-off. */
  frequencies?: string[]
  covered: { area: string; tasks: string[] }[]
  standardTasks: string[]
  addOns: string[]
  exclusions: string[]
  chooseWhen: string[]
  preparation: string[]
  metaDescription: string
  /** 'book' uses the standard booking request; 'quote' uses the scoping form. */
  route: 'book' | 'quote'
  priceBasis: string
  /** What changes the estimate, shown on quote services. */
  factors: string[]
  gallery: GalleryGroup
  /** Short customer-facing promise for the page hero. */
  tagline: string
  /** Service colour within the brand: drives icon tiles and accents. */
  tone: 'teal' | 'sun' | 'sky' | 'clay' | 'ink'
  /** Facts used by the interactive comparison. */
  compare: { condition: string; tasks: string; equipment: string; pricing: string; frequency: string; booking: string }
}

export const services: Service[] = [
  {
    slug: 'regular-home-cleaning',
    tagline: "A neat home every week, without giving up your weekend.",
    tone: 'teal',
    compare: {"condition":"Lived-in but looked after: dust, everyday spills, normal bathroom use","tasks":"Dusting, floors, kitchen surfaces, bathrooms, beds and bins","equipment":"Standard kit. Bring your own or add ours for RM 30 a visit","pricing":"Per cleaner-hour, from RM 136 a visit (4 cleaner-hours)","frequency":"One-time, weekly, every two weeks or monthly","booking":"Book online with an instant estimate"},
    name: 'Regular home cleaning',
    audience: ['home'],
    summary: 'One-time or recurring upkeep, priced by the hour with a suggested session for your home.',
    purpose: 'Keeps a home that is already in good shape clean and tidy.',
    bestFor: 'Condos and landed homes in reasonable shape that need routine cleaning',
    image: 'living',
    imageAlt: 'A Seri Kemas cleaner vacuuming the rug in a Petaling Jaya condo living room',
    frequencies: ['One-time', 'Weekly', 'Every two weeks', 'Monthly'],
    covered: [
      { area: 'Living and bedrooms', tasks: ['Dust reachable surfaces, shelves and skirting', 'Vacuum and mop floors', 'Make beds and tidy loose items', 'Empty bins and replace liners'] },
      { area: 'Kitchen', tasks: ['Wipe counters, cabinet fronts and appliance exteriors', 'Clean the sink and tap', 'Wipe the hob surface', 'Mop the floor'] },
      { area: 'Bathrooms', tasks: ['Clean the toilet, basin and shower area', 'Wipe mirrors and fittings', 'Mop the floor'] },
    ],
    standardTasks: ['Dusting and wiping', 'Vacuuming and mopping', 'Kitchen surfaces', 'Bathroom clean'],
    addOns: ['Ironing', 'Inside the fridge', 'Inside the oven', 'Inside emptied kitchen cabinets', 'Inside of windows and grilles'],
    exclusions: ['Degreasing hoods and backsplashes', 'Heavy limescale or mould', 'Windows outside the unit', 'Moving heavy furniture'],
    chooseWhen: [
      'Your home was cleaned thoroughly in the last month or two',
      'You want a one-off tidy-up, or a weekly, fortnightly or monthly routine',
      'Build-up is light: dust, everyday spills, normal bathroom use',
    ],
    preparation: [
      'Clear small items off counters and floors you want cleaned',
      'Tell us which rooms to skip and anything fragile',
      'Let us know about pets and how to access the unit or guardhouse',
    ],
    metaDescription: 'Weekly, fortnightly or monthly home cleaning for condos and landed homes in Kuala Lumpur and the Klang Valley.',
    route: 'book',
    priceBasis: `Per cleaner-hour, from ${money(packageById('weekly')!.rate)} on a weekly plan or ${money(packageById('one-time')!.rate)} for a one-time clean. Minimum ${minimumHours} cleaner-hours.`,
    factors: [],
    gallery: 'home',
  },
  {
    slug: 'deep-cleaning',
    tagline: "For the grease, limescale and dust that a weekly clean never reaches.",
    tone: 'sun',
    compare: {"condition":"Visible build-up: greasy hood, limescale, grimy grout, dusty high ledges","tasks":"Everything in a regular clean plus degreasing, descaling, grout, tracks and high dusting","equipment":"Degreasers, descalers, grout brushes and extension poles, brought by the team","pricing":"Quoted per job by home size and condition","frequency":"Once, or every few months before resuming regular cleaning","booking":"Short quote form, photos help"},
    name: 'Deep cleaning',
    audience: ['home'],
    summary: 'A top-to-bottom clean for homes that need more than upkeep.',
    purpose: 'Resets a home with build-up in kitchens, bathrooms and hard-to-reach places.',
    bestFor: 'Homes not cleaned for a while, before festive visits, or before starting regular cleaning',
    image: 'hood',
    imageAlt: 'A Seri Kemas cleaner degreasing the underside of a cooker hood',
    covered: [
      { area: 'Kitchen', tasks: ['Degrease the hob, hood exterior and backsplash', 'Wipe inside empty cabinets and drawers', 'Clean appliance exteriors and handles', 'Scrub the sink and drain area'] },
      { area: 'Bathrooms', tasks: ['Descale taps, shower screens and tiles', 'Scrub grout lines', 'Clean behind and around the toilet', 'Wipe exhaust fan covers'] },
      { area: 'Whole home', tasks: ['Dust high ledges, fans and light fittings within reach', 'Wipe doors, frames, switches and skirting', 'Clean window tracks and inside glass', 'Vacuum under movable furniture'] },
    ],
    standardTasks: ['Everything in regular cleaning', 'Degreasing and descaling', 'Grout and tracks', 'High and low dusting'],
    addOns: ['Inside the oven', 'Inside the fridge', 'Mattress vacuuming', 'Curtain removal and rehanging'],
    exclusions: ['Mould remediation on walls or ceilings', 'Exterior windows above ground floor', 'Carpet shampooing', 'Pest or biohazard cleaning'],
    chooseWhen: [
      'Grease, limescale or dust has built up',
      'It has been more than two months since a thorough clean',
      'You are starting regular cleaning and want a clean baseline',
    ],
    preparation: [
      'Empty the cabinets and fridge you want cleaned inside',
      'Put away valuables and paperwork',
      'Make sure water and electricity are on',
    ],
    metaDescription: 'Deep cleaning for homes in Kuala Lumpur and the Klang Valley: degreasing, descaling, grout, tracks and high dusting.',
    route: 'quote',
    priceBasis: "Quoted per job after we know the size of the home and how much build-up there is.",
    factors: ["Number of bedrooms and bathrooms","How long since the last thorough clean","Grease, limescale or mould build-up","Inside-cabinet, oven or fridge work"],
    gallery: 'deep',
  },
  {
    slug: 'move-in-move-out-cleaning',
    tagline: "Hand back the keys, or move in, to a unit that is properly clean.",
    tone: 'sky',
    compare: {"condition":"Empty or nearly empty unit between occupants","tasks":"Inside every cabinet and wardrobe, walls and fittings, tracks, every floor","equipment":"Full kit including ladders and track brushes, brought by the team","pricing":"Quoted per job by unit size and condition","frequency":"Once, timed to your handover","booking":"Quote form with handover date"},
    name: 'Move-in and move-out cleaning',
    audience: ['home'],
    summary: 'An empty-unit clean before you hand back keys or move in.',
    purpose: 'Prepares an empty home for handover, inspection or a new tenant.',
    bestFor: 'Tenants, landlords and owners between occupants',
    image: 'move-window',
    imageAlt: 'A Seri Kemas cleaner wiping the balcony door frame of an empty KL condo',
    covered: [
      { area: 'Every room', tasks: ['Wipe walls for marks where safe to do so', 'Clean inside wardrobes and built-ins', 'Wipe doors, handles, switches and sockets', 'Vacuum and mop every floor'] },
      { area: 'Kitchen', tasks: ['Clean inside all cabinets and drawers', 'Degrease the hob and hood exterior', 'Clean the sink, tap and backsplash'] },
      { area: 'Bathrooms and balcony', tasks: ['Descale and scrub all fittings', 'Clean window tracks and inside glass', 'Sweep and wash the balcony floor'] },
    ],
    standardTasks: ['Inside every cabinet', 'Walls and fittings', 'Window tracks', 'Floors throughout'],
    addOns: ['Inside the oven', 'Inside the fridge', 'Air-conditioner filter wash'],
    exclusions: ['Rubbish or furniture removal', 'Paint touch-ups or repairs', 'Exterior windows above ground floor', 'Units without water or power'],
    chooseWhen: [
      'The unit is empty or nearly empty',
      'You need it ready for a landlord check or handover',
      'You are moving into a home someone else lived in',
    ],
    preparation: [
      'Remove all belongings and rubbish first',
      'Arrange access with management and book the service lift if needed',
      'Keep water and electricity connected on the day',
    ],
    metaDescription: 'Move-in and move-out cleaning for empty condos and houses in Kuala Lumpur and the Klang Valley, ready for handover.',
    route: 'quote',
    priceBasis: "Quoted per job based on unit size and condition. The unit must be empty.",
    factors: ["Unit size and number of bathrooms","Whether the unit is fully empty","Condition of the kitchen and bathrooms","Handover deadline"],
    gallery: 'move',
  },
  {
    slug: 'post-renovation-cleaning',
    tagline: "Fine dust gone, film peeled, floors done twice. Ready to move back in.",
    tone: 'clay',
    compare: {"condition":"Contractors finished, fine dust on every surface, paint and adhesive spots","tasks":"HEPA vacuuming, wipe-downs, residue removal, film peeling, two-pass floors","equipment":"HEPA vacuums, scrapers safe for glass and tile, dust masks","pricing":"Quoted per job by floor area and scope, ideally from photos","frequency":"Once, after the final contractor visit","booking":"Quote form, floor area first"},
    name: 'Post-renovation cleaning',
    audience: ['home', 'business'],
    summary: 'Removes fine dust and residue after contractors finish.',
    purpose: 'Clears construction dust, paint spots and adhesive after renovation work.',
    bestFor: 'Homes and offices after renovation, fit-out or major repairs',
    image: 'reno-dust',
    imageAlt: 'A Seri Kemas cleaner vacuuming fine renovation dust from a window sill',
    covered: [
      { area: 'Dust removal', tasks: ['Vacuum fine dust from floors, ledges and tracks', 'Wipe walls, doors, frames and switches', 'Wipe inside cabinets and wardrobes', 'Dust fans, lights and vents within reach'] },
      { area: 'Residue', tasks: ['Remove light paint spots from glass and tiles', 'Remove sticker and tape marks', 'Wipe grout haze from new tiles'] },
      { area: 'Finishing', tasks: ['Two rounds of floor mopping', 'Clean kitchen and bathroom fittings', 'Clean inside glass and window tracks'] },
    ],
    standardTasks: ['Fine dust removal', 'Paint and adhesive spots', 'Inside cabinets', 'Two-pass floors'],
    addOns: ['Air-conditioner filter wash', 'Curtain rehanging', 'Additional visit after final touch-ups'],
    exclusions: ['Hauling construction debris', 'Cement or heavy grout removal', 'Floor polishing or coating', 'Work while contractors are still on site'],
    chooseWhen: [
      'Contractors have finished and removed their debris',
      'There is a fine layer of dust on most surfaces',
      'You want the space ready to furnish or move back into',
    ],
    preparation: [
      'Confirm all contractor work and debris removal is finished',
      'Share photos of the space so we can plan the team size',
      'Make sure water, electricity and lighting are working',
    ],
    metaDescription: 'Post-renovation cleaning in Kuala Lumpur and the Klang Valley: fine dust, paint spots, adhesive and grout haze removed.',
    route: 'quote',
    priceBasis: "Quoted per job after we see the scope of the renovation, ideally from photos.",
    factors: ["Floor area and number of rooms worked on","Amount of fine dust and paint or adhesive residue","Whether debris has been removed","Team size needed to finish in one day"],
    gallery: 'move',
  },
  {
    slug: 'office-cleaning',
    tagline: "Your office ready before the first person walks in.",
    tone: 'ink',
    compare: {"condition":"Working office, clinic or shop in regular use","tasks":"Bins, cleared desks, floors, pantry and washrooms on a fixed schedule","equipment":"Commercial vacuums and colour-coded cloths for washrooms and pantry","pricing":"Monthly quote by floor area, frequency and cleaning window","frequency":"Daily, three times a week or weekly","booking":"Business quote form, floor area first"},
    name: 'Office cleaning',
    audience: ['business'],
    summary: 'Scheduled cleaning for offices, shops and clinics.',
    purpose: 'Keeps a workplace clean on a fixed schedule, before or after working hours.',
    bestFor: 'Offices, showrooms, studios and clinics up to around 10,000 sq ft',
    image: 'office-desks',
    imageAlt: 'A Seri Kemas cleaner wiping cleared workstations in a Petaling Jaya office',
    frequencies: ['Daily (weekdays)', 'Three times a week', 'Weekly'],
    covered: [
      { area: 'Work areas', tasks: ['Empty bins and replace liners', 'Wipe desks that are cleared', 'Vacuum carpets and mop hard floors', 'Wipe door handles and switches'] },
      { area: 'Pantry', tasks: ['Wipe counters, sink and appliance exteriors', 'Wash dishes left in the sink', 'Mop the floor'] },
      { area: 'Washrooms and reception', tasks: ['Clean toilets, basins and mirrors', 'Refill soap and paper supplied by you', 'Wipe the reception counter and glass doors'] },
    ],
    standardTasks: ['Bins and desks', 'Floors', 'Pantry', 'Washrooms'],
    addOns: ['Glass partition cleaning', 'Fridge clear-out', 'Periodic deep clean'],
    exclusions: ['Exterior building windows', 'IT equipment interiors', 'Carpet shampooing', 'Clinical or medical waste'],
    chooseWhen: [
      'You need cleaning on a regular, predictable schedule',
      'Your team needs the space ready at the start of the day',
      'You want the same team each visit, briefed on your layout',
    ],
    preparation: [
      'Tell us your opening hours and preferred cleaning window',
      'Arrange access cards or keys with building management',
      'Let us know about secure rooms we should not enter',
    ],
    metaDescription: 'Office cleaning in Kuala Lumpur and the Klang Valley: daily, thrice-weekly or weekly cleaning for offices, shops and clinics.',
    route: 'quote',
    priceBasis: "Quoted per month based on floor area, visit frequency and cleaning window.",
    factors: ["Floor area","Number of washrooms and pantries","How often and at what time we clean","Carpet versus hard floors"],
    gallery: 'work',
  },
]

export const serviceBySlug = (slug: string | null | undefined) =>
  services.find((s) => s.slug === slug)
