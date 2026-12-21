import { AlertCircle, CheckCircle2, Clock, PhoneCall } from 'lucide-react'
import { cn } from './cn'

export type OpenState = 'open' | 'closed' | 'unknown'

const STALE_DAYS = 180
const DAY_MS = 24 * 60 * 60 * 1000

const STATUS_META: Record<OpenState, { label: string; classes: string }> = {
  open: {
    label: 'Open now',
    classes: 'bg-ok-soft text-ok border-ok-border',
  },
  closed: {
    label: 'Closed now',
    classes: 'bg-urgent-soft text-urgent border-urgent-border',
  },
  unknown: {
    label: 'Hours unknown, call first',
    classes: 'bg-warn-soft text-warn border-warn-border',
  },
}

/** Accessible status pill combining text, icon, and tinted surface (never color alone). */
export function StatusPill({ status, className }: { status: OpenState; className?: string }) {
  const meta = STATUS_META[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.8125rem] font-semibold leading-none whitespace-nowrap',
        meta.classes,
        className,
      )}
    >
      {status === 'open' && (
        <span className="h-2 w-2 rounded-full bg-ok calm-pulse shrink-0" aria-hidden="true" />
      )}
      {status === 'closed' && <Clock size={13} className="shrink-0" aria-hidden="true" />}
      {status === 'unknown' && <PhoneCall size={13} className="shrink-0" aria-hidden="true" />}
      <span>{meta.label}</span>
    </span>
  )
}

export function getVerificationState(
  verifiedAt: string | null,
  today: Date = new Date(),
): { ok: boolean; text: string } {
  if (!verifiedAt) return { ok: false, text: 'Unverified' }
  const parsed = new Date(verifiedAt).getTime()
  if (Number.isNaN(parsed)) return { ok: false, text: 'Unverified' }
  const ageDays = (today.getTime() - parsed) / DAY_MS
  if (ageDays > STALE_DAYS) return { ok: false, text: 'Verification out of date' }
  return { ok: true, text: `Verified ${verifiedAt}` }
}

/** Displays verification status and flags stale (>180 days) or missing checks. */
export function VerifiedBadge({
  verifiedAt,
  today = new Date(),
  showDate = false,
  className,
}: {
  verifiedAt: string | null
  today?: Date
  showDate?: boolean
  className?: string
}) {
  const state = getVerificationState(verifiedAt, today)
  const label = state.ok ? (showDate ? state.text : 'Verified') : state.text

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-[0.8125rem] font-semibold tabular-nums whitespace-nowrap',
        state.ok ? 'text-ok' : 'text-muted',
        className,
      )}
    >
      {state.ok ? (
        <CheckCircle2 size={14} className="shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  )
}
