import { describe, expect, it } from 'vitest'
import { parseHours } from '../src/domain/hours'
import { search, type Query } from '../src/domain/search'
import type { Listing } from '../src/domain/types'
import cases from '../evals/golden/search.cases.json'

type Raw = (typeof cases.listings)[number]

const toListing = (r: Raw): Listing => ({
  id: r.id,
  name: r.name,
  kinds: r.kinds as Listing['kinds'],
  city: r.city,
  area: null,
  address: null,
  coords: r.coords,
  precision: 'exact',
  phones: [],
  website: null,
  hours: parseHours(r.hoursRaw),
  hoursRaw: r.hoursRaw,
  species: r.species as Listing['species'],
  tags: [],
  publicNote: null,
  verifiedAt: r.verifiedAt,
})

const all = cases.listings.map(toListing)
const run = (q: object) => search(all, { ...q, at: new Date((q as { at: string }).at) } as Query)
const ids = (hits: { listing: Listing }[]) => hits.map((h) => h.listing.id)

describe('golden search cases', () => {
  for (const c of cases.cases) {
    it(c.name, () => {
      const r = run(c.query)
      expect(ids(r.hits)).toEqual(c.hits)
      expect(ids(r.fallback)).toEqual(c.fallback)
    })
  }
})

describe('search rules', () => {
  const at = '2026-12-07T10:00:00+05:00'

  it('ranks confirmed cat vet above blank-species vet, which stays', () => {
    const r = run({ species: 'cat', kind: 'vet', city: 'Karachi', at })
    expect(ids(r.hits).indexOf('k1')).toBeLessThan(ids(r.hits).indexOf('k2'))
    expect(ids(r.hits)).toContain('k2')
    expect(r.hits.find((h) => h.listing.id === 'k1')?.speciesConfirmed).toBe(true)
    expect(r.hits.find((h) => h.listing.id === 'k2')?.speciesConfirmed).toBe(false)
  })

  it('hides a dog-only vet for cat', () => {
    expect(ids(run({ species: 'cat', kind: 'vet', city: 'Karachi', at }).hits)).not.toContain('k4')
  })

  it('orders open, unknown, closed and openOnly keeps unknown', () => {
    const r = run({ species: 'cat', kind: 'vet', city: 'Karachi', at })
    expect(r.hits.map((h) => h.status).slice(0, 3)).toEqual(['open', 'unknown', 'closed'])
    const o = run({ species: 'cat', kind: 'vet', city: 'Karachi', openOnly: true, at })
    expect(o.hits.some((h) => h.status === 'closed')).toBe(false)
    expect(o.hits.some((h) => h.status === 'unknown')).toBe(true)
  })

  it('town with no listings gives empty hits and a fallback', () => {
    const r = run({ kind: 'vet', city: 'Nowhere', at })
    expect(r.hits).toEqual([])
    expect(r.fallback.length).toBeGreaterThan(0)
  })
})