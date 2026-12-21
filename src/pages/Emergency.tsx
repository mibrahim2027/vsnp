import { Link } from 'react-router-dom'
import { AlertTriangle, Navigation, Phone } from 'lucide-react'
import { ListingCard } from '../components/ListingCard'
import { StatusPill, VerifiedBadge } from '../components/ui/Badge'
import { buttonVariants } from '../components/ui/Button'
import { cn } from '../components/ui/cn'
import { search } from '../domain/search'
import type { Listing } from '../domain/types'

/**
 * Emergency calm mode (zero decoration, zero decorative motion):
 * "Find an open vet now" is always the very first link, followed by the mandatory ADR-003 safety notice.
 */
export function Emergency({ listings = [] }: { listings?: Listing[] }) {
  const { hits } = search(listings, { kind: 'vet', at: new Date() })
  const openNow = hits.filter((h) => h.status === 'open').slice(0, 3)
  const mightBeOpen = hits.filter((h) => h.status === 'unknown').slice(0, 4)

  return (
    <section className="mx-auto grid max-w-2xl gap-5">
      <div className="grid gap-1.5">
        <h1 className="m-0 font-display text-[clamp(1.75rem,4.5vw,2.2rem)] font-bold leading-tight text-urgent">
          Get to a vet now
        </h1>
        <p className="m-0 text-sm text-ink-secondary">
          Keep the animal warm, quiet, and safe while you arrange transport.
        </p>
      </div>

      <Link
        to="/find?kind=vet&open=1"
        className={cn(
          buttonVariants({ variant: 'urgent', size: 'lg', fullWidth: true }),
          'min-h-[52px] text-base',
        )}
      >
        <AlertTriangle size={19} aria-hidden="true" />
        <span>Find an open vet now</span>
      </Link>

      <p className="m-0 rounded-xl border border-urgent-border bg-urgent-soft px-4 py-3.5 text-[0.95rem] font-bold leading-snug text-ink">
        Do not give food, medicine or home remedies unless a vet tells you to.
      </p>

      {openNow.length > 0 && (
        <section className="grid gap-3" aria-label="Open right now">
          <h2 className="m-0 font-display text-lg font-bold text-ink">Open right now</h2>
          {openNow.map((h) => {
            const phone = h.listing.phones[0]
            return (
              <article
                key={h.listing.id}
                className="grid gap-3 rounded-xl border border-ok-border bg-ok-soft/45 p-4 shadow-card"
              >
                <div className="grid gap-1">
                  <h3 className="m-0 font-display text-lg font-bold text-ink">{h.listing.name}</h3>
                  <p className="m-0 text-sm text-ink-secondary">
                    {[h.listing.area, h.listing.city].filter(Boolean).join(', ')}
                    {h.listing.species.length > 0 ? ` · ${h.listing.species.join(', ')}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusPill status="open" />
                  <VerifiedBadge verifiedAt={h.listing.verifiedAt} />
                </div>

                <div
                  className={cn(
                    'grid gap-2.5',
                    phone && h.listing.coords !== null ? 'grid-cols-2' : 'grid-cols-1',
                  )}
                >
                  {phone && (
                    <a
                      href={`tel:${phone}`}
                      className={buttonVariants({ variant: 'primary' })}
                    >
                      <Phone size={16} aria-hidden="true" />
                      <span>Call</span>
                    </a>
                  )}
                  {h.listing.coords !== null && (
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${h.listing.coords.lat},${h.listing.coords.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonVariants({ variant: 'outline' })}
                    >
                      <Navigation size={16} aria-hidden="true" />
                      <span>Directions</span>
                    </a>
                  )}
                </div>
              </article>
            )
          })}
        </section>
      )}

      {mightBeOpen.length > 0 && (
        <section className="grid gap-3" aria-label="Might be open">
          <h2 className="m-0 font-display text-lg font-bold text-ink">Might be open. Call first</h2>
          {mightBeOpen.map((h) => (
            <ListingCard
              key={h.listing.id}
              listing={h.listing}
              status={h.status}
              detailTo={`/l/${h.listing.id}`}
            />
          ))}
        </section>
      )}
    </section>
  )
}
