import type { CSSProperties } from 'react'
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
  onKindChange: (kind?: Kind) => void
  onOpenOnlyChange: (openOnly: boolean) => void
  onCityChange: (city?: string) => void
}

const chipStyle = (active: boolean): CSSProperties => ({
  minHeight: 'var(--tap)',
  minWidth: 'var(--tap)',
  padding: '0 var(--space)',
  borderRadius: 'var(--radius)',
  border: '1px solid var(--line)',
  background: active ? 'var(--blue)' : 'var(--surface)',
  color: active ? 'var(--surface)' : 'var(--ink)',
  fontFamily: 'var(--font-body)',
  fontWeight: 600,
  cursor: 'pointer',
})

/** Filter controls for kind, open-now toggle, and city selection. */
export function Filters({ kind, openOnly, city, cities, onKindChange, onOpenOnlyChange, onCityChange }: Props) {
  return (
    <section aria-label="Filters" style={{ display: 'grid', gap: 'var(--space)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <button type="button" aria-pressed={!kind} style={chipStyle(!kind)} onClick={() => onKindChange(undefined)}>
          All
        </button>
        {KINDS.map((k) => {
          const active = kind === k.value
          return (
            <button
              key={k.value}
              type="button"
              aria-pressed={active}
              style={chipStyle(active)}
              onClick={() => onKindChange(active ? undefined : k.value)}
            >
              {k.label}
            </button>
          )
        })}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
        <button
          type="button"
          aria-pressed={openOnly}
          style={chipStyle(openOnly)}
          onClick={() => onOpenOnlyChange(!openOnly)}
        >
          Open now only
        </button>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>City</span>
          <select
            aria-label="City"
            value={city ?? ''}
            onChange={(e) => onCityChange(e.target.value || undefined)}
            style={{
              minHeight: 'var(--tap)',
              padding: '0 var(--space)',
              borderRadius: 'var(--radius)',
              border: '1px solid var(--line)',
              background: 'var(--surface)',
              color: 'var(--ink)',
              fontFamily: 'var(--font-body)',
            }}
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  )
}
