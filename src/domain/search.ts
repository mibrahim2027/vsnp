import { distanceKm } from './geo'
import { openStatus } from './hours'
import type { Coords, Kind, Listing, Species } from './types'

export type Query = {
  species?: Species
  kind?: Kind
  city?: string
  near?: Coords
  openOnly?: boolean
  at: Date
}

export type Status = 'open' | 'closed' | 'unknown'

export type Hit = {
  listing: Listing
  status: Status
  distanceKm: number | null
  speciesConfirmed: boolean
}

const RADIUS_KM = 25
const FALLBACK_MATCHES = 5
const FALLBACK_TRANSPORTERS = 3
const VERIFIED_DAYS = 180
const DAY_MS = 86_400_000
const STATUS_RANK: Record<Status, number> = { open: 0, unknown: 1, closed: 2 }

function toHit(l: Listing, q: Query): Hit | null {
  let speciesConfirmed = false
  if (q.species && l.species.length > 0) {
    if (!l.species.includes(q.species)) return null
    speciesConfirmed = true
  }
  return {
    listing: l,
    status: openStatus(l.hours, q.at),
    distanceKm: q.near && l.coords ? distanceKm(q.near, l.coords) : null,
    speciesConfirmed,
  }
}

function isVerified(l: Listing, at: Date): boolean {
  if (!l.verifiedAt) return false
  const age = (at.getTime() - new Date(l.verifiedAt).getTime()) / DAY_MS
  return age <= VERIFIED_DAYS
}

function compare(q: Query, byDistanceOnly: boolean) {
  return (a: Hit, b: Hit): number => {
    const ad = a.distanceKm ?? Infinity
    const bd = b.distanceKm ?? Infinity
    if (byDistanceOnly) return ad - bd || a.listing.name.localeCompare(b.listing.name)
    return (
      Number(b.speciesConfirmed) - Number(a.speciesConfirmed) ||
      STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
      Number(isVerified(b.listing, q.at)) - Number(isVerified(a.listing, q.at)) ||
      (q.near ? ad - bd : 0) ||
      a.listing.name.localeCompare(b.listing.name)
    )
  }
}

function matches(all: Listing[], q: Query, inPlace: boolean): Hit[] {
  const city = q.city?.trim().toLowerCase()
  const out: Hit[] = []
  for (const l of all) {
    if (q.kind && !l.kinds.includes(q.kind)) continue
    if (inPlace && city && l.city.toLowerCase() !== city) continue
    const hit = toHit(l, q)
    if (!hit) continue
    if (q.near && (!l.coords || (inPlace && hit.distanceKm! > RADIUS_KM))) continue
    if (q.openOnly && hit.status === 'closed') continue
    out.push(hit)
  }
  return out
}

export function search(all: Listing[], q: Query): { hits: Hit[]; fallback: Hit[] } {
  const hits = matches(all, q, true).sort(compare(q, false))
  if (hits.length > 0) return { hits, fallback: [] }

  const anywhere = matches(all, q, false).sort(compare(q, Boolean(q.near)))
  const nearest = anywhere.slice(0, FALLBACK_MATCHES)
  const listed = new Set(nearest.map((h) => h.listing.id))
  const transporters = matches(all, { ...q, kind: 'transporter' }, false)
    .filter((h) => !listed.has(h.listing.id))
    .sort(compare(q, Boolean(q.near)))
    .slice(0, FALLBACK_TRANSPORTERS)
  return { hits, fallback: [...nearest, ...transporters] }
}