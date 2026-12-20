import { Link } from 'react-router-dom'

/** About VSNP: project aim, GFN partnership, and how volunteers can help. */
export function About() {
  return (
    <section style={{ display: 'grid', gap: 'var(--space)' }}>
      <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        About VSNP
      </h1>

      <p style={{ margin: 0 }}>
        Vet and Shelter Network of Pakistan (VSNP) helps anyone who finds an animal in need quickly reach a vet, shelter, rescuer, foster, or transporter nearby.
      </p>

      <p style={{ margin: 0 }}>
        Built by volunteers in collaboration with GFN, the directory keeps unknown hours and species clearly marked as unknown so helpful contacts are never hidden by mistake.
      </p>

      <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.125rem' }}>
        How to help
      </h2>
      <p style={{ margin: 0 }}>
        You can help keep information accurate by calling listed numbers to confirm hours, or by sharing a new clinic, shelter, or transporter with our team.
      </p>

      <div>
        <Link
          to="/report?type=new"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 'var(--tap)',
            padding: '0 var(--space)',
            borderRadius: 'var(--radius)',
            background: 'var(--blue)',
            color: 'var(--surface)',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          Suggest a place
        </Link>
      </div>
    </section>
  )
}
