// Human-run CSV -> Supabase importer (task T4d).
// Usage: npx tsx scripts/import-to-supabase.ts <csv-path> [--dry-run | --live]
// Always inserts rows unpublished (published=false, consent=false) and never prints secrets or phone numbers.
import { existsSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { importRows, parseCsv, type ListingRow } from './import-sheet'

export type SupabaseListingInsert = {
  name: string
  kinds: string[]
  city: string
  area: string | null
  address: string | null
  lat: number | null
  lng: number | null
  precision: 'exact' | 'area'
  phones: string[]
  website: string | null
  hours: ListingRow['hours']
  hours_raw: string | null
  species: string[]
  tags: string[]
  public_note: string | null
  verified_at: string | null
  consent: false
  published: false
  private_comment: string | null
}

/** Convert a normalized ListingRow into a Supabase listings insert payload (always unpublished & unconsented). */
export function toSupabaseRow(row: ListingRow): SupabaseListingInsert {
  return {
    name: row.name,
    kinds: [...row.kinds],
    city: row.city,
    area: row.area,
    address: row.address,
    lat: row.coords ? row.coords.lat : null,
    lng: row.coords ? row.coords.lng : null,
    precision: row.precision,
    phones: [...row.phones],
    website: row.website,
    hours: row.hours ? row.hours.map((h) => ({ day: h.day, open: h.open, close: h.close })) : null,
    hours_raw: row.hoursRaw,
    species: [...row.species],
    tags: [...row.tags],
    public_note: row.publicNote,
    verified_at: row.verifiedAt,
    consent: false,
    published: false,
    private_comment: row.privateComment,
  }
}

function loadEnvIfPresent(path = '.env'): void {
  if (!existsSync(path)) return
  const lines = readFileSync(path, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq <= 0) continue
    const key = trimmed.slice(0, eq).trim()
    if (process.env[key]) continue
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    process.env[key] = value
  }
}

async function runCli(): Promise<void> {
  const args = process.argv.slice(2)
  const isLive = args.includes('--live')
  const csvPath = args.find((a) => !a.startsWith('--'))

  if (!csvPath) {
    console.error('usage: import-to-supabase.ts <csv-path> [--dry-run | --live]')
    process.exit(1)
  }

  const { listings, report } = importRows(parseCsv(readFileSync(csvPath, 'utf8')))
  console.log(JSON.stringify({ mode: isLive ? 'live' : 'dry-run', ...report }))

  if (!isLive) {
    return
  }

  loadEnvIfPresent()
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '')
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceKey) {
    console.error('missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment or .env')
    process.exit(1)
  }

  const payload = listings.map(toSupabaseRow)
  const batchSize = 50
  let inserted = 0

  for (let i = 0; i < payload.length; i += batchSize) {
    const batch = payload.slice(i, i + batchSize)
    const headers: Record<string, string> = {
      apikey: serviceKey,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    }
    if (!serviceKey.startsWith('sb_')) {
      headers.Authorization = `Bearer ${serviceKey}`
    }

    const res = await fetch(`${supabaseUrl}/rest/v1/listings`, {
      method: 'POST',
      headers,
      body: JSON.stringify(batch),
    })

    if (!res.ok) {
      console.error(`batch insert failed at offset ${i}: HTTP ${res.status}`)
      process.exit(1)
    }
    inserted += batch.length
  }

  console.log(JSON.stringify({ inserted, published: false, consent: false }))
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  runCli().catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : 'import failed')
    process.exit(1)
  })
}
