// Sheet rows -> unpublished listing rows. Usage: tsx scripts/import-sheet.ts <export.csv> <out.json>
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { parseCoords } from '../src/domain/geo'
import { parseHours } from '../src/domain/hours'
import type { Kind, Listing, Species } from '../src/domain/types'

export type Row = Record<string, string>
export type ListingRow = Omit<Listing, 'id'> & { consent: boolean; published: boolean; privateComment: string | null }

const KINDS: [RegExp, Kind][] = [
  [/animal clinic/, 'vet'],
  [/shelter/, 'shelter'],
  [/boarding|pet sitting/, 'boarding'],
  [/pet supplies/, 'supplies'],
]
const HOME_KINDS: Kind[] = ['boarding', 'foster', 'rescuer']
const SPECIES: [RegExp, Species][] = [
  [/\bdogs?\b|\bpupp(?:y|ies)\b/, 'dog'],
  [/\bcats?\b|\bkittens?\b/, 'cat'],
  [/\bbirds?\b|\bparrots?\b/, 'bird'],
  [/\brabbits?\b/, 'rabbit'],
  [/\bdonkeys?\b/, 'donkey'],
  [/\bturtles?\b|\btortoises?\b|\breptiles?\b/, 'reptile'],
  [/\bhorses?\b|\bcows?\b|\bgoats?\b|\blivestock\b/, 'livestock'],
  [/\bwildlife\b/, 'wildlife'],
  [/\bhamsters?\b|\bguinea pigs?\b/, 'other'],
]
const ZERO_PREFIX = /^0/

function cell(r: Row, prefix: string): string {
  const key = Object.keys(r).find((k) => k.trim().startsWith(prefix))
  return key ? (r[key] ?? '').trim() : ''
}

export function normalizePhones(raw: string): string[] {
  return raw
    .split(/[/;,]/)
    .map((part) => part.replace(/[\s()-]/g, ''))
    .filter((p) => /^(?:\+92|0)\d{9,10}$/.test(p))
    .map((p) => (p.startsWith('+92') ? p : p.replace(ZERO_PREFIX, '+92')))
}

export function parseSpecies(raw: string): Species[] {
  const text = raw.toLowerCase()
  return SPECIES.map(([re, s]) => [text.search(re), s] as const)
    .filter(([at]) => at >= 0)
    .sort((a, b) => a[0] - b[0])
    .map(([, s]) => s)
}

const round2 = (n: number) => Math.round(n * 100) / 100

export function mapRow(r: Row): ListingRow | null {
  const types = cell(r, 'Resource type').toLowerCase()
  if (types.includes('pet breeder')) return null
  const kinds = KINDS.filter(([re]) => re.test(types)).map(([, k]) => k)
  const home = kinds.some((k) => HOME_KINDS.includes(k))
  const parsed = parseCoords(cell(r, 'Coordinates'))
  const hoursRaw = cell(r, 'Timings')
  return {
    name: cell(r, 'Name of place'),
    kinds,
    city: cell(r, 'City'),
    area: null,
    address: home ? null : cell(r, 'Address') || null,
    coords: parsed && home ? { lat: round2(parsed.lat), lng: round2(parsed.lng) } : parsed,
    precision: home ? 'area' : 'exact',
    phones: normalizePhones(cell(r, 'Phone')),
    website: cell(r, 'Website') || null,
    hours: hoursRaw ? parseHours(hoursRaw) : null,
    hoursRaw: hoursRaw || null,
    species: parseSpecies(cell(r, 'Services/Species')),
    tags: [],
    publicNote: null,
    verifiedAt: null,
    consent: false,
    published: false,
    privateComment: cell(r, 'Comments') || null,
  }
}

export function importRows(rows: Row[]) {
  const report = { imported: 0, dropped: 0, unrecognised: 0, noCoords: 0, noHours: 0, droppedRows: [] as number[], unrecognisedRows: [] as number[] }
  const listings: ListingRow[] = []
  rows.forEach((row, i) => {
    const n = i + 2 // spreadsheet row number: header is row 1
    const mapped = mapRow(row)
    if (!mapped) {
      report.dropped++
      report.droppedRows.push(n)
      return
    }
    listings.push(mapped)
    report.imported++
    if (!mapped.kinds.length) {
      report.unrecognised++
      report.unrecognisedRows.push(n)
    }
    if (!mapped.coords) report.noCoords++
    if (!mapped.hours) report.noHours++
  })
  return { listings, report }
}

export function parseCsv(text: string): Row[] {
  const table: string[][] = [[]]
  let cur = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') cur += text[i++]
      else if (c === '"') quoted = false
      else cur += c
    } else if (c === '"') quoted = true
    else if (c === ',') (table.at(-1)!.push(cur), (cur = ''))
    else if (c === '\n') (table.at(-1)!.push(cur.replace(/\r$/, '')), (cur = ''), table.push([]))
    else cur += c
  }
  if (cur || table.at(-1)!.length) table.at(-1)!.push(cur)
  const [head, ...body] = table.filter((l) => l.length > 1 || l[0])
  return body.map((l) => Object.fromEntries(head.map((h, i) => [h, l[i] ?? ''])))
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [input, output] = process.argv.slice(2)
  const { listings, report } = importRows(parseCsv(readFileSync(input, 'utf8')))
  writeFileSync(output, JSON.stringify(listings))
  console.log(JSON.stringify(report))
}
