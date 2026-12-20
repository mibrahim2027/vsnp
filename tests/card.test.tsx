import { render, screen, cleanup } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ListingCard } from '../src/components/ListingCard'
import type { Listing } from '../src/domain/types'

afterEach(cleanup)

const today = new Date('2026-12-20T00:00:00Z')
const base: Listing = {
  id: 'fake-1',
  name: 'Example Vet Clinic',
  kinds: ['vet'],
  city: 'Lahore',
  area: null,
  address: null,
  coords: null,
  precision: 'area',
  phones: ['+923000000000'],
  website: null,
  hours: null,
  hoursRaw: null,
  species: [],
  tags: [],
  publicNote: null,
  verifiedAt: '2026-12-01',
}

describe('ListingCard', () => {
  it('shows unknown hours as call first, never closed', () => {
    render(<ListingCard listing={base} status="unknown" today={today} />)
    expect(screen.getByText('Hours unknown, call first')).toBeTruthy()
    expect(screen.queryByText(/closed/i)).toBeNull()
  })

  it('shows open and closed as text', () => {
    render(<ListingCard listing={base} status="open" today={today} />)
    expect(screen.getByText('Open now')).toBeTruthy()
    cleanup()
    render(<ListingCard listing={base} status="closed" today={today} />)
    expect(screen.getByText('Closed now')).toBeTruthy()
  })

  it('links the phone with tel:', () => {
    render(<ListingCard listing={base} status="unknown" today={today} />)
    expect(screen.getByRole('link', { name: /call/i }).getAttribute('href')).toBe('tel:+923000000000')
  })

  it('shows Unverified when verifiedAt is null', () => {
    render(<ListingCard listing={{ ...base, verifiedAt: null }} status="unknown" today={today} />)
    expect(screen.getByText('Unverified')).toBeTruthy()
  })

  it('shows an out-of-date note after 180 days', () => {
    render(<ListingCard listing={{ ...base, verifiedAt: '2026-05-01' }} status="unknown" today={today} />)
    expect(screen.getByText('Verification out of date')).toBeTruthy()
  })

  it('shows no note for recent verification', () => {
    render(<ListingCard listing={base} status="unknown" today={today} />)
    expect(screen.queryByText('Verification out of date')).toBeNull()
    expect(screen.queryByText('Unverified')).toBeNull()
  })

  it('says species not listed when empty, and has no ratings', () => {
    const { container } = render(<ListingCard listing={base} status="unknown" today={today} distanceKm={2.4} />)
    expect(screen.getByText('Species not listed')).toBeTruthy()
    expect(screen.getByText('2.4 km away')).toBeTruthy()
    expect(container.textContent).not.toMatch(/★|star|rating/i)
  })
})
