import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { AlertCircle, MapPin } from 'lucide-react'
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

  const mappableCount = hits.filter((h) => h.listing.coords !== null).length
  const areaCount = hits.filter((h) => h.listing.coords !== null && h.listing.precision === 'area').length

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
            ? getComputedStyle(document.documentElement).getPropertyValue('--blue-map').trim()
            : '') || 'rgb(22, 76, 166)'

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
            'circle-opacity': 0.22,
            'circle-stroke-width': 2,
            'circle-stroke-color': accent,
          },
        })
        map.on('click', 'area-circles', (e: maplibregl.MapLayerMouseEvent) => {
          const id = e.features?.[0]?.properties?.id
          if (typeof id === 'string') onSelect(id)
        })

        for (const h of mappable.filter((x) => x.listing.precision === 'exact')) {
          const marker = new maplibregl.Marker({ color: accent })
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
    <section
      aria-label="Map view"
      className="grid gap-2.5 rounded-2xl border border-border bg-surface p-2.5 shadow-card lg:sticky lg:top-20"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-1.5 pt-0.5 text-xs font-medium text-muted">
        <span className="inline-flex items-center gap-1.5 text-ink font-semibold">
          <MapPin size={14} className="text-blue" aria-hidden="true" />
          <span className="tabular-nums">{mappableCount} mapped</span>
        </span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue" aria-hidden="true" />
            <span>Exact clinic</span>
          </span>
          {areaCount > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-full border border-blue bg-blue-soft"
                aria-hidden="true"
              />
              <span>Area only</span>
            </span>
          )}
        </div>
      </div>

      {tileError && (
        <p
          role="status"
          className="m-0 inline-flex items-center gap-2 rounded-[10px] border border-urgent-border bg-urgent-soft px-3 py-2 text-sm font-semibold text-urgent"
        >
          <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
          <span>Map tiles unavailable — use the list view.</span>
        </p>
      )}

      <div
        ref={containerRef}
        className="min-h-[24rem] w-full overflow-hidden rounded-[10px] border border-border bg-surface-subtle"
      />

      <p className="m-0 px-1 text-xs text-muted">
        Map tiles by OpenFreeMap · © OpenStreetMap contributors
      </p>
    </section>
  )
}
