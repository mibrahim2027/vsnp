import type { CSSProperties } from 'react'
import { Link, useParams } from 'react-router-dom'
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

const actionLinkStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 'var(--tap)',
  minWidth: 'var(--tap)',
  padding: '0 var(--space)',
  borderRadius: 'var(--radius)',
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--ink)',
  fontWeight: 600,
  textDecoration: 'none',
}

function verificationLabel(verifiedAt: string | null): string {
  if (!verifiedAt) return 'Unverified'
  const age = (Date.now() - new Date(verifiedAt).getTime()) / DAY_MS
  return age > STALE_DAYS ? 'Verification out of date' : `Verified ${verifiedAt}`
}

/** Listing detail page with call, WhatsApp (+923 only), directions, and facts. */
export function Listing({ listings, loading, error, onRetry }: Props) {
  const { id } = useParams()

  if (loading) return <p>Loading listing...</p>

  if (error) {
    return (
      <section style={{ display: 'grid', gap: 'var(--space)' }}>
        <p role="alert" style={{ color: 'var(--urgent)', fontWeight: 600 }}>
          Could not load listings
        </p>
        <button type="button" onClick={onRetry} style={actionLinkStyle}>
          Retry
        </button>
      </section>
    )
  }

  const listing = listings.find((l) => l.id === id)
  if (!listing) {
    return (
      <section style={{ display: 'grid', gap: 'var(--space)' }}>
        <p>Listing not found</p>
        <Link to="/" style={actionLinkStyle}>
          Back to home
        </Link>
      </section>
    )
  }

  const status = openStatus(listing.hours, new Date())
  const address = listing.address ?? (listing.area ? `${listing.area} (area only)` : listing.city)

  return (
    <article style={{ display: 'grid', gap: 'var(--space)' }}>
      <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>{listing.name}</h1>
      <p className={`card__status card__status--${status}`} style={{ margin: 0 }}>
        {STATUS_TEXT[status]}
      </p>
      <p style={{ margin: 0, color: 'var(--muted)' }}>{verificationLabel(listing.verifiedAt)}</p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {listing.phones.map((phone) => (
          <div key={phone} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <a
              href={`tel:${phone}`}
              style={{
                ...actionLinkStyle,
                background: 'var(--blue)',
                color: 'var(--surface)',
                borderColor: 'var(--blue)',
              }}
            >
              Call {phone}
            </a>
            {phone.startsWith('+923') && (
              <a
                href={`https://wa.me/${phone.slice(1)}`}
                target="_blank"
                rel="noreferrer"
                style={actionLinkStyle}
              >
                WhatsApp
              </a>
            )}
          </div>
        ))}

        {listing.coords !== null && (
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${listing.coords.lat},${listing.coords.lng}`}
            target="_blank"
            rel="noreferrer"
            style={actionLinkStyle}
          >
            Directions
          </a>
        )}
      </div>

      <dl
        style={{
          margin: 0,
          padding: 'var(--space)',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--line)',
          background: 'var(--surface)',
          display: 'grid',
          gap: '0.5rem',
        }}
      >
        <div>
          <dt style={{ fontWeight: 600 }}>Treats</dt>
          <dd style={{ margin: 0 }}>
            {listing.species.length > 0 ? listing.species.join(', ') : 'Species not listed'}
          </dd>
        </div>
        <div>
          <dt style={{ fontWeight: 600 }}>Also offers</dt>
          <dd style={{ margin: 0 }}>{listing.kinds.join(', ')}</dd>
        </div>
        <div>
          <dt style={{ fontWeight: 600 }}>Hours</dt>
          <dd style={{ margin: 0 }}>{listing.hoursRaw ?? 'Hours unknown, call first'}</dd>
        </div>
        <div>
          <dt style={{ fontWeight: 600 }}>Address</dt>
          <dd style={{ margin: 0 }}>{address}</dd>
        </div>
        {listing.website && (
          <div>
            <dt style={{ fontWeight: 600 }}>Website</dt>
            <dd style={{ margin: 0 }}>
              <a href={listing.website} target="_blank" rel="noreferrer">
                {listing.website}
              </a>
            </dd>
          </div>
        )}
        {listing.publicNote && (
          <div>
            <dt style={{ fontWeight: 600 }}>Note</dt>
            <dd style={{ margin: 0 }}>{listing.publicNote}</dd>
          </div>
        )}
      </dl>

      <p style={{ margin: 0, fontSize: '0.875rem' }}>
        <Link
          to={`/report?type=report&listing=${listing.id}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: 'var(--tap)',
            color: 'var(--blue)',
            fontWeight: 600,
          }}
        >
          Report a problem with this listing
        </Link>
      </p>
    </article>
  )
}
