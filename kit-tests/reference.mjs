// Independent reference implementation, used ONLY to prove the golden cases are self-consistent.
// It is not the product code: the app gets its own TypeScript implementation (tasks T2, T5) built test-first.
const R = 6371
const rad = (d) => (d * Math.PI) / 180

export function parseCoords(raw) {
  const parts = String(raw ?? '').trim().split(/[\s,]+/).filter(Boolean)
  if (parts.length !== 2) return null
  const [lat, lng] = parts.map(Number)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (lat < 23.5 || lat > 37.5 || lng < 60.5 || lng > 78) return null
  return { lat, lng }
}

export function distanceKm(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

const DAYS = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 }
function clock(s) {
  const m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i.exec(s.trim())
  if (!m) return null
  let h = Number(m[1]) % 12
  if (m[3].toLowerCase() === 'pm') h += 12
  return h * 60 + Number(m[2] ?? 0)
}
export function parseHours(raw) {
  const s = String(raw ?? '').trim()
  if (!s) return null
  if (/^(24\/7|open 24 hours)$/i.test(s)) return [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, open: 0, close: 1440 }))
  const m = /^(.+?)\s+to\s+(.+?)(?:\s+(\w+)\s+off)?$/i.exec(s)
  if (!m) return null
  const open = clock(m[1])
  const close = clock(m[2])
  if (open === null || close === null) return null
  const off = m[3] ? DAYS[m[3].toLowerCase()] : undefined
  if (m[3] && off === undefined) return null
  return [0, 1, 2, 3, 4, 5, 6].filter((d) => d !== off).map((day) => ({ day, open, close }))
}

export function openStatus(hours, at) {
  if (!hours) return 'unknown'
  const t = new Date(at.getTime() + 5 * 3600e3)
  const d = t.getUTCDay()
  const m = t.getUTCHours() * 60 + t.getUTCMinutes()
  const open = hours.some((i) => (i.close > i.open
    ? i.day === d && m >= i.open && m < i.close
    : (i.day === d && m >= i.open) || (i.day === (d + 6) % 7 && m < i.close)))
  return open ? 'open' : 'closed'
}

const RANK = { open: 0, unknown: 1, closed: 2 }
const verified = (l, at) => l.verifiedAt !== null && at - Date.parse(l.verifiedAt) <= 180 * 864e5

export function search(all, q) {
  const at = new Date(q.at)
  const speciesOk = (l) => !q.species || l.species.length === 0 || l.species.includes(q.species)
  const kindOk = (l) => !q.kind || l.kinds.includes(q.kind)
  const hit = (l) => {
    const status = openStatus(parseHours(l.hoursRaw), at)
    const d = q.near && l.coords ? distanceKm(q.near, l.coords) : null
    return { l, status, d, confirmed: !!q.species && l.species.includes(q.species), ver: verified(l, at) }
  }
  const order = (a, b) => (Number(b.confirmed) - Number(a.confirmed)) || (RANK[a.status] - RANK[b.status]) || (Number(b.ver) - Number(a.ver))
    || (q.near ? a.d - b.d : a.l.name.localeCompare(b.l.name))
  const placeOk = (h) => (q.near ? h.d !== null && h.d <= 25 : !q.city || h.l.city.toLowerCase() === q.city.toLowerCase())
  let hits = all.filter((l) => kindOk(l) && speciesOk(l)).map(hit).filter(placeOk)
  if (q.openOnly) hits = hits.filter((h) => h.status !== 'closed')
  hits.sort(order)
  let fallback = []
  if (!hits.length) {
    let any = all.filter((l) => kindOk(l) && speciesOk(l)).map(hit)
    if (q.near) any = any.filter((h) => h.d !== null).sort((a, b) => a.d - b.d)
    else any.sort(order)
    const main = any.slice(0, 5)
    const seen = new Set(main.map((h) => h.l.id))
    const trans = all.filter((l) => l.kinds.includes('transporter') && speciesOk(l) && !seen.has(l.id)).map(hit)
    if (q.near) trans.sort((a, b) => (a.d ?? Infinity) - (b.d ?? Infinity))
    fallback = [...main, ...trans.slice(0, 3)]
  }
  return { hits: hits.map((h) => h.l.id), fallback: fallback.map((h) => h.l.id) }
}
