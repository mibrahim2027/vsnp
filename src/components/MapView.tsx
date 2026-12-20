import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { Hit } from '../domain/search'

const OPENFREEMAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty'

type Props = {
  hits: Hit[]
  onSelect: (id: string) => void
}

/** Lazy-loaded MapLibre map with exact markers and area-precision circles. */
export function MapView({ hits, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [tileError, setTileError] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let map: maplibregl.Map | null = null
    const markers: maplibregl.Marker[] = []

    try {
      const mappable = hits.filter((h) => h.listing.coords !== null)
      const first = mappable[0]?.listing.coords
      map = new maplibregl.Map({
        container,
        style: OPENFREEMAP_STYLE,
        center: first ? [first.lng, first.lat] : [69.3451, 30.3753],
        zoom: first ? 11 : 5,
        attributionControl: false,
      })

      if (typeof maplibregl.AttributionControl === 'function') {
        map.addControl(new maplibregl.AttributionControl({ compact: false }))
      }

      map.on('error', () => setTileError(true))

      map.on('load', () => {
        if (!map) return
        const areaFeatures = mappable
          .filter((h) => h.listing.precision === 'area')
          .map((h) => ({
            type: 'Feature' as const,
            geometry: {
              type: 'Point' as const,
              coordinates: [h.listing.coords!.lng, h.listing.coords!.lat],
            },
            properties: { id: h.listing.id, name: h.listing.name },
          }))

        const accent =
          (typeof getComputedStyle === 'function'
            ? getComputedStyle(document.documentElement).getPropertyValue('--blue').trim()
            : '') || 'rgb(31, 95, 191)'

        map.addSource('area-listings', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: areaFeatures },
        })
        map.addLayer({
          id: 'area-circles',
          type: 'circle',
          source: 'area-listings',
          paint: {
            'circle-radius': 18,
            'circle-color': accent,
            'circle-opacity': 0.25,
            'circle-stroke-width': 2,
            'circle-stroke-color': accent,
          },
        })
        map.on('click', 'area-circles', (e: maplibregl.MapLayerMouseEvent) => {
          const id = e.features?.[0]?.properties?.id
          if (typeof id === 'string') onSelect(id)
        })

        for (const h of mappable.filter((x) => x.listing.precision === 'exact')) {
          const marker = new maplibregl.Marker()
            .setLngLat([h.listing.coords!.lng, h.listing.coords!.lat])
            .addTo(map)
          marker.getElement().addEventListener('click', () => onSelect(h.listing.id))
          markers.push(marker)
        }
      })
    } catch {
      setTileError(true)
    }

    return () => {
      for (const m of markers) m.remove()
      map?.remove()
    }
  }, [hits, onSelect])

  return (
    <section aria-label="Map view" style={{ display: 'grid', gap: '0.5rem' }}>
      {tileError && (
        <p role="status" style={{ margin: 0, color: 'var(--warn)', fontSize: '0.875rem' }}>
          Map tiles unavailable — use the list view.
        </p>
      )}
      <div
        ref={containerRef}
        style={{
          width: '100%',
          minHeight: '22rem',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--line)',
          overflow: 'hidden',
        }}
      />
      <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.75rem' }}>
        Map tiles by OpenFreeMap · © OpenStreetMap contributors
      </p>
    </section>
  )
}
