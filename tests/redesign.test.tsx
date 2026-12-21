import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../src/App'
import { ListingCard } from '../src/components/ListingCard'
import { Emergency } from '../src/pages/Emergency'
import type { Listing } from '../src/domain/types'
import fakeListings from '../fixtures/listings.fake.json'

const fixtures = fakeListings as unknown as Listing[]

function LocationEcho() {
  const loc = useLocation()
  return <output data-testid="loc">{loc.pathname + loc.search}</output>
}

describe('UI/UX redesign regressions', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('shows instant locating feedback alongside 1-tap city buttons while GPS is pending', async () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: () => {
          // Intentionally left pending to simulate slow mobile GPS.
        },
      },
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes loader={async () => fixtures} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Dog' }))
    expect(await screen.findByText('Finding your location...')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Islamabad' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Lahore' })).toBeTruthy()
  })

  it('renders a clickable detail link when detailTo is supplied on ListingCard', () => {
    render(
      <MemoryRouter>
        <ListingCard listing={fixtures[0]} status="open" detailTo="/l/f01" />
      </MemoryRouter>,
    )

    const link = screen.getByRole('link', { name: fixtures[0].name })
    expect(link.getAttribute('href')).toBe('/l/f01')
    expect(screen.getByRole('link', { name: `Call ${fixtures[0].name}` }).getAttribute('href')).toBe(
      `tel:${fixtures[0].phones[0]}`,
    )
  })

  it('copies the phone number and confirms with Copied on Listing detail', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    render(
      <MemoryRouter initialEntries={['/l/f01']}>
        <AppRoutes loader={async () => fixtures} />
      </MemoryRouter>,
    )

    await screen.findByRole('heading', { name: 'Chinar Pet Clinic' })
    fireEvent.click(screen.getByRole('button', { name: 'Copy +923000000001' }))

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('+923000000001')
      expect(screen.getByText('Copied')).toBeTruthy()
    })
  })

  it('keeps Find an open vet now first on Emergency even when listings are provided', () => {
    render(
      <MemoryRouter>
        <Emergency listings={fixtures} />
      </MemoryRouter>,
    )

    const links = screen.getAllByRole('link')
    expect(links[0].textContent).toBe('Find an open vet now')
    expect(links[0].getAttribute('href')).toBe('/find?kind=vet&open=1')
    expect(
      screen.getByText('Do not give food, medicine or home remedies unless a vet tells you to.'),
    ).toBeTruthy()
  })

  it('does not auto-navigate when geolocation succeeds and lets the user confirm current location', async () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (ok: PositionCallback) =>
          ok({
            coords: { latitude: 33.68, longitude: 73.04 },
          } as GeolocationPosition),
      },
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes loader={async () => fixtures} />
        <LocationEcho />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cat' }))
    expect(await screen.findByText('Choose your location:')).toBeTruthy()
    expect(screen.getByTestId('loc').textContent).toBe('/')
    expect(screen.getByLabelText('Enter city or area')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Islamabad' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Use my current location' }))
    await waitFor(() => {
      expect(screen.getByTestId('loc').textContent).toBe('/find?species=cat&lat=33.68&lng=73.04')
    })
  })

  it('lets the user type a custom city and navigates to results on submit', async () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_ok: PositionCallback, err: PositionErrorCallback) =>
          err({ code: 1, message: 'denied', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }),
      },
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes loader={async () => fixtures} />
        <LocationEcho />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cat' }))
    const input = await screen.findByLabelText('Enter city or area')
    fireEvent.change(input, { target: { value: 'Multan' } })
    fireEvent.click(screen.getByRole('button', { name: 'Go' }))

    await waitFor(() => {
      expect(screen.getByTestId('loc').textContent).toBe('/find?species=cat&city=Multan')
    })
  })
})
