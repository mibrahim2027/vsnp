import type { Kind } from '../domain/types'

const KINDS: { value: Kind; label: string }[] = [
  { value: 'vet', label: 'Vet' },
  { value: 'shelter', label: 'Shelter' },
  { value: 'rescuer', label: 'Rescuer' },
  { value: 'foster', label: 'Foster' },
  { value: 'transporter', label: 'Transporter' },
  { value: 'wildlife', label: 'Wildlife' },
  { value: 'boarding', label: 'Boarding' },
  { value: 'supplies', label: 'Supplies' },
]

type Props = {
  kind?: Kind
  openOnly: boolean
  city?: string
  cities: string[]
  placesCount?: number
  onKindChange: (kind?: Kind) => void
  onOpenOnlyChange: (openOnly: boolean) => void
  onCityChange: (city?: string) => void
}

/** Filter chips, open-now toggle switch, and city selector. */
export function Filters({
  kind,
  openOnly,
  city,
  cities,
  placesCount,
  onKindChange,
  onOpenOnlyChange,
  onCityChange,
}: Props) {
  return (
    <section aria-label="Filters" className="filters-bar">
      <div className="chip-row">
        <button type="button" aria-pressed={!kind} className={`chip ${!kind ? 'chip--active' : ''}`} onClick={() => onKindChange(undefined)}>
          All
        </button>
        {KINDS.map((k) => {
          const active = kind === k.value
          return (
            <button
              key={k.value}
              type="button"
              aria-pressed={active}
              className={`chip ${active ? 'chip--active' : ''}`}
              onClick={() => onKindChange(active ? undefined : k.value)}
            >
              {k.label}
            </button>
          )
        })}
      </div>

      <div className="filter-controls">
        {placesCount !== undefined && (
          <span className="places-count">
            {placesCount} {placesCount === 1 ? 'place' : 'places'}
          </span>
        )}

        <button
          type="button"
          aria-pressed={openOnly}
          className="toggle-btn"
          onClick={() => onOpenOnlyChange(!openOnly)}
        >
          <span>Open now only</span>
          <span className="toggle-switch" aria-hidden="true" />
        </button>

        <select
          aria-label="City"
          value={city ?? ''}
          onChange={(e) => onCityChange(e.target.value || undefined)}
          className="select-field"
        >
          <option value="">All cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </section>
  )
}
