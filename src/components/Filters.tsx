import type { Kind } from '../domain/types'
import { AnimatedCount, SlidingPill } from './motion/primitives'
import { cn } from './ui/cn'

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

/** Scrollable kind chips with sliding active pill, open-now toggle, result count, and city selector. */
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
    <section aria-label="Filters" className="grid gap-3">
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1">
        <button
          type="button"
          aria-pressed={!kind}
          onClick={() => onKindChange(undefined)}
          className={cn(
            'relative inline-flex shrink-0 items-center justify-center min-h-[44px] rounded-full border px-4 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap',
            !kind
              ? 'border-blue-deep text-surface'
              : 'border-border bg-surface text-ink hover:border-border-strong',
          )}
        >
          {!kind && (
            <SlidingPill
              layoutId="kind-filter-pill"
              className="absolute inset-0 rounded-full bg-blue-deep"
            />
          )}
          <span className="relative z-10">All</span>
        </button>

        {KINDS.map((k) => {
          const active = kind === k.value
          return (
            <button
              key={k.value}
              type="button"
              aria-pressed={active}
              onClick={() => onKindChange(active ? undefined : k.value)}
              className={cn(
                'relative inline-flex shrink-0 items-center justify-center min-h-[44px] rounded-full border px-4 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap',
                active
                  ? 'border-blue-deep text-surface'
                  : 'border-border bg-surface text-ink hover:border-border-strong',
              )}
            >
              {active && (
                <SlidingPill
                  layoutId="kind-filter-pill"
                  className="absolute inset-0 rounded-full bg-blue-deep"
                />
              )}
              <span className="relative z-10">{k.label}</span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-surface px-3.5 py-2 shadow-card">
        {placesCount !== undefined && (
          <AnimatedCount
            value={placesCount}
            singular="place"
            plural="places"
            className="text-sm font-bold text-ink"
          />
        )}

        <div className="flex flex-wrap items-center gap-3 ml-auto">
          <button
            type="button"
            aria-pressed={openOnly}
            onClick={() => onOpenOnlyChange(!openOnly)}
            className="inline-flex min-h-[44px] items-center gap-2.5 bg-transparent px-1 text-sm font-semibold text-ink cursor-pointer"
          >
            <span>Open now only</span>
            <span
              aria-hidden="true"
              className={cn(
                'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-150',
                openOnly ? 'border-blue bg-blue' : 'border-border-strong bg-surface-subtle',
              )}
            >
              <span
                className={cn(
                  'h-4.5 w-4.5 rounded-full bg-surface shadow-card transition-transform duration-150',
                  openOnly ? 'translate-x-5' : 'translate-x-0.5',
                )}
              />
            </span>
          </button>

          <select
            aria-label="City"
            value={city ?? ''}
            onChange={(e) => onCityChange(e.target.value || undefined)}
            className="min-h-[44px] rounded-[10px] border border-border bg-bg px-3 py-2 text-sm font-medium text-ink hover:border-border-strong cursor-pointer"
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  )
}
