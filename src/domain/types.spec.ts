import { describe, expect, it } from 'vitest'
import type { Listing } from './types'

describe('Listing type', () => {
  it('accepts an unknown-hours listing with no species listed', () => {
    const listing: Listing = {
      id: 'f02', name: 'Blue Kite Animal Hospital', kinds: ['vet'], city: 'Islamabad',
      area: 'F-10', address: null, coords: null, precision: 'area', phones: [],
      website: null, hours: null, hoursRaw: null, species: [], tags: [],
      publicNote: null, verifiedAt: null,
    }
    expect(listing.hours).toBeNull()
    expect(listing.species).toHaveLength(0)
  })
})
