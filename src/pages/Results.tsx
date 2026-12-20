import { Suspense, lazy, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Filters } from '../components/Filters'
import { ListingCard } from '../components/ListingCard'
import { getCities } from '../data'
import { search, type Hit } from '../domain/search'
import type { Coords, Kind, Listing, Species } from '../domain/types'

const MapView = lazy(() => import('../components/MapView').then((m) => ({ default: m.MapView })))

type Props = {
  listings: Listing[]
  loading: boolean
  error: string | null
  onRetry: () => void
}

function parseCoordsParam(latRaw: string | null, lngRaw: string | null): Coords | undefined {
  if (!latRaw || !lngRaw) return undefined
  const lat = Number(latRaw)
  const lng = Number(lngRaw)
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : undefined
}

function HitList({ hits }: { hits: Hit[] }) {
  return (
    <div style={{ display: 'grid', gap: 'var(--space)' }}>
      {hits.map((h) => (
        <div key={h.listing.id} style={{ display: 'grid', gap: '0.25rem' }}>
          <ListingCard
            listing={h.listing}
            status={h.status}
            distanceKm={h.distanceKm ?? undefined}
          />
          <Link
            to={`/l/${h.listing.id}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: 'var(--tap)',
              color: 'var(--blue)',
              fontWeight: 600,
              textDecoration: 'underline',
            }}
          >
            View details for {h.listing.name}
          </Link>
        </div>
      ))}
    </div>
  )
}

/** Search results page driven by URL query parameters. */
export function Results({ listings, loading, error, onRetry }: Props) {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const [showMap, setShowMap] = useState(false)

  if (loading) return <p>Loading listings...</p>

  if (error) {
    return (
      <section style={{ display: 'grid', gap: 'var(--space)' }}>
        <p role="alert" style={{ color: 'var(--urgent)', fontWeight: 600 }}>
          Could not load listings
        </p>
        <button
          type="button"
          onClick={onRetry}
          style={{
            minHeight: 'var(--tap)',
            minWidth: 'var(--tap)',
            padding: '0 var(--space)',
            borderRadius: 'var(--radius)',
            border: 'none',
            background: 'var(--blue)',
            color: 'var(--surface)',
            fontWeight: 600,
            cursor: 'pointer',
            justifySelf: 'start',
          }}
        >
          Retry
        </button>
      </section>
    )
  }

  const species = (params.get('species') || undefined) as Species | undefined
  const kind = (params.get('kind') || undefined) as Kind | undefined
  const city = params.get('city') || undefined
  const openOnly = params.get('open') === '1'
  const near = parseCoordsParam(params.get('lat'), params.get('lng'))

  const updateParam = (key: string, value?: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  const { hits, fallback } = search(listings, {
    species,
    kind,
    city,
    near,
    openOnly,
    at: new Date(),
  })

  return (
    <section style={{ display: 'grid', gap: 'var(--space)' }}>
      <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.375rem' }}>
        {city ? `Help in ${city}` : 'Help near you'}
      </h1>

      <Filters
        kind={kind}
        openOnly={openOnly}
        city={city}
        cities={getCities(listings)}
        onKindChange={(k) => updateParam('kind', k)}
        onOpenOnlyChange={(on) => updateParam('open', on ? '1' : undefined)}
        onCityChange={(c) => updateParam('city', c)}
      />

      <div>
        <button
          type="button"
          aria-pressed={showMap}
          onClick={() => setShowMap((v) => !v)}
          style={{
            minHeight: 'var(--tap)',
            minWidth: 'var(--tap)',
            padding: '0 var(--space)',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--line)',
            background: showMap ? 'var(--blue)' : 'var(--surface)',
            color: showMap ? 'var(--surface)' : 'var(--ink)',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {showMap ? 'Show list' : 'Show map'}
        </button>
      </div>

      {showMap && (
        <Suspense fallback={<p>Loading map...</p>}>
          <MapView hits={hits.length > 0 ? hits : fallback} onSelect={(id) => navigate(`/l/${id}`)} />
        </Suspense>
      )}

      {hits.length > 0 ? (
        <HitList hits={hits} />
      ) : (
        <section aria-label="Nothing nearby" style={{ display: 'grid', gap: 'var(--space)' }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.125rem' }}>
            Nothing nearby
          </h2>
          <p style={{ margin: 0, color: 'var(--muted)' }}>
            No matching listings in this area. Here are the nearest options elsewhere and transporters.
          </p>
          {fallback.length > 0 && <HitList hits={fallback} />}
          <p style={{ margin: 0, color: 'var(--muted)' }}>
            Know a local vet or rescuer?{' '}
            <Link to="/report?type=new" style={{ color: 'var(--blue)', fontWeight: 600 }}>
              Suggest a place
            </Link>
            .
          </p>
        </section>
      )}
    </section>
  )
}
