import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../src/App'
import type { Listing } from '../src/domain/types'
import fakeListings from '../fixtures/listings.fake.json'

const fixtures = fakeListings as unknown as Listing[]

function LocationEcho() {
  const loc = useLocation()
  return <output data-testid="loc">{loc.pathname + loc.search}</output>
}

describe('Finder flow (T6)', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('home -> Cat -> location denied -> city picker -> Islamabad shows ranked cards with call link', async () => {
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
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cat' }))
    expect(await screen.findByText(/Location unavailable/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Islamabad' }))
    expect(await screen.findByText('Help in Islamabad')).toBeTruthy()
    const callLinks = screen.getAllByRole('link', { name: /^Call /i })
    expect(callLinks.length).toBeGreaterThan(0)
    expect(callLinks[0].getAttribute('href')).toMatch(/^tel:\+92/)
  })

  it('keeps filters in the URL', async () => {
    render(
      <MemoryRouter initialEntries={['/find?species=cat&city=Islamabad']}>
        <AppRoutes loader={async () => fixtures} />
        <LocationEcho />
      </MemoryRouter>,
    )

    await screen.findByText('Help in Islamabad')
    fireEvent.click(screen.getByRole('button', { name: 'Shelter' }))
    await waitFor(() => {
      expect(screen.getByTestId('loc').textContent).toContain('kind=shelter')
    })

    fireEvent.click(screen.getByRole('button', { name: 'Open now only' }))
    await waitFor(() => {
      expect(screen.getByTestId('loc').textContent).toContain('open=1')
    })
  })

  it('shows retry on listings load failure and reloads on click', async () => {
    const loader = vi
      .fn<() => Promise<Listing[]>>()
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(fixtures)

    render(
      <MemoryRouter initialEntries={['/find?city=Islamabad']}>
        <AppRoutes loader={loader} />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Could not load listings')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await screen.findByText('Help in Islamabad')).toBeTruthy()
    expect(loader).toHaveBeenCalledTimes(2)
  })

  it('renders WhatsApp only for +923 numbers and Directions only when coords exist', async () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/l/f01']}>
        <AppRoutes loader={async () => fixtures} />
      </MemoryRouter>,
    )
    await screen.findByRole('heading', { name: 'Chinar Pet Clinic' })
    expect(screen.getByRole('link', { name: 'WhatsApp' }).getAttribute('href')).toBe('https://wa.me/923000000001')
    expect(screen.getByRole('link', { name: 'Directions' }).getAttribute('href')).toContain('google.com/maps/dir')
    unmount()

    const { unmount: unmountLandline } = render(
      <MemoryRouter initialEntries={['/l/f02']}>
        <AppRoutes loader={async () => fixtures} />
      </MemoryRouter>,
    )
    await screen.findByRole('heading', { name: 'Blue Kite Animal Hospital' })
    expect(screen.queryByRole('link', { name: 'WhatsApp' })).toBeNull()
    unmountLandline()

    render(
      <MemoryRouter initialEntries={['/l/f10']}>
        <AppRoutes loader={async () => fixtures} />
      </MemoryRouter>,
    )
    await screen.findByRole('heading', { name: 'Crow and Kite Wildlife Helper' })
    expect(screen.queryByRole('link', { name: 'Directions' })).toBeNull()
  })

  it('shows Nothing nearby and fallback options for an empty city', async () => {
    render(
      <MemoryRouter initialEntries={['/find?species=cat&city=Quetta']}>
        <AppRoutes loader={async () => fixtures} />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Nothing nearby')).toBeTruthy()
    expect(screen.getByText(/Suggest a place/i)).toBeTruthy()
    expect(screen.getAllByRole('link', { name: /^Call /i }).length).toBeGreaterThan(0)
  })
})
