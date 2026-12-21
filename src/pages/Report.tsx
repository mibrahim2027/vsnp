import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft, CheckCircle2, Lock, Send } from 'lucide-react'
import { Button } from '../components/ui/Button'

export type SubmissionType = 'new' | 'correction' | 'report'

export type SubmissionInput = {
  type: SubmissionType
  listingId?: string | null
  body: string
  contact?: string
  website?: string
}

export type SubmitResult = { ok: true; blocked?: boolean } | { ok: false; error: string }

function parseType(raw: string | null): SubmissionType {
  if (raw === 'new' || raw === 'correction' || raw === 'report') return raw
  return 'report'
}

/** Private report, correction, and new-listing suggestion form. */
export function Report({ onSubmit }: { onSubmit: (input: SubmissionInput) => Promise<SubmitResult> }) {
  const [params] = useSearchParams()
  const listingId = params.get('listing')

  const [type, setType] = useState<SubmissionType>(() => parseType(params.get('type')))
  const [body, setBody] = useState('')
  const [contact, setContact] = useState('')
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSent(false)

    if (!body.trim()) {
      setError('Please write a message before sending.')
      return
    }

    setSubmitting(true)
    const result = await onSubmit({
      type,
      listingId,
      body,
      contact,
      website,
    })
    setSubmitting(false)

    if (result.ok) {
      setSent(true)
      setBody('')
      setContact('')
      setWebsite('')
      return
    }

    setError(result.error)
  }

  return (
    <section className="mx-auto grid max-w-2xl gap-5">
      <div className="grid gap-1.5">
        <Link
          to="/"
          className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-semibold text-blue no-underline hover:underline justify-self-start"
          aria-label="Back to home"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back</span>
        </Link>
        <h1 className="m-0 font-display text-[clamp(1.6rem,3.5vw,2.1rem)] font-bold leading-tight text-ink">
          Report a problem
        </h1>
        <p className="m-0 inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary">
          <Lock size={15} className="text-blue shrink-0" aria-hidden="true" />
          <span>Only our team can see this.</span>
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 shadow-card md:p-6">
        <form onSubmit={handleSubmit} className="relative grid gap-4">
          <label className="grid gap-1.5">
            <span className="text-sm font-semibold text-ink">Submission type</span>
            <select
              aria-label="Submission type"
              value={type}
              onChange={(e) => setType(parseType(e.target.value))}
              className="min-h-[44px] w-full rounded-[10px] border border-border bg-bg px-3.5 py-2 text-[0.9375rem] font-medium text-ink hover:border-border-strong"
            >
              <option value="report">Report a problem</option>
              <option value="correction">Suggest a correction</option>
              <option value="new">Suggest a new place</option>
            </select>
          </label>

          <label className="grid gap-1.5">
            <span className="text-sm font-semibold text-ink">Details</span>
            <textarea
              aria-label="Details"
              rows={5}
              maxLength={2000}
              placeholder="Tell us what you saw, and when."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-[10px] border border-border bg-bg px-3.5 py-2.5 text-[0.9375rem] text-ink placeholder:text-muted hover:border-border-strong resize-y"
            />
          </label>

          <label className="grid gap-1.5">
            <span className="text-sm font-semibold text-ink">Contact (optional)</span>
            <input
              aria-label="Contact (optional)"
              type="text"
              placeholder="Your WhatsApp number (optional)"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="min-h-[44px] w-full rounded-[10px] border border-border bg-bg px-3.5 py-2 text-[0.9375rem] text-ink placeholder:text-muted hover:border-border-strong"
            />
          </label>

          <input
            aria-label="Website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="absolute -left-[9999px] h-px w-px"
          />

          {error && (
            <p
              role="alert"
              className="m-0 inline-flex items-center gap-2 rounded-[10px] border border-urgent-border bg-urgent-soft px-3.5 py-2.5 text-sm font-semibold text-urgent"
            >
              <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          {sent && (
            <p
              role="status"
              className="m-0 inline-flex items-center gap-2 rounded-[10px] border border-ok-border bg-ok-soft px-3.5 py-2.5 text-sm font-semibold text-ok"
            >
              <CheckCircle2 size={16} className="shrink-0" aria-hidden="true" />
              <span>Sent privately to the team</span>
            </p>
          )}

          <Button type="submit" disabled={submitting} size="lg" fullWidth>
            <Send size={16} aria-hidden="true" />
            <span>{submitting ? 'Sending...' : 'Send privately'}</span>
          </Button>
        </form>
      </div>
    </section>
  )
}
