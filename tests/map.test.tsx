import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Hit } from '../domain/search'
import type { Listing } from '../domain/types'
import fakeListings from '../fixtures/listings.fake.json'

const fixtures = fakeListings as unknown as Listing[]

const mapMock = vi.hoisted(() => ({
  mapConfigs: [] as Array<Record<string, unknown>>,
  sources: [] as Array<{ id: string; def: { data: { features: Array<{ properties: { id: string } }> } } }>,
  layers: [] as Array<{ id: string; type: string }>,
  markersCreated: 0,
  shouldThrow: false,
}))

vi.mock('maplibre-gl/dist/maplibre-gl.css', () => ({}))
vi.mock('maplibre-gl', () => {
  class MockMarker {
    private el = document.createElement('div')
    setLngLat() {
      return this
    }
    addTo() {
      mapMock.markersCreated += 1
      return this
    }
    getElement() {
      return this.el
    }
    remove() {}
  }

  class MockAttributionControl {}

  class MockMap {
    private handlers: Record<string, Array<(e?: unknown) => void>> = {}
    constructor(cfg: Record<string, unknown>) {
      if (mapMock.shouldThrow) throw new Error('tiles blocked')
      mapMock.mapConfigs.push(cfg)
    }
    addControl() {}
    on(event: string, layerOrFn: string | ((e?: unknown) => void), maybeFn?: (e?: unknown) => void) {
      const fn = typeof layerOrFn === 'function' ? layerOrFn : maybeFn!
      ;(this.handlers[event] ??= []).push(fn)
      if (event === 'load') fn()
    }
    addSource(id: string, def: { data: { features: Array<{ properties: { id: string } }> } }) {
      mapMock.sources.push({ id, def })
    }
    addLayer(layer: { id: string; type: string }) {
      mapMock.layers.push(layer)
    }
    remove() {}
  }

  return {
    Map: MockMap,
    Marker: MockMarker,
    AttributionControl: MockAttributionControl,
    default: {
      Map: MockMap,
      Marker: MockMarker,
      AttributionControl: MockAttributionControl,
    },
  }
})

import { MapView } from '../src/components/MapView'
import { Results } from '../src/pages/Results'

describe('MapView and Results map toggle (T7)', () => {
  beforeEach(() => {
    mapMock.mapConfigs = []
    mapMock.sources = []
    mapMock.layers = []
    mapMock.markersCreated = 0
    mapMock.shouldThrow = false
  })

  afterEach(() => {
    cleanup()
  })

  it('uses OpenFreeMap style, draws area entries as circles and exact entries as markers, and shows attribution', () => {
    const exactHit: Hit = { listing: fixtures[0], status: 'open', distanceKm: null, speciesConfirmed: true }
    const areaHit: Hit = { listing: fixtures[3], status: 'unknown', distanceKm: null, speciesConfirmed: false }

    render(<MapView hits={[exactHit, areaHit]} onSelect={() => {}} />)

    expect(mapMock.mapConfigs[0]?.style).toBe('https://tiles.openfreemap.org/styles/liberty')
    expect(mapMock.markersCreated).toBe(1)
    expect(mapMock.layers).toContainEqual(expect.objectContaining({ id: 'area-circles', type: 'circle' }))
    expect(mapMock.sources[0]?.def.data.features.map((f) => f.properties.id)).toEqual([areaHit.listing.id])
    expect(screen.getByText(/OpenFreeMap/i)).toBeTruthy()
  })

  it('keeps the list and call buttons working when map tiles fail', async () => {
    mapMock.shouldThrow = true

    render(
      <MemoryRouter initialEntries={['/find?city=Islamabad']}>
        <Results listings={fixtures} loading={false} error={null} onRetry={() => {}} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Show map' }))
    await waitFor(() => {
      expect(screen.getByText(/Map tiles unavailable/i)).toBeTruthy()
    })
    expect(screen.getAllByRole('link', { name: /^Call /i }).length).toBeGreaterThan(0)
  })
})
