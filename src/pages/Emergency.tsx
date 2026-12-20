import { Link } from 'react-router-dom'

/** Emergency page: directs to an open vet first; no home-treatment instructions. */
export function Emergency() {
  return (
    <section style={{ display: 'grid', gap: 'var(--space)' }}>
      <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        Animal emergency
      </h1>

      <Link
        to="/find?kind=vet&open=1"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'var(--tap)',
          padding: '0 var(--space)',
          borderRadius: 'var(--radius)',
          background: 'var(--urgent)',
          color: 'var(--surface)',
          fontWeight: 600,
          textDecoration: 'none',
        }}
      >
        Find an open vet now
      </Link>

      <p style={{ margin: 0, fontWeight: 600 }}>
        Do not give food, medicine or home remedies unless a vet tells you to.
      </p>

      <p style={{ margin: 0, color: 'var(--muted)' }}>
        Call the nearest clinic first to confirm they can take the animal right away. Additional first-aid guidance will only be added after a named veterinarian reviews it.
      </p>
    </section>
  )
}
