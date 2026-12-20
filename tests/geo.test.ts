import { describe, expect, it } from 'vitest'
import { distanceKm, parseCoords } from '../src/domain/geo'
import cases from '../evals/golden/coords.cases.json'

describe('parseCoords', () => {
  it('parses lat, lng', () => {
    expect(parseCoords('24.908600, 67.120736')).toEqual({ lat: 24.9086, lng: 67.120736 })
  })
  it('rejects swapped and non-numeric input', () => {
    expect(parseCoords('67.12, 24.90')).toBeNull()
    expect(parseCoords('Gulshan')).toBeNull()
  })
  for (const c of cases.parse) {
    it(`golden: "${c.raw}"`, () => expect(parseCoords(c.raw)).toEqual(c.expect))
  }
})

describe('distanceKm', () => {
  it('Karachi to Lahore', () => {
    expect(distanceKm({ lat: 24.8607, lng: 67.0011 }, { lat: 31.5204, lng: 74.3587 })).toBeCloseTo(1033, 0)
  })
  for (const c of cases.distance) {
    const digits = 'digits' in c ? (c.digits as number) : 1
    it(`golden: ${c.why ?? `${c.km} km`}`, () => expect(distanceKm(c.a, c.b)).toBeCloseTo(c.km, digits))
  }
})
