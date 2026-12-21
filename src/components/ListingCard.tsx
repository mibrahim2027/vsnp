import { Link } from 'react-router-dom'
import { ChevronRight, Phone, Shield } from 'lucide-react'
import type { Listing } from '../domain/types'
import { StatusPill, VerifiedBadge, type OpenState } from './ui/Badge'
import { cn } from './ui/cn'

type Props = {
  listing: Listing
  status: OpenState
  distanceKm?: number
  /** Optional route path to make the whole card clickable. Omit when rendering outside a Router. */
  detailTo?: string
  /** Defaults to now. Passed in so tests are stable. */
  today?: Date
  className?: string
}

/** High-trust listing card with whole-card link overlay (when detailTo is set) and isolated 48px Call FAB. */
export function ListingCard({
  listing,
  status,
  distanceKm,
  detailTo,
  today = new Date(),
  className,
}: Props) {
  const phone = listing.phones[0]
  const place = [listing.area, listing.city].filter(Boolean).join(', ')
  const subtitle = [
    listing.kinds[0] ? listing.kinds[0][0].toUpperCase() + listing.kinds[0].slice(1) : null,
    place || null,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <article
      className={cn(
        'group relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-xl border border-border bg-surface p-4 shadow-card transition-[border-color,box-shadow,transform] duration-150',
        detailTo && 'hover:border-border-strong hover:shadow-elevated',
        status === 'open' && 'border-ok-border',
        className,
      )}
    >
      <div className="grid min-w-0 gap-1.5">
        <h3 className="m-0 font-display text-[1.0625rem] font-bold leading-snug text-ink">
          {detailTo ? (
            <Link
              to={detailTo}
              className="text-ink no-underline after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-cerulean focus-visible:after:outline-offset-2"
            >
              {listing.name}
            </Link>
          ) : (
            listing.name
          )}
        </h3>

        <p className="m-0 text-sm text-muted">
          {subtitle}
          {distanceKm !== undefined && (
            <>
              {subtitle ? ' · ' : ''}
              <span className="tabular-nums font-medium text-ink-secondary">
                {distanceKm.toFixed(1)} km away
              </span>
            </>
          )}
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <StatusPill status={status} />
          <VerifiedBadge verifiedAt={listing.verifiedAt} today={today} />
        </div>

        <p className="m-0 text-[0.8125rem] text-ink-secondary">
          {listing.species.length > 0 ? listing.species.join(', ') : 'Species not listed'}
        </p>

        {listing.precision === 'area' && (
          <p className="m-0 inline-flex items-center gap-1.5 text-xs text-muted">
            <Shield size={12} className="shrink-0" aria-hidden="true" />
            <span>Only the area is shown to protect privacy.</span>
          </p>
        )}
      </div>

      <div className="relative z-10 grid justify-items-end gap-2 self-center">
        {phone && (
          <a
            href={`tel:${phone}`}
            aria-label={`Call ${listing.name}`}
            className="inline-flex h-[48px] w-[48px] items-center justify-center rounded-full bg-blue text-surface shadow-card transition-[background-color,transform] duration-150 hover:bg-blue-hover active:scale-95"
          >
            <Phone size={20} aria-hidden="true" />
          </a>
        )}
        {detailTo && (
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-blue transition-transform duration-150 group-hover:translate-x-0.5"
          >
            <span>Details</span>
            <ChevronRight size={14} />
          </span>
        )}
      </div>
    </article>
  )
}
