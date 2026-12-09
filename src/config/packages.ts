// Standard home cleaning packages: rates, session sizes and extras.
// All figures are working rates for the Klang Valley market and must be
// confirmed by the business before launch (see HANDOFF.md).

export type Frequency = 'one-time' | 'weekly' | 'fortnightly' | 'monthly'

export const currency = 'RM'

export const homePackages: {
  id: Frequency
  label: string
  short: string
  /** Rate per cleaner per hour. */
  rate: number
  note: string
}[] = [
  { id: 'one-time', label: 'One-time clean', short: 'One-time', rate: 40, note: 'A single visit, any time you need it.' },
  { id: 'weekly', label: 'Weekly', short: 'Weekly', rate: 34, note: 'Same day each week, same cleaner where possible.' },
  { id: 'fortnightly', label: 'Every two weeks', short: 'Fortnightly', rate: 36, note: 'A steady routine at a lower visit rate.' },
  { id: 'monthly', label: 'Monthly', short: 'Monthly', rate: 38, note: 'A monthly reset between your own upkeep.' },
]

export const recurringIds: Frequency[] = ['weekly', 'fortnightly', 'monthly']

/** Smallest booking, in cleaner-hours. */
export const minimumHours = 4

/** Flat charge per visit when the team brings products and equipment. */
export const suppliesFee = 30

export const equipmentList = ['Cleaning products', 'Vacuum cleaner', 'Mop and bucket', 'Microfibre cloths and sponges', 'Toilet and tile brushes']

export type HomeSize = { id: string; label: string; cleaners: number; hours: number }

/** Suggested session by home size, for an ordinary upkeep clean. */
export const homeSizes: HomeSize[] = [
  { id: 'studio-1', label: 'Studio or 1 bedroom', cleaners: 1, hours: 4 },
  { id: '2-bed', label: '2 bedrooms', cleaners: 1, hours: 4 },
  { id: '3-bed', label: '3 bedrooms', cleaners: 2, hours: 3 },
  { id: '4-bed', label: '4 bedrooms', cleaners: 2, hours: 4 },
  { id: '5-bed', label: '5 or more bedrooms', cleaners: 2, hours: 5 },
]

/** Landed homes have stairs and more floor area: add this many hours per cleaner. */
export const landedExtraHours = 1

export const extras: { id: string; label: string; addHours: number }[] = [
  { id: 'ironing', label: 'Ironing (up to 15 pieces)', addHours: 1 },
  { id: 'fridge', label: 'Inside the fridge', addHours: 0.5 },
  { id: 'oven', label: 'Inside the oven', addHours: 1 },
  { id: 'windows', label: 'Inside of windows and grilles', addHours: 1 },
  { id: 'cabinets', label: 'Inside kitchen cabinets (emptied)', addHours: 1 },
]

export const roomChecklist: { room: string; tasks: string[] }[] = [
  { room: 'Living and dining', tasks: ['Dust surfaces, shelves, skirting and switches', 'Wipe tables and chairs', 'Vacuum and mop floors', 'Empty bins'] },
  { room: 'Bedrooms', tasks: ['Dust reachable surfaces', 'Make beds (change linen if left out)', 'Vacuum and mop floors'] },
  { room: 'Kitchen', tasks: ['Wipe counters, backsplash and cabinet fronts', 'Wipe hob surface and appliance exteriors', 'Clean sink and tap', 'Mop floor'] },
  { room: 'Bathrooms', tasks: ['Clean toilet, basin and shower area', 'Wipe mirrors and fittings', 'Mop floor'] },
]

export const packageById = (id: string | null | undefined) => homePackages.find((p) => p.id === id)
export const sizeById = (id: string | null | undefined) => homeSizes.find((s) => s.id === id)

export function suggestSession(sizeId: string, landed: boolean) {
  const s = sizeById(sizeId)
  if (!s) return null
  const hours = s.hours + (landed ? landedExtraHours : 0)
  return { cleaners: s.cleaners, hours }
}

/** Total cleaner-hours, never below the minimum. */
export const cleanerHours = (cleaners: number, hours: number, extraHours: number) =>
  Math.max(minimumHours, cleaners * hours + extraHours)

export function estimate(freq: Frequency, cleaners: number, hours: number, extraIds: string[], supplies: boolean) {
  const pkg = packageById(freq)!
  const extraHours = extras.filter((e) => extraIds.includes(e.id)).reduce((n, e) => n + e.addHours, 0)
  const ch = cleanerHours(cleaners, hours, extraHours)
  const labour = ch * pkg.rate
  const total = labour + (supplies ? suppliesFee : 0)
  // Time on site: extra hours are shared by the crew.
  const onSite = Math.max(hours + extraHours / cleaners, minimumHours / cleaners)
  return { cleanerHours: ch, labour, total, rate: pkg.rate, onSite }
}

export const money = (n: number) => `${currency} ${n.toLocaleString('en-MY', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
export const hoursText = (h: number) => {
  const whole = Math.floor(h)
  const mins = Math.round((h - whole) * 60)
  if (!mins) return `${whole} ${whole === 1 ? 'hour' : 'hours'}`
  return whole ? `${whole} h ${mins} min` : `${mins} min`
}

export const startingRate = Math.min(...homePackages.map((p) => p.rate))

/** Smallest visit price for a plan: the rate times the minimum cleaner-hours. */
export const minVisit = (freq: Frequency) => packageById(freq)!.rate * minimumHours

/** How much a plan saves per cleaner-hour against a one-time clean. */
export const savingPerHour = (freq: Frequency) => packageById('one-time')!.rate - packageById(freq)!.rate

/** Visits a plan makes in four weeks, for monthly comparisons. */
export const visitsPerMonth: Record<Frequency, number> = { 'one-time': 1, weekly: 4, fortnightly: 2, monthly: 1 }
