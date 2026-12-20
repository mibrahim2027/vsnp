import { describe, expect, it } from 'vitest'
import { importRows, mapRow, normalizePhones, parseSpecies, type Row } from '../scripts/import-sheet'
import cases from '../evals/golden/import.cases.json'

const H: Record<string, string> = cases.headers
const toRow = (short: Record<string, string>): Row =>
  Object.fromEntries(Object.entries(short).map(([k, v]) => [H[k], v]))

describe('normalizePhones', () => {
  for (const c of cases.phones) {
    it(`golden: "${c.raw}"`, () => expect(normalizePhones(c.raw)).toEqual(c.expect))
  }
})

describe('parseSpecies', () => {
  for (const c of cases.species) {
    it(`golden: "${c.raw}"`, () => expect(parseSpecies(c.raw)).toEqual(c.expect))
  }
})

describe('mapRow', () => {
  for (const c of cases.rows) {
    it(`golden: ${c.name}`, () => {
      const out = mapRow(toRow(c.row))
      if (c.expect === null) return expect(out).toBeNull()
      expect(out).toMatchObject(c.expect)
      for (const k of (c as { mustNotHaveKeys?: string[] }).mustNotHaveKeys ?? []) {
        expect(out).not.toHaveProperty(k)
      }
    })
  }

  it('matches headers by trimmed prefix and never reads the rating column', () => {
    const out = mapRow({ 'Resource type': 'Shelter', 'Rating (X/5) and no of reviews': '5 (1)', 'Services/Species they take in ': 'dogs' })!
    expect(out.species).toEqual(['dog'])
    expect(JSON.stringify(out)).not.toContain('5 (1)')
  })
})

describe('importRows', () => {
  it('reports counts and row numbers only, never cell values', () => {
    const rows = [
      toRow({ name: 'SECRET_NAME_A', type: 'Animal clinic', phone: '0300 0000001', coords: '24.9, 67.1', timings: '9am to 6pm' }),
      toRow({ name: 'SECRET_NAME_B', type: 'Pet Breeder' }),
      toRow({ name: 'SECRET_NAME_C', type: 'Grooming salon' }),
    ]
    const { listings, report } = importRows(rows)
    expect(listings).toHaveLength(2)
    expect(report).toMatchObject({ imported: 2, dropped: 1, unrecognised: 1, noCoords: 1, noHours: 1 })
    expect(report.droppedRows).toEqual([3])
    expect(report.unrecognisedRows).toEqual([4])
    expect(JSON.stringify(report)).not.toContain('SECRET')
  })
})
