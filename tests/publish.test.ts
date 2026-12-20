import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { toPublic } from '../scripts/publish'
import type { ListingRow } from '../scripts/import-sheet'
import cases from '../evals/golden/privacy.cases.json'

type In = ListingRow & { id: string }
const rows = cases.rows as unknown as In[]

describe('toPublic golden', () => {
  const out = toPublic(rows)
  it('publishes exactly the expected ids in order', () => expect(out.map((l) => l.id)).toEqual(cases.expectIds))
  it('never leaks a CANARY_ string', () => expect(JSON.stringify(out)).not.toContain('CANARY_'))
  it('only emits public keys', () => {
    for (const l of out) for (const k of Object.keys(l)) expect(cases.publicKeys).toContain(k)
  })
})

const base: In = { ...rows[5], id: 'b', kinds: ['boarding'], address: 'Flat 1', coords: { lat: 24.812959, lng: 67.012007 }, precision: 'area' }

describe('toPublic rules', () => {
  it('rounds home-based coords and drops address', () => {
    const [l] = toPublic([base])
    expect(l.coords).toEqual({ lat: 24.81, lng: 67.01 })
    expect(l.address).toBeNull()
  })
  it('keeps address and exact coords for non home-based kinds', () => {
    const [l] = toPublic([{ ...base, kinds: ['vet'] }])
    expect(l.address).toBe('Flat 1')
    expect(l.coords).toEqual({ lat: 24.812959, lng: 67.012007 })
  })
  it('excludes unpublished and non-consented individuals', () => {
    expect(toPublic([{ ...base, published: false }])).toEqual([])
    expect(toPublic([{ ...base, kinds: ['foster'], consent: false }])).toEqual([])
    expect(toPublic([{ ...base, kinds: ['wildlife'], consent: true }])).toHaveLength(1)
  })
  it('keeps unknown unknown', () => {
    const [l] = toPublic([{ ...base, hours: null, hoursRaw: null, species: [] }])
    expect(l.hours).toBeNull()
    expect(l.species).toEqual([])
  })
  it('forces area precision for home-based kinds even if input precision is exact', () => {
    const [l] = toPublic([{ ...base, kinds: ['rescuer'], consent: true, precision: 'exact' }])
    expect(l.precision).toBe('area')
    expect(l.address).toBeNull()
    expect(l.coords).toEqual({ lat: 24.81, lng: 67.01 })
  })
})

describe('publish CLI', () => {
  it('exits non-zero when zero listings are exported', () => {
    const dir = mkdtempSync(join(tmpdir(), 'vsnp-publish-'))
    const tmpPath = join(dir, 'empty.json')
    try {
      writeFileSync(tmpPath, JSON.stringify([{ ...base, published: false }]))
      const res = spawnSync(process.execPath, ['scripts/publish.ts', tmpPath], { encoding: 'utf8' })
      expect(res.status).not.toBe(0)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
