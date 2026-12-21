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
  it('normalizes Supabase PostgREST snake_case rows and drops private_comment', () => {
    const [l] = toPublic([
      {
        id: 'sb-1',
        name: 'Supabase Vet Clinic',
        kinds: ['vet'],
        city: 'Islamabad',
        area: 'F-10',
        address: 'Plot 7',
        lat: 33.6941,
        lng: 73.0112,
        precision: 'exact',
        phones: ['+923000000001'],
        website: null,
        hours: null,
        hours_raw: '24/7',
        species: ['cat'],
        tags: ['low-cost'],
        public_note: 'Call ahead for surgery.',
        verified_at: '2026-12-02T10:15:00+00:00',
        consent: false,
        published: true,
        private_comment: 'CANARY_PRIVATE_DB_COMMENT',
      },
    ])
    expect(l.coords).toEqual({ lat: 33.6941, lng: 73.0112 })
    expect(l.hoursRaw).toBe('24/7')
    expect(l.publicNote).toBe('Call ahead for surgery.')
    expect(l.verifiedAt).toBe('2026-12-02')
    expect(JSON.stringify(l)).not.toContain('CANARY_')
    expect(Object.keys(l)).toEqual(expect.arrayContaining(cases.publicKeys))
  })
  it('rounds Supabase snake_case home-based coordinates and removes address', () => {
    const [l] = toPublic([
      {
        id: 'sb-2',
        name: 'Home Foster Helper',
        kinds: ['foster'],
        city: 'Lahore',
        area: 'Model Town',
        address: 'House 12',
        lat: 31.48391,
        lng: 74.31682,
        precision: 'exact',
        phones: ['+923000000002'],
        website: null,
        hours: null,
        hours_raw: null,
        species: [],
        tags: [],
        public_note: null,
        verified_at: null,
        consent: true,
        published: true,
        private_comment: 'CANARY_DO_NOT_LEAK',
      },
    ])
    expect(l.precision).toBe('area')
    expect(l.address).toBeNull()
    expect(l.coords).toEqual({ lat: 31.48, lng: 74.32 })
    expect(JSON.stringify(l)).not.toContain('CANARY_')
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
