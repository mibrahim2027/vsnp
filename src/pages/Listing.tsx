import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Clock, Flag, MessageCircle, Navigation, Phone } from 'lucide-react'
import { openStatus } from '../domain/hours'
import type { Listing as ListingType } from '../domain/types'

type Props = {
  listings: ListingType[]
  loading: boolean
  error: string | null
  onRetry: () => void
}

const STALE_DAYS = 180
const DAY_MS = 24 * 60 * 60 * 1000

const STATUS_TEXT = {
  open: 'Open now',
  closed: 'Closed now',
  unknown: 'Hours unknown, call first',
} as const

function verificationLabel(verifiedAt: string | null): { text: string; ok: boolean } {
  if (!verifiedAt) return { text: 'Unverified', ok: false }
  const age = (Date.now() - new Date(verifiedAt).getTime()) / DAY_MS
  return age > STALE_DAYS
    ? { text: 'Verification out of date', ok: false }
    : { text: `Verified ${verifiedAt}`, ok: true }
}

/** Listing detail page with cobalt banner, call/WhatsApp/Directions, and facts table. */
export function Listing({ listings, loading, error, onRetry }: Props) {
  const { id } = useParams()

  if (loading) return <p className="page-subtitle">Loading listing...</p>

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

  const listing = listings.find((l) => l.id === id)
  if (!listing) {
    return (
      <section className="panel">
        <p className="page-subtitle">Listing not found</p>
        <div>
          <Link to="/" className="btn btn--secondary">
            Back to home
          </Link>
        </div>
      </section>
    )
  }

  const status = openStatus(listing.hours, new Date())
  const verified = verificationLabel(listing.verifiedAt)
  const address = listing.address ?? (listing.area ? `${listing.area} (area only)` : listing.city)
  const place = [listing.area, listing.city].filter(Boolean).join(', ')
  const primaryPhone = listing.phones[0]

  return (
    <article className="detail-stack">
      <div className="hero-banner scallop-edge">
        <div className="hero-banner__top">
          <Link to="/find" className="hero-banner__back" aria-label="Back to results">
            <ArrowLeft size={20} aria-hidden="true" />
          </Link>
          <span className="sample-pill">Sample data</span>
        </div>
        <h1 className="hero-banner__title">{listing.name}</h1>
        <p className="hero-banner__sub">
          {listing.kinds.join(', ')} in {place}
        </p>
      </div>

      <div className="action-row" style={{ alignItems: 'center' }}>
        <p className={`status-pill card__status card__status--${status}`} style={{ margin: 0 }}>
          <Clock size={13} aria-hidden="true" />
          <span>{STATUS_TEXT[status]}</span>
        </p>
        <p className={verified.ok ? 'card__verified-ok' : 'card__note--warn'} style={{ margin: 0 }}>
          {verified.ok && <Check size={14} aria-hidden="true" />}
          <span>{verified.text}</span>
        </p>
      </div>

      {primaryPhone && (
        <a href={`tel:${primaryPhone}`} className="btn btn--primary btn--full">
          <Phone size={17} aria-hidden="true" />
          <span>Call {primaryPhone}</span>
        </a>
      )}

      {listing.phones.slice(1).map((phone) => (
        <a key={phone} href={`tel:${phone}`} className="btn btn--primary btn--full">
          <Phone size={17} aria-hidden="true" />
          <span>Call {phone}</span>
        </a>
      ))}

      <div className="action-grid-2">
        {primaryPhone?.startsWith('+923') && (
          <a
            href={`https://wa.me/${primaryPhone.slice(1)}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn--secondary"
          >
            <MessageCircle size={17} aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        )}

        {listing.coords !== null && (
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${listing.coords.lat},${listing.coords.lng}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn--secondary"
          >
            <Navigation size={17} aria-hidden="true" />
            <span>Directions</span>
          </a>
        )}
      </div>

      <dl className="facts-list">
        <div className="facts-row">
          <dt>Treats</dt>
          <dd>{listing.species.length > 0 ? listing.species.join(', ') : 'Species not listed'}</dd>
        </div>
        <div className="facts-row">
          <dt>Also offers</dt>
          <dd>{listing.kinds.join(', ')}</dd>
        </div>
        <div className="facts-row">
          <dt>Hours</dt>
          <dd>{listing.hoursRaw ?? 'Hours unknown, call first'}</dd>
        </div>
        <div className="facts-row">
          <dt>Address</dt>
          <dd>{address}</dd>
        </div>
        {listing.website && (
          <div className="facts-row">
            <dt>Website</dt>
            <dd>
              <a href={listing.website} target="_blank" rel="noreferrer">
                {listing.website}
              </a>
            </dd>
          </div>
        )}
        {listing.publicNote && (
          <div className="facts-row">
            <dt>Note</dt>
            <dd>{listing.publicNote}</dd>
          </div>
        )}
      </dl>

      <div>
        <Link to={`/report?type=report&listing=${listing.id}`} className="btn btn--ghost btn--full">
          <Flag size={16} aria-hidden="true" />
          <span>Report a problem with this listing</span>
        </Link>
      </div>
    </article>
  )
}
