import { Suspense, lazy, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { AlertCircle, ArrowLeft, List, Map as MapIcon, PlusCircle } from 'lucide-react'
import { AnimalFace } from '../components/AnimalIcons'
import { Filters } from '../components/Filters'
import { ListingCard } from '../components/ListingCard'
import { motionTokens, springs } from '../components/motion/tokens'
import { Button } from '../components/ui/Button'
import { cn } from '../components/ui/cn'
import { getCities } from '../data'
import { search, type Hit } from '../domain/search'
import type { Coords, Kind, Listing, Species } from '../domain/types'

const MapView = lazy(() => import('../components/MapView').then((mod) => ({ default: mod.MapView })))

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
    <div className="grid gap-3">
      <AnimatePresence mode="popLayout" initial={false}>
        {hits.map((h, i) => (
          <m.div
            key={h.listing.id}
            layout="position"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{
              duration: motionTokens.duration.fast,
              delay: Math.min(i * motionTokens.stagger.list, 0.25),
              ...springs.gentle,
            }}
          >
            <ListingCard
              listing={h.listing}
              status={h.status}
              distanceKm={h.distanceKm ?? undefined}
              detailTo={`/l/${h.listing.id}`}
            />
          </m.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="grid gap-4">
      <p className="m-0 text-sm font-medium text-muted">Loading listings...</p>
      <div className="grid gap-3" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-28 rounded-xl border border-border bg-surface p-4 shadow-card animate-pulse"
          />
        ))}
      </div>
    </div>
  )
}

/** Search results page driven by URL query parameters with synced lazy-loaded MapView. */
export function Results({ listings, loading, error, onRetry }: Props) {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const viewParam = params.get('view') === 'map'
  const [showMap, setShowMap] = useState(viewParam)

  useEffect(() => {
    if (viewParam) setShowMap(true)
  }, [viewParam])

  if (loading) return <LoadingSkeleton />

  if (error) {
    return (
      <section className="grid max-w-lg gap-4 rounded-2xl border border-border bg-surface p-6 shadow-card">
        <p
          role="alert"
          className="m-0 inline-flex items-center gap-2 rounded-[10px] border border-urgent-border bg-urgent-soft px-4 py-3 text-sm font-semibold text-urgent"
        >
          <AlertCircle size={17} className="shrink-0" aria-hidden="true" />
          <span>Could not load listings</span>
        </p>
        <div>
          <Button type="button" onClick={onRetry}>
            Retry
          </Button>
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
    <section className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <Link
            to="/"
            className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-semibold text-blue no-underline hover:underline justify-self-start"
            aria-label="Back to home"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back</span>
          </Link>
          <h1 className="m-0 font-display text-[clamp(1.5rem,3.6vw,2rem)] font-bold leading-tight text-ink">
            {city ? `Help in ${city}` : 'Help near you'}
          </h1>
          {species && (
            <p className="m-0 text-sm text-muted">
              Showing help for <span className="font-semibold text-ink-secondary">{species}</span>
            </p>
          )}
        </div>

        <Button
          type="button"
          variant={showMap ? 'primary' : 'outline'}
          size="sm"
          aria-pressed={showMap}
          onClick={() => setShowMap((v) => !v)}
        >
          {showMap ? <List size={17} aria-hidden="true" /> : <MapIcon size={17} aria-hidden="true" />}
          <span>{showMap ? 'Show list' : 'Show map'}</span>
        </Button>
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

      <div
        className={cn(
          'grid gap-5 items-start',
          showMap && 'lg:grid-cols-[minmax(360px,430px)_minmax(0,1fr)]',
        )}
      >
        <div>
          {hits.length > 0 ? (
            <HitList hits={hits} />
          ) : (
            <section aria-label="Nothing nearby" className="grid gap-4">
              <div className="grid justify-items-center gap-2 rounded-2xl border border-border bg-surface p-6 text-center shadow-card">
                <AnimalFace species={species ?? 'dog'} size={64} />
                <h2 className="m-0 font-display text-xl font-bold text-ink">Nothing nearby</h2>
                <p className="m-0 max-w-[46ch] text-sm text-muted">
                  These are the closest options we know of elsewhere, plus transporters.
                </p>
              </div>

              {fallback.length > 0 && <HitList hits={fallback} />}

              <div className="grid gap-3 rounded-2xl border border-border-warm bg-surface-warm p-5 shadow-card">
                <h3 className="m-0 font-display text-lg font-bold text-ink">
                  Know someone who helps?
                </h3>
                <p className="m-0 text-sm text-ink-secondary">
                  Add them so the next person finds help faster.
                </p>
                <Button asChild fullWidth>
                  <Link to="/report?type=new">
                    <PlusCircle size={17} aria-hidden="true" />
                    <span>Suggest a place</span>
                  </Link>
                </Button>
              </div>
            </section>
          )}
        </div>

        {showMap && (
          <Suspense
            fallback={
              <div className="grid min-h-[16rem] place-items-center rounded-2xl border border-border bg-surface p-6 text-sm text-muted shadow-card">
                Loading map...
              </div>
            }
          >
            <MapView hits={hits.length > 0 ? hits : fallback} onSelect={(id) => navigate(`/l/${id}`)} />
          </Suspense>
        )}
      </div>
    </section>
  )
}
