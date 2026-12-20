import { Link } from 'react-router-dom'
import { AlertTriangle, Check, Clock, Navigation, Phone } from 'lucide-react'
import { ListingCard } from '../components/ListingCard'
import { search } from '../domain/search'
import type { Listing } from '../domain/types'

/** Emergency page: open vet CTA first, required warning sentence, and live vet options. */
export function Emergency({ listings = [] }: { listings?: Listing[] }) {
  const { hits } = search(listings, { kind: 'vet', at: new Date() })
  const openNow = hits.filter((h) => h.status === 'open').slice(0, 3)
  const mightBeOpen = hits.filter((h) => h.status === 'unknown').slice(0, 4)

  return (
    <section className="content-stack" style={{ paddingTop: '0.75rem' }}>
      <h1 className="emergency-title">Get to a vet now</h1>

      <div>
        <Link to="/find?kind=vet&open=1" className="btn btn--urgent btn--full">
          <AlertTriangle size={18} aria-hidden="true" />
          <span>Find an open vet now</span>
        </Link>
      </div>

      <p className="emergency-warning">
        Do not give food, medicine or home remedies unless a vet tells you to.
      </p>

      {openNow.length > 0 && (
        <section className="hit-list" aria-label="Open right now">
          <h2 className="section-heading">Open right now</h2>
          {openNow.map((h) => {
            const phone = h.listing.phones[0]
            return (
              <article key={h.listing.id} className="panel card--emergency-open">
                <div style={{ display: 'grid', gap: '0.25rem' }}>
                  <h3 className="card__title">{h.listing.name}</h3>
                  <p className="card__meta">
                    {[h.listing.area, h.listing.city].filter(Boolean).join(', ')}
                    {h.listing.species.length > 0 ? ` · ${h.listing.species.join(', ')}` : ''}
                  </p>
                </div>
                <div className="action-row" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
                  <p className="status-pill status-pill--open" style={{ margin: 0 }}>
                    <Clock size={13} aria-hidden="true" />
                    <span>Open now</span>
                  </p>
                  {h.listing.verifiedAt && (
                    <span className="card__verified-ok">
                      <Check size={14} aria-hidden="true" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>
                <div className="action-grid-2">
                  {phone && (
                    <a href={`tel:${phone}`} className="btn btn--primary">
                      <Phone size={16} aria-hidden="true" />
                      <span>Call</span>
                    </a>
                  )}
                  {h.listing.coords !== null && (
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${h.listing.coords.lat},${h.listing.coords.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn--secondary"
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
        <section className="hit-list" aria-label="Might be open">
          <h2 className="section-heading">Might be open. Call first</h2>
          {mightBeOpen.map((h) => (
            <ListingCard key={h.listing.id} listing={h.listing} status={h.status} />
          ))}
        </section>
      )}
    </section>
  )
}
