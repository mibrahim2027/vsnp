import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Flag,
  Globe,
  MapPin,
  MessageCircle,
  Navigation,
  PawPrint,
  Phone,
  Shield,
} from 'lucide-react'
import { StatusPill, VerifiedBadge } from '../components/ui/Badge'
import { Button, buttonVariants } from '../components/ui/Button'
import { cn } from '../components/ui/cn'
import { openStatus } from '../domain/hours'
import type { Listing as ListingType } from '../domain/types'

type Props = {
  listings: ListingType[]
  loading: boolean
  error: string | null
  onRetry: () => void
}

/** Listing detail page with Call, Copy phone, WhatsApp, Directions, and structured facts table. */
export function Listing({ listings, loading, error, onRetry }: Props) {
  const { id } = useParams()
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null)

  if (loading) {
    return (
      <div className="mx-auto grid max-w-2xl gap-4">
        <p className="m-0 text-sm font-medium text-muted">Loading listing...</p>
        <div className="h-44 rounded-2xl border border-border bg-surface animate-pulse" aria-hidden="true" />
      </div>
    )
  }

  if (error) {
    return (
      <section className="mx-auto grid max-w-lg gap-4 rounded-2xl border border-border bg-surface p-6 shadow-card">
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

  const listing = listings.find((l) => l.id === id)
  if (!listing) {
    return (
      <section className="mx-auto grid max-w-lg gap-4 rounded-2xl border border-border bg-surface p-6 shadow-card">
        <p className="m-0 text-base font-medium text-ink">Listing not found</p>
        <div>
          <Button asChild variant="secondary">
            <Link to="/">Back to home</Link>
          </Button>
        </div>
      </section>
    )
  }

  const status = openStatus(listing.hours, new Date())
  const address = listing.address ?? (listing.area ? `${listing.area} (area only)` : listing.city)
  const place = [listing.area, listing.city].filter(Boolean).join(', ')
  const primaryPhone = listing.phones[0]

  async function copyPhone(phone: string) {
    try {
      await navigator.clipboard?.writeText(phone)
      setCopiedPhone(phone)
      window.setTimeout(() => setCopiedPhone((cur) => (cur === phone ? null : cur)), 2000)
    } catch {
      // Clipboard unavailable in restricted browser contexts.
    }
  }

  const hasWhatsApp = Boolean(primaryPhone?.startsWith('+923'))
  const hasDirections = listing.coords !== null

  return (
    <article className="mx-auto grid max-w-2xl gap-5">
      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card md:p-6">
        <Link
          to="/find"
          className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-semibold text-blue no-underline hover:underline justify-self-start"
          aria-label="Back to results"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to results</span>
        </Link>

        <div className="grid gap-1.5">
          <h1 className="m-0 font-display text-[clamp(1.5rem,4vw,2rem)] font-bold leading-tight text-ink">
            {listing.name}
          </h1>
          <p className="m-0 text-sm text-muted">
            {listing.kinds.join(', ')} in {place}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <StatusPill status={status} />
          <VerifiedBadge verifiedAt={listing.verifiedAt} showDate />
        </div>

        {primaryPhone && (
          <div className="grid gap-2.5 pt-2">
            <div className="flex gap-2">
              <a
                href={`tel:${primaryPhone}`}
                className={cn(
                  buttonVariants({ variant: 'primary', size: 'lg' }),
                  'flex-1 tabular-nums',
                )}
              >
                <Phone size={18} aria-hidden="true" />
                <span>Call {primaryPhone}</span>
              </a>
              <Button
                type="button"
                variant="outline"
                size="lg"
                aria-label={`Copy ${primaryPhone}`}
                onClick={() => copyPhone(primaryPhone)}
                className="px-4 shrink-0"
              >
                {copiedPhone === primaryPhone ? (
                  <>
                    <Check size={17} className="text-ok" aria-hidden="true" />
                    <span className="text-ok">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={17} aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </Button>
            </div>

            {listing.phones.slice(1).map((phone) => (
              <a
                key={phone}
                href={`tel:${phone}`}
                className={cn(
                  buttonVariants({ variant: 'secondary', fullWidth: true }),
                  'tabular-nums',
                )}
              >
                <Phone size={17} aria-hidden="true" />
                <span>Call {phone}</span>
              </a>
            ))}
          </div>
        )}

        {(hasWhatsApp || hasDirections) && (
          <div className={cn('grid gap-2.5', hasWhatsApp && hasDirections ? 'grid-cols-2' : 'grid-cols-1')}>
            {hasWhatsApp && primaryPhone && (
              <a
                href={`https://wa.me/${primaryPhone.slice(1)}`}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: 'secondary' })}
              >
                <MessageCircle size={17} aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            )}

            {hasDirections && listing.coords !== null && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${listing.coords.lat},${listing.coords.lng}`}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: 'outline' })}
              >
                <Navigation size={17} aria-hidden="true" />
                <span>Directions</span>
              </a>
            )}
          </div>
        )}
      </div>

      <dl className="m-0 grid divide-y divide-border/70 rounded-2xl border border-border bg-surface px-5 shadow-card">
        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-baseline gap-3 py-3.5">
          <dt className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted">
            <PawPrint size={14} aria-hidden="true" />
            <span>Treats</span>
          </dt>
          <dd className="m-0 text-sm font-medium text-ink">
            {listing.species.length > 0 ? listing.species.join(', ') : 'Species not listed'}
          </dd>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-baseline gap-3 py-3.5">
          <dt className="text-sm font-semibold text-muted">Also offers</dt>
          <dd className="m-0 text-sm font-medium text-ink">{listing.kinds.join(', ')}</dd>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-baseline gap-3 py-3.5">
          <dt className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted">
            <Clock size={14} aria-hidden="true" />
            <span>Hours</span>
          </dt>
          <dd className="m-0 text-sm font-medium text-ink">
            {listing.hoursRaw ?? 'Hours unknown, call first'}
          </dd>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-baseline gap-3 py-3.5">
          <dt className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted">
            {listing.precision === 'area' ? (
              <Shield size={14} aria-hidden="true" />
            ) : (
              <MapPin size={14} aria-hidden="true" />
            )}
            <span>Address</span>
          </dt>
          <dd className="m-0 text-sm font-medium text-ink">{address}</dd>
        </div>

        {listing.website && (
          <div className="grid grid-cols-[110px_minmax(0,1fr)] items-baseline gap-3 py-3.5">
            <dt className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted">
              <Globe size={14} aria-hidden="true" />
              <span>Website</span>
            </dt>
            <dd className="m-0 text-sm font-medium break-all">
              <a href={listing.website} target="_blank" rel="noreferrer" className="text-blue hover:underline">
                {listing.website}
              </a>
            </dd>
          </div>
        )}

        {listing.publicNote && (
          <div className="grid grid-cols-[110px_minmax(0,1fr)] items-baseline gap-3 py-3.5">
            <dt className="text-sm font-semibold text-muted">Note</dt>
            <dd className="m-0 text-sm font-medium text-ink-secondary leading-relaxed">
              {listing.publicNote}
            </dd>
          </div>
        )}
      </dl>

      <Link
        to={`/report?type=report&listing=${listing.id}`}
        className={buttonVariants({ variant: 'ghost', fullWidth: true })}
      >
        <Flag size={16} aria-hidden="true" />
        <span>Report a problem with this listing</span>
      </Link>
    </article>
  )
}
