// E2: every public listing file obeys the public schema and the publishing rules in docs/prd.md section 6.
import { exists, read } from '../../scripts/lib/common.mjs'

export const PUBLIC_KEYS = ['id', 'name', 'kinds', 'city', 'area', 'address', 'coords', 'precision', 'phones', 'website', 'hours', 'hoursRaw', 'species', 'tags', 'publicNote', 'verifiedAt']
export const KINDS = ['vet', 'shelter', 'rescuer', 'foster', 'transporter', 'wildlife', 'boarding', 'advocacy', 'supplies']
export const SPECIES = ['dog', 'cat', 'bird', 'rabbit', 'donkey', 'reptile', 'livestock', 'wildlife', 'other']
const HOME_BASED = ['boarding', 'foster', 'rescuer']
const decimals = (n) => (String(n).split('.')[1] ?? '').length

export function checkListings(list, label) {
  const out = []
  const bad = (i, m) => out.push(`${label}[${i}] ${list[i]?.id ?? '?'}: ${m}`)
  if (!Array.isArray(list)) return [`${label}: top level must be an array`]
  const ids = new Set()
  list.forEach((l, i) => {
    for (const k of Object.keys(l)) if (!PUBLIC_KEYS.includes(k)) bad(i, `field "${k}" is not public`)
    for (const k of PUBLIC_KEYS) if (!(k in l)) bad(i, `missing field "${k}"`)
    if (ids.has(l.id)) bad(i, 'duplicate id')
    ids.add(l.id)
    if (!l.name || typeof l.name !== 'string') bad(i, 'name required')
    if (!Array.isArray(l.kinds)) bad(i, 'kinds must be an array')
    else for (const k of l.kinds) if (!KINDS.includes(k)) bad(i, `kind "${k}" not allowed`)
    if (!Array.isArray(l.species)) bad(i, 'species must be an array')
    else for (const s of l.species) if (!SPECIES.includes(s)) bad(i, `species "${s}" not allowed`)
    if (!Array.isArray(l.phones)) bad(i, 'phones must be an array')
    else for (const p of l.phones) if (!/^\+92\d{9,10}$/.test(p)) bad(i, `phone "${p}" not normalised (+92...)`)
    if (!['exact', 'area'].includes(l.precision)) bad(i, 'precision must be exact or area')
    if (l.coords !== null) {
      const { lat, lng } = l.coords ?? {}
      if (typeof lat !== 'number' || typeof lng !== 'number') bad(i, 'coords must be {lat,lng} numbers or null')
      else {
        if (lat < 23.5 || lat > 37.5 || lng < 60.5 || lng > 78) bad(i, 'coords outside Pakistan')
        if (l.precision === 'area' && (decimals(lat) > 2 || decimals(lng) > 2)) bad(i, 'area precision must round coords to 2 decimals')
      }
    }
    if (l.precision === 'area' && l.address !== null) bad(i, 'area precision must not publish a street address')
    if ((l.kinds ?? []).some((k) => HOME_BASED.includes(k)) && (l.precision !== 'area' || l.address !== null)) bad(i, 'home-based kinds must be area precision with no address')
    if (l.hours !== null) {
      if (!Array.isArray(l.hours)) bad(i, 'hours must be an array or null')
      else for (const h of l.hours) {
        if (!Number.isInteger(h.day) || h.day < 0 || h.day > 6) bad(i, `hours day ${h.day} invalid`)
        if (!Number.isInteger(h.open) || h.open < 0 || h.open > 1440 || !Number.isInteger(h.close) || h.close < 0 || h.close > 1440) bad(i, 'hours minutes out of range')
      }
    }
    if (l.verifiedAt !== null && Number.isNaN(Date.parse(l.verifiedAt))) bad(i, 'verifiedAt must be ISO date or null')
    if (l.publicNote && l.publicNote.length > 280) bad(i, 'publicNote longer than 280 chars')
  })
  return out
}

export default {
  id: 'schema',
  layer: 'E2 data',
  run(root) {
    const targets = ['fixtures/listings.fake.json', 'public/listings.json'].filter((f) => exists(root, f))
    if (!targets.length) return { status: 'skip', details: ['no listings files yet'] }
    const details = []
    for (const f of targets) {
      try { details.push(...checkListings(JSON.parse(read(root, f)), f)) } catch (e) { details.push(`${f}: invalid JSON (${e.message})`) }
    }
    return { status: details.length ? 'fail' : 'pass', details: details.length ? details : [`checked ${targets.join(', ')}`] }
  },
}
