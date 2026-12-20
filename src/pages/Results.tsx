import { Suspense, lazy, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, List, Map as MapIcon } from 'lucide-react'
import { AnimalFace } from '../components/AnimalIcons'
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
    <div className="hit-list">
      {hits.map((h) => (
        <div key={h.listing.id} className="hit-item">
          <ListingCard
            listing={h.listing}
            status={h.status}
            distanceKm={h.distanceKm ?? undefined}
          />
          <Link to={`/l/${h.listing.id}`} className="details-link">
            <span>View details for {h.listing.name}</span>
            <ArrowRight size={15} aria-hidden="true" />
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
  const viewParam = params.get('view') === 'map'
  const [showMap, setShowMap] = useState(viewParam)

  useEffect(() => {
    if (viewParam) setShowMap(true)
  }, [viewParam])

  if (loading) return <p className="page-subtitle">Loading listings...</p>

  if (error) {
    return (
      <section className="panel">
        <p role="alert" className="alert-box alert-box--error">
          Could not load listings
        </p>
        <div>
          <button type="button" onClick={onRetry} className="btn btn--primary">
            Retry
          </button>
        </div>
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
    <section className="results-stack">
      <div className="results-topbar">
        <Link to="/" className="details-link" aria-label="Back to home">
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <span className="sample-pill sample-pill--light">Sample data</span>
      </div>

      <div className="results-header-row">
        <div>
          <h1 className="page-title">{city ? `Help in ${city}` : 'Help near you'}</h1>
          {species && <p className="page-subtitle">Showing help for {species}</p>}
        </div>
        <button
          type="button"
          aria-pressed={showMap}
          onClick={() => setShowMap((v) => !v)}
          className={`btn ${showMap ? 'btn--primary' : 'btn--secondary'}`}
        >
          {showMap ? <List size={17} aria-hidden="true" /> : <MapIcon size={17} aria-hidden="true" />}
          <span>{showMap ? 'Show list' : 'Show map'}</span>
        </button>
      </div>

      <Filters
        kind={kind}
        openOnly={openOnly}
        city={city}
        cities={getCities(listings)}
        placesCount={hits.length}
        onKindChange={(k) => updateParam('kind', k)}
        onOpenOnlyChange={(on) => updateParam('open', on ? '1' : undefined)}
        onCityChange={(c) => updateParam('city', c)}
      />

      <div className={`results-split ${showMap ? 'results-split--with-map' : ''}`}>
        <div>
          {hits.length > 0 ? (
            <HitList hits={hits} />
          ) : (
            <section aria-label="Nothing nearby" className="results-stack">
              <div className="nothing-hero">
                <AnimalFace species={species ?? 'dog'} size={64} />
                <h2 className="section-heading">Nothing nearby</h2>
                <p className="page-subtitle">
                  These are the closest options we know of elsewhere, plus transporters.
                </p>
              </div>
              {fallback.length > 0 && <HitList hits={fallback} />}
              <div className="suggest-card">
                <h3 className="card__title">Know someone who helps?</h3>
                <p className="card__meta">Add them so the next person finds help faster.</p>
                <Link to="/report?type=new" className="btn btn--primary btn--full">
                  Suggest a place
                </Link>
              </div>
            </section>
          )}
        </div>

        {showMap && (
          <Suspense fallback={<p className="page-subtitle">Loading map...</p>}>
            <MapView hits={hits.length > 0 ? hits : fallback} onSelect={(id) => navigate(`/l/${id}`)} />
          </Suspense>
        )}
      </div>
    </section>
  )
}
