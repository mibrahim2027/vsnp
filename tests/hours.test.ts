import { describe, expect, it } from 'vitest'
import { openStatus, parseHours } from '../src/domain/hours'
import cases from '../evals/golden/hours.cases.json'

const D = (s: string) => new Date(s + '+05:00')

describe('parseHours', () => {
  it('parses a weekly day off', () => {
    const fri = parseHours('9am to 6pm Friday Off')!
    expect(fri.map((i) => i.day)).toEqual([0, 1, 2, 3, 4, 6])
    expect(fri[0]).toMatchObject({ open: 540, close: 1080 })
  })
  it('parses 24/7', () => {
    expect(parseHours('24/7')).toHaveLength(7)
  })
  it('returns null when unsure', () => {
    expect(parseHours('call first')).toBeNull()
    expect(parseHours('')).toBeNull()
  })
  for (const c of cases.parse) {
    it(`golden: "${c.raw}"`, () => {
      const got = parseHours(c.raw)
      if ('null' in c) return expect(got).toBeNull()
      expect(got!.map((i) => i.day)).toEqual(c.days)
      for (const i of got!) expect(i).toMatchObject({ open: c.open, close: c.close })
    })
  }
})

describe('openStatus', () => {
  const fri = parseHours('9am to 6pm Friday Off')!
  it('open and closed', () => {
    expect(openStatus(fri, D('2026-12-07T10:00:00'))).toBe('open')
    expect(openStatus(fri, D('2026-12-11T10:00:00'))).toBe('closed')
  })
  it('unknown for null', () => {
    expect(openStatus(null, D('2026-12-07T10:00:00'))).toBe('unknown')
  })
  it('overnight sessions', () => {
    const night = parseHours('6pm to 2am Sunday Off')!
    expect(openStatus(night, D('2026-12-07T01:00:00'))).toBe('closed')
    expect(openStatus(night, D('2026-12-08T01:00:00'))).toBe('open')
  })
  for (const c of cases.status) {
    it(`golden: ${c.raw} @ ${c.at}`, () => {
      expect(openStatus(parseHours(c.raw), new Date(c.at))).toBe(c.expect)
    })
  }
})
