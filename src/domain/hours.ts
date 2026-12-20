import type { Interval } from './types'

type Day = Interval['day']

const ALL_DAYS: Day[] = [0, 1, 2, 3, 4, 5, 6]
const DAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const TIME = '(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)'
const RANGE = new RegExp(`^${TIME}\\s*(?:to|-|–)\\s*${TIME}(?:\\s+(\\w+day)\\s+off)?$`)
const ALWAYS = /^(?:24\s*\/\s*7|(?:open\s+)?24\s*hours?)$/
const KARACHI_OFFSET_MS = 5 * 60 * 60 * 1000

function toMinutes(hour: string, minute: string | undefined, meridiem: string): number | null {
  const h = Number(hour)
  const m = Number(minute ?? 0)
  if (h < 1 || h > 12 || m > 59) return null
  return ((h % 12) + (meridiem === 'pm' ? 12 : 0)) * 60 + m
}

export function parseHours(raw: string): Interval[] | null {
  const text = raw.trim().toLowerCase()
  if (ALWAYS.test(text)) return ALL_DAYS.map((day) => ({ day, open: 0, close: 1440 }))
  const match = RANGE.exec(text)
  if (!match) return null
  const open = toMinutes(match[1], match[2], match[3])
  const close = toMinutes(match[4], match[5], match[6])
  if (open === null || close === null) return null
  const off = match[7] === undefined ? -1 : DAY_NAMES.indexOf(match[7])
  if (match[7] !== undefined && off === -1) return null
  return ALL_DAYS.filter((day) => day !== off).map((day) => ({ day, open, close }))
}

export function openStatus(h: Interval[] | null, at: Date): 'open' | 'closed' | 'unknown' {
  if (h === null) return 'unknown'
  const local = new Date(at.getTime() + KARACHI_OFFSET_MS)
  const day = local.getUTCDay()
  const minute = local.getUTCHours() * 60 + local.getUTCMinutes()
  const isOpen = h.some((i) => {
    if (i.close > i.open) return i.day === day && minute >= i.open && minute < i.close
    return (i.day === day && minute >= i.open) || ((i.day + 1) % 7 === day && minute < i.close)
  })
  return isOpen ? 'open' : 'closed'
}
