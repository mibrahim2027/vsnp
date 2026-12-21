// Public export. Usage: tsx scripts/publish.ts <listings.json>  ->  public/listings.json
// Supports both camelCase (ListingRow) and Supabase PostgREST snake_case rows.
// Keeps local imports type-only and erasable syntax so Node 22 can also run this file directly.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import type { Coords, Kind, Listing } from '../src/domain/types'
import type { ListingRow } from './import-sheet'

type RawSupabaseRow = {
  id: string
  name: string
  kinds?: Kind[] | null
  city: string
  area?: string | null
  address?: string | null
  coords?: Coords | null
  lat?: number | null
  lng?: number | null
  precision?: 'exact' | 'area' | null
  phones?: string[] | null
  website?: string | null
  hours?: Listing['hours']
  hoursRaw?: string | null
  hours_raw?: string | null
  species?: Listing['species'] | null
  tags?: string[] | null
  publicNote?: string | null
  public_note?: string | null
  verifiedAt?: string | null
  verified_at?: string | null
  consent?: boolean | null
  published?: boolean | null
  privateComment?: string | null
  private_comment?: string | null
}

type InputRow = (ListingRow & { id: string }) | RawSupabaseRow

const HOME_KINDS: Kind[] = ['boarding', 'foster', 'rescuer']
const NEEDS_CONSENT: Kind[] = ['rescuer', 'foster', 'transporter', 'wildlife']
const round2 = (n: number) => Math.round(n * 100) / 100

const hasKind = (kinds: Kind[], set: Kind[]) => kinds.some((k) => set.includes(k))

function normalizeDate(raw: string | null | undefined): string | null {
  if (!raw) return null
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(raw)
  return match ? match[1] : raw
}

function normalizeRow(raw: InputRow): ListingRow & { id: string } {
  const row = raw as RawSupabaseRow
  const coords: Coords | null = row.coords
    ? { lat: row.coords.lat, lng: row.coords.lng }
    : typeof row.lat === 'number' &&
        typeof row.lng === 'number' &&
        Number.isFinite(row.lat) &&
        Number.isFinite(row.lng)
      ? { lat: row.lat, lng: row.lng }
      : null

  return {
    id: row.id,
    name: row.name,
    kinds: Array.isArray(row.kinds) ? [...row.kinds] : [],
    city: row.city,
    area: row.area ?? null,
    address: row.address ?? null,
    coords,
    precision: row.precision === 'exact' ? 'exact' : 'area',
    phones: Array.isArray(row.phones) ? [...row.phones] : [],
    website: row.website ?? null,
    hours: row.hours ? row.hours.map((h) => ({ day: h.day, open: h.open, close: h.close })) : null,
    hoursRaw: row.hoursRaw ?? row.hours_raw ?? null,
    species: Array.isArray(row.species) ? [...row.species] : [],
    tags: Array.isArray(row.tags) ? [...row.tags] : [],
    publicNote: row.publicNote ?? row.public_note ?? null,
    verifiedAt: normalizeDate(row.verifiedAt ?? row.verified_at),
    consent: row.consent === true,
    published: row.published === true,
    privateComment: row.privateComment ?? row.private_comment ?? null,
  }
}

export function toPublic(rows: InputRow[]): Listing[] {
  return rows
    .map(normalizeRow)
    .filter((r) => r.published === true && (!hasKind(r.kinds, NEEDS_CONSENT) || r.consent === true))
    .map((r) => {
      const home = hasKind(r.kinds, HOME_KINDS)
      const coords: Coords | null =
        r.coords && home
          ? { lat: round2(r.coords.lat), lng: round2(r.coords.lng) }
          : r.coords
            ? { lat: r.coords.lat, lng: r.coords.lng }
            : null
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
  const rows = JSON.parse(readFileSync(input, 'utf8')) as InputRow[]
  const out = toPublic(rows)
  if (!out.length) {
    console.error('no listings exported')
    process.exit(1)
  }
  mkdirSync('public', { recursive: true })
  writeFileSync('public/listings.json', JSON.stringify(out))
  console.log(`exported ${out.length} of ${rows.length}`)
}
