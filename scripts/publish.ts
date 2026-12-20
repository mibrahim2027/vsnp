// Public export. Usage: tsx scripts/publish.ts <listings.json>  ->  public/listings.json
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import type { Coords, Kind, Listing } from '../src/domain/types'
import type { ListingRow } from './import-sheet'

const HOME_KINDS: Kind[] = ['boarding', 'foster', 'rescuer']
const NEEDS_CONSENT: Kind[] = ['rescuer', 'foster', 'transporter', 'wildlife']
const round2 = (n: number) => Math.round(n * 100) / 100

const hasKind = (kinds: Kind[], set: Kind[]) => kinds.some((k) => set.includes(k))

export function toPublic(rows: (ListingRow & { id: string })[]): Listing[] {
  return rows
    .filter((r) => r.published === true && (!hasKind(r.kinds, NEEDS_CONSENT) || r.consent === true))
    .map((r) => {
      const home = hasKind(r.kinds, HOME_KINDS)
      const coords: Coords | null = r.coords && home ? { lat: round2(r.coords.lat), lng: round2(r.coords.lng) } : r.coords ? { lat: r.coords.lat, lng: r.coords.lng } : null
      return {
        id: r.id,
        name: r.name,
        kinds: [...r.kinds],
        city: r.city,
        area: r.area,
        address: home ? null : r.address,
        coords,
        precision: home ? 'area' : r.precision,
        phones: [...r.phones],
        website: r.website,
        hours: r.hours ? r.hours.map((h) => ({ day: h.day, open: h.open, close: h.close })) : null,
        hoursRaw: r.hoursRaw,
        species: [...r.species],
        tags: [...r.tags],
        publicNote: r.publicNote,
        verifiedAt: r.verifiedAt,
      }
    })
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const input = process.argv[2]
  if (!input) {
    console.error('usage: publish.ts <listings.json>')
    process.exit(1)
  }
  const rows = JSON.parse(readFileSync(input, 'utf8')) as (ListingRow & { id: string })[]
  const out = toPublic(rows)
  if (!out.length) {
    console.error('no listings exported')
    process.exit(1)
  }
  mkdirSync('public', { recursive: true })
  writeFileSync('public/listings.json', JSON.stringify(out))
  console.log(`exported ${out.length} of ${rows.length}`)
}
