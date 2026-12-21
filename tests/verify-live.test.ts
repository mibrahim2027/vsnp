import { describe, expect, it } from 'vitest'
import { toSupabaseRow } from '../scripts/import-to-supabase'
import { checkPublicListings, verifyLive } from '../scripts/verify-live.mjs'
import fakeListings from '../fixtures/listings.fake.json'

describe('verify-live checks', () => {
  it('passes valid non-empty public listings', () => {
    const res = checkPublicListings(fakeListings)
    expect(res.ok).toBe(true)
    expect(res.count).toBe(fakeListings.length)
    expect(res.cities).toBeGreaterThan(0)
    expect(res.errors).toEqual([])
  })

  it('fails empty listings or forbidden private keys or canary strings', () => {
    expect(checkPublicListings([]).ok).toBe(false)
    expect(checkPublicListings([{ id: '1', city: 'Lahore', private_comment: 'secret' }]).ok).toBe(false)
    expect(checkPublicListings([{ id: '1', city: 'Lahore', name: 'CANARY_LEAK' }]).ok).toBe(false)
  })

  it('verifyLive passes when SPA routes return 200 and listings.json is clean', async () => {
    const mockFetch = async (url: string | URL | Request) => {
      const target = String(url)
      if (target.endsWith('/listings.json')) {
        return new Response(JSON.stringify(fakeListings), { status: 200 })
      }
      return new Response('<html></html>', { status: 200 })
    }
    const res = await verifyLive('https://vsnp.pages.dev', mockFetch as typeof fetch)
    expect(res.ok).toBe(true)
    expect(res.count).toBe(fakeListings.length)
  })

  it('verifyLive fails on 404 SPA routes or leaked keys', async () => {
    const mockFetch = async (url: string | URL | Request) => {
      const target = String(url)
      if (target.endsWith('/emergency')) return new Response('Not found', { status: 404 })
      if (target.endsWith('/listings.json')) {
        return new Response(JSON.stringify([{ id: '1', city: 'Lahore', consent: true }]), { status: 200 })
      }
      return new Response('<html></html>', { status: 200 })
    }
    const res = await verifyLive('https://vsnp.pages.dev', mockFetch as typeof fetch)
    expect(res.ok).toBe(false)
    expect(res.errors.some((e) => e.includes('/emergency'))).toBe(true)
    expect(res.errors.some((e) => e.includes('consent'))).toBe(true)
  })
})

describe('toSupabaseRow', () => {
  it('maps camelCase rows to snake_case and always forces published=false and consent=false', () => {
    const mapped = toSupabaseRow({
      name: 'Example Clinic',
      kinds: ['vet'],
      city: 'Islamabad',
      area: 'G-10',
      address: 'Street 4',
      coords: { lat: 33.67, lng: 73.01 },
      precision: 'exact',
      phones: ['+923000000001'],
      website: null,
      hours: null,
      hoursRaw: '11am to 11pm',
      species: ['cat'],
      tags: [],
      publicNote: 'Public note',
      verifiedAt: '2026-12-01',
      consent: true,
      published: true,
      privateComment: 'internal only',
    })
    expect(mapped.lat).toBe(33.67)
    expect(mapped.lng).toBe(73.01)
    expect(mapped.hours_raw).toBe('11am to 11pm')
    expect(mapped.public_note).toBe('Public note')
    expect(mapped.verified_at).toBe('2026-12-01')
    expect(mapped.private_comment).toBe('internal only')
    expect(mapped.consent).toBe(false)
    expect(mapped.published).toBe(false)
  })
})
