import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Lock, Send } from 'lucide-react'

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
    <section className="content-stack">
      <div className="hero-banner scallop-edge">
        <div className="hero-banner__top">
          <Link to="/" className="hero-banner__back" aria-label="Back to home">
            <ArrowLeft size={20} aria-hidden="true" />
          </Link>
          <span className="sample-pill">Sample data</span>
        </div>
        <h1 className="hero-banner__title">Report a problem</h1>
        <p className="hero-banner__sub">
          <Lock size={15} aria-hidden="true" />
          <span>Only our team can see this.</span>
        </p>
      </div>

      <div className="panel">
        <form onSubmit={handleSubmit} className="form-stack">
          <label className="form-field">
            <span className="form-field__label">Submission type</span>
            <select
              aria-label="Submission type"
              value={type}
              onChange={(e) => setType(parseType(e.target.value))}
              className="select-field"
            >
              <option value="report">Report a problem</option>
              <option value="correction">Suggest a correction</option>
              <option value="new">Suggest a new place</option>
            </select>
          </label>

          <label className="form-field">
            <span className="form-field__label">Details</span>
            <textarea
              aria-label="Details"
              rows={5}
              maxLength={2000}
              placeholder="Tell us what you saw, and when."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="input-field"
            />
          </label>

          <label className="form-field">
            <span className="form-field__label">Contact (optional)</span>
            <input
              aria-label="Contact (optional)"
              type="text"
              placeholder="Your WhatsApp number (optional)"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="input-field"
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
            className="honeypot-field"
          />

          {error && (
            <p role="alert" className="alert-box alert-box--error">
              {error}
            </p>
          )}

          {sent && (
            <p role="status" className="alert-box alert-box--ok">
              Sent privately to the team
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn btn--primary btn--full">
            <Send size={16} aria-hidden="true" />
            <span>{submitting ? 'Sending...' : 'Send privately'}</span>
          </button>
        </form>
      </div>
    </section>
  )
}
