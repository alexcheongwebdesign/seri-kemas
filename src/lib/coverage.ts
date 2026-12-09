import { site, type CoverageArea } from '../config/site'

export type CoverageResult =
  | { status: 'empty' }
  | { status: 'covered'; area: CoverageArea; region: string; matchedBy: 'postcode' | 'name' }
  | { status: 'nearby'; area: CoverageArea; matchedBy: 'postcode' | 'name' }
  | { status: 'unknown'; query: string; kind: 'postcode' | 'name' }
  | { status: 'invalid'; query: string }

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

const nameMatch = (area: CoverageArea, q: string) =>
  [area.name, ...(area.aliases ?? [])].map(norm).some((n) => n === q || (q.length >= 4 && n.startsWith(q)))

/**
 * Looks a place up in the coverage list.
 * - covered: a listed postcode or area name.
 * - nearby: just outside the regular map, served on request after a check.
 * - unknown: a valid postcode or a name we don't list.
 * - invalid: digits that are not a postcode.
 * Names match exactly, or when the typed text (4+ letters) starts an area name.
 */
export function checkCoverage(raw: string): CoverageResult {
  const query = raw.trim()
  if (!query) return { status: 'empty' }

  if (/^\d+$/.test(query)) {
    if (!site.postcode.pattern.test(query)) return { status: 'invalid', query }
    for (const g of site.coverage) {
      const area = g.areas.find((a) => a.postcodes.includes(query))
      if (area) return { status: 'covered', area, region: g.region, matchedBy: 'postcode' }
    }
    const near = site.nearby.find((a) => a.postcodes.includes(query))
    if (near) return { status: 'nearby', area: near, matchedBy: 'postcode' }
    return { status: 'unknown', query, kind: 'postcode' }
  }

  const q = norm(query)
  if (q.length < 2) return { status: 'unknown', query, kind: 'name' }
  for (const g of site.coverage) {
    for (const area of g.areas) if (nameMatch(area, q)) return { status: 'covered', area, region: g.region, matchedBy: 'name' }
  }
  const near = site.nearby.find((a) => nameMatch(a, q))
  if (near) return { status: 'nearby', area: near, matchedBy: 'name' }
  return { status: 'unknown', query, kind: 'name' }
}

export const allAreas = () => site.coverage.flatMap((g) => g.areas.map((a) => ({ ...a, region: g.region })))
