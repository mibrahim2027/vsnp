import '../theme.css'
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
  return (
    <article className="card">
      <h3>{listing.name}</h3>
      <p className="card__meta">{place}</p>
      {distanceKm !== undefined && <p className="card__meta">{distanceKm.toFixed(1)} km away</p>}
      <p className={`card__status card__status--${status}`}>{STATUS_TEXT[status]}</p>
      <p className="card__meta">
        {listing.species.length > 0 ? listing.species.join(', ') : 'Species not listed'}
      </p>
      {note && <p className="card__note card__note--warn">{note.text}</p>}
      {phone && (
        <a className="card__call" href={`tel:${phone}`}>
          Call {listing.name}
        </a>
      )}
    </article>
  )
}
