import { Link } from 'react-router-dom'
import { HeartHandshake, PlusCircle } from 'lucide-react'

/** About VSNP: project aim, GFN partnership, and how volunteers can help. */
export function About() {
  return (
    <section className="content-stack">
      <h1 className="page-title">About VSNP</h1>

      <div className="panel">
        <p style={{ margin: 0 }}>
          Vet and Shelter Network of Pakistan (VSNP) helps anyone who finds an animal in need quickly reach a vet, shelter, rescuer, foster, or transporter nearby.
        </p>

        <p style={{ margin: 0 }}>
          Built by volunteers in collaboration with GFN, the directory keeps unknown hours and species clearly marked as unknown so helpful contacts are never hidden by mistake.
        </p>
      </div>

      <div className="panel">
        <h2 className="section-heading" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <HeartHandshake size={20} aria-hidden="true" />
          <span>How to help</span>
        </h2>
        <p style={{ margin: 0 }}>
          You can help keep information accurate by calling listed numbers to confirm hours, or by sharing a new clinic, shelter, or transporter with our team.
        </p>

        <div>
          <Link to="/report?type=new" className="btn btn--primary">
            <PlusCircle size={17} aria-hidden="true" />
            <span>Suggest a place</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
