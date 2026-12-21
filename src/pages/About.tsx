import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, HeartHandshake, PlusCircle, Shield } from 'lucide-react'
import { Button } from '../components/ui/Button'

const PRINCIPLES = [
  {
    icon: Clock,
    title: 'Unknown stays unknown',
    body: 'Blank hours or species are marked as unknown so helpful clinics and rescuers are never hidden by mistake.',
  },
  {
    icon: CheckCircle2,
    title: 'Verified dates, never crowd scores',
    body: 'Each entry shows when a volunteer last confirmed details instead of unreliable popularity scores.',
  },
  {
    icon: Shield,
    title: 'Privacy for home helpers',
    body: 'Individual rescuers, fosters, and boarding helpers share their general area only and publish only with consent.',
  },
]

/** About VSNP: project aim, GFN partnership, honesty commitments, and how volunteers can help. */
export function About() {
  return (
    <section className="mx-auto grid max-w-3xl gap-6">
      <header className="grid gap-2">
        <h1 className="m-0 font-display text-[clamp(1.6rem,3.5vw,2.1rem)] font-bold leading-tight text-ink">
          About VSNP
        </h1>
        <p className="m-0 max-w-[65ch] text-base leading-relaxed text-ink-secondary">
          Vet and Shelter Network of Pakistan (VSNP) helps anyone who finds an animal in need quickly reach a vet, shelter, rescuer, foster, or transporter nearby.
        </p>
      </header>

      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card md:p-6">
        <p className="m-0 max-w-[65ch] text-[0.95rem] leading-relaxed text-ink-secondary">
          Built by volunteers in collaboration with GFN, the directory keeps unknown hours and species clearly marked as unknown so helpful contacts are never hidden by mistake.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {PRINCIPLES.map((item) => {
          const Icon = item.icon
          return (
            <article
              key={item.title}
              className="grid content-start gap-2 rounded-xl border border-border bg-surface p-4 shadow-card"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-blue-soft text-blue">
                <Icon size={18} aria-hidden="true" />
              </span>
              <h2 className="m-0 font-display text-base font-bold text-ink">{item.title}</h2>
              <p className="m-0 text-sm leading-relaxed text-muted">{item.body}</p>
            </article>
          )
        })}
      </div>

      <div className="grid gap-4 rounded-2xl border border-border-warm bg-surface-warm p-5 shadow-card md:p-6">
        <div className="grid gap-1.5">
          <h2 className="m-0 flex items-center gap-2 font-display text-xl font-bold text-ink">
            <HeartHandshake size={20} className="text-blue" aria-hidden="true" />
            <span>How to help</span>
          </h2>
          <p className="m-0 max-w-[65ch] text-[0.95rem] leading-relaxed text-ink-secondary">
            You can help keep information accurate by calling listed numbers to confirm hours, or by sharing a new clinic, shelter, or transporter with our team.
          </p>
        </div>

        <div>
          <Button asChild>
            <Link to="/report?type=new">
              <PlusCircle size={17} aria-hidden="true" />
              <span>Suggest a place</span>
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
