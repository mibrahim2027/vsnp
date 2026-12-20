import '../theme.css'
import { Check, Clock, Phone } from 'lucide-react'
import type { Listing } from '../domain/types'

type Props = {
  listing: Listing
  status: 'open' | 'closed' | 'unknown'
  distanceKm?: number
  /** Defaults to now. Passed in so tests are stable. */
  today?: Date
}

const STALE_DAYS = 180
const DAY_MS = 24 * 60 * 60 * 1000

const STATUS_TEXT = {
  open: 'Open now',
  closed: 'Closed now',
  unknown: 'Hours unknown, call first',
} as const

function verification(verifiedAt: string | null, today: Date): { text: string; warn: boolean } | null {
  if (verifiedAt === null) return { text: 'Unverified', warn: true }
  const age = (today.getTime() - new Date(verifiedAt).getTime()) / DAY_MS
  if (age > STALE_DAYS) return { text: 'Verification out of date', warn: true }
  return null
}

export function ListingCard({ listing, status, distanceKm, today = new Date() }: Props) {
  const phone = listing.phones[0]
  const note = verification(listing.verifiedAt, today)
  const place = [listing.area, listing.city].filter(Boolean).join(', ')
  const subtitle = [
    listing.kinds[0] ? listing.kinds[0][0].toUpperCase() + listing.kinds[0].slice(1) : null,
    place || null,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <article className="card">
      <div className="card__main">
        <h3 className="card__title">{listing.name}</h3>
        <p className="card__meta">
          {subtitle}
          {distanceKm !== undefined && (
            <>
              {subtitle ? ', ' : ''}
              <span>{distanceKm.toFixed(1)} km away</span>
            </>
          )}
        </p>
        <p className={`status-pill card__status card__status--${status}`}>
          <Clock size={13} aria-hidden="true" />
          <span>{STATUS_TEXT[status]}</span>
        </p>
        <p className="card__meta">
          {listing.species.length > 0 ? listing.species.join(', ') : 'Species not listed'}
        </p>
        {listing.precision === 'area' && (
          <p className="card__meta">Only the area is shown to protect privacy.</p>
        )}
      </div>

      <div className="card__aside">
        {phone && (
          <a className="card__call" href={`tel:${phone}`} aria-label={`Call ${listing.name}`}>
            <Phone size={20} aria-hidden="true" />
          </a>
        )}
        {note ? (
          <p className="card__note card__note--warn">{note.text}</p>
        ) : (
          <p className="card__verified-ok">
            <Check size={14} aria-hidden="true" />
            <span>Verified</span>
          </p>
        )}
      </div>
    </article>
  )
}
