import { useState, type CSSProperties, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'

export type SubmissionType = 'new' | 'correction' | 'report'

export type SubmissionInput = {
  type: SubmissionType
  listingId?: string | null
  body: string
  contact?: string
  website?: string
}

export type SubmitResult = { ok: true; blocked?: boolean } | { ok: false; error: string }

const fieldStyle: CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  minHeight: 'var(--tap)',
  padding: 'var(--space)',
  borderRadius: 'var(--radius)',
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--ink)',
  fontFamily: 'var(--font-body)',
  fontSize: '1rem',
}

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
    <section style={{ display: 'grid', gap: 'var(--space)' }}>
      <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        Report a problem or suggest a place
      </h1>
      <p style={{ margin: 0, color: 'var(--muted)' }}>
        Only our team can see this. Reports and suggestions are private and are never shown publicly.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--space)', position: 'relative' }}>
        <label style={{ display: 'grid', gap: '0.25rem' }}>
          <span style={{ fontWeight: 600 }}>Submission type</span>
          <select
            aria-label="Submission type"
            value={type}
            onChange={(e) => setType(parseType(e.target.value))}
            style={fieldStyle}
          >
            <option value="report">Report a problem</option>
            <option value="correction">Suggest a correction</option>
            <option value="new">Suggest a new place</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: '0.25rem' }}>
          <span style={{ fontWeight: 600 }}>Details</span>
          <textarea
            aria-label="Details"
            rows={5}
            maxLength={2000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            style={fieldStyle}
          />
        </label>

        <label style={{ display: 'grid', gap: '0.25rem' }}>
          <span style={{ fontWeight: 600 }}>Contact (optional)</span>
          <input
            aria-label="Contact (optional)"
            type="text"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            style={fieldStyle}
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
          style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px' }}
        />

        {error && (
          <p role="alert" style={{ margin: 0, color: 'var(--urgent)', fontWeight: 600 }}>
            {error}
          </p>
        )}

        {sent && (
          <p role="status" style={{ margin: 0, color: 'var(--ok)', fontWeight: 600 }}>
            Sent privately to the team
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          style={{
            minHeight: 'var(--tap)',
            minWidth: 'var(--tap)',
            padding: '0 var(--space)',
            borderRadius: 'var(--radius)',
            border: 'none',
            background: 'var(--blue)',
            color: 'var(--surface)',
            fontFamily: 'var(--font-body)',
            fontWeight: 600,
            fontSize: '1rem',
            cursor: 'pointer',
            justifySelf: 'start',
          }}
        >
          {submitting ? 'Sending...' : 'Send privately'}
        </button>
      </form>
    </section>
  )
}
