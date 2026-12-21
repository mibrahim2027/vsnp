import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  PlusCircle,
  Search,
  Shield,
} from 'lucide-react'
import { AnimalFace, CeramicLatticeBg } from '../components/AnimalIcons'
import { ScrollReveal } from '../components/motion/primitives'
import { motionTokens, springs } from '../components/motion/tokens'
import { Button, buttonVariants } from '../components/ui/Button'
import { cn } from '../components/ui/cn'
import type { Species } from '../domain/types'

const ANIMALS: { species: Species; face: Species | 'rat'; label: string }[] = [
  { species: 'dog', face: 'dog', label: 'Dog' },
  { species: 'cat', face: 'cat', label: 'Cat' },
  { species: 'bird', face: 'bird', label: 'Bird' },
  { species: 'donkey', face: 'donkey', label: 'Donkey' },
  { species: 'rabbit', face: 'rabbit', label: 'Rabbit' },
  { species: 'other', face: 'rat', label: 'Rat' },
]

const DEFAULT_CITIES = ['Islamabad', 'Karachi', 'Lahore']

const HOW_IT_WORKS = [
  {
    step: '1',
    icon: Search,
    title: 'Pick the animal',
    body: 'Start with the animal in front of you so we prioritize vets and rescuers who handle that species.',
  },
  {
    step: '2',
    icon: MapPin,
    title: 'Share area or pick a city',
    body: 'Your location stays on your device. If GPS is slow or off, pick a city in one tap.',
  },
  {
    step: '3',
    icon: Phone,
    title: 'Call directly',
    body: 'Open options rank first with one-tap calling, WhatsApp links, and honest hours notes.',
  },
]

const TRUST_PILLARS = [
  {
    icon: Clock,
    title: 'Unknown stays unknown',
    body: 'Blank hours or species never turn into "closed." We say call first so real help stays visible.',
  },
  {
    icon: CheckCircle2,
    title: 'Verified dates, never crowd scores',
    body: 'Every listing shows when a volunteer last checked it rather than misleading popularity scores.',
  },
  {
    icon: Shield,
    title: 'Privacy-safe home areas',
    body: 'Home-based rescuers, fosters, and boarding helpers share their general area only with consent.',
  },
]

/** Action-first dual-register landing page: 3-tap triage above the fold, calm editorial context below. */
export function Home({ cities }: { cities: string[] }) {
  const navigate = useNavigate()
  const pickerRef = useRef<HTMLElement | null>(null)
  const [selectedSpecies, setSelectedSpecies] = useState<Species | null>(null)
  const [locating, setLocating] = useState(false)
  const [locationDenied, setLocationDenied] = useState(false)
  const [detectedCoords, setDetectedCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [customLocation, setCustomLocation] = useState('')
  const cityChoices = cities.length > 0 ? cities : DEFAULT_CITIES

  function scrollPickerIntoView() {
    window.setTimeout(() => {
      pickerRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
    }, 50)
  }

  function chooseAnimal(species: Species) {
    setSelectedSpecies(species)
    scrollPickerIntoView()

    if (detectedCoords) {
      setLocationDenied(false)
      setLocating(false)
      return
    }

    setLocationDenied(false)
    if (typeof navigator !== 'undefined' && navigator.geolocation?.getCurrentPosition) {
      setLocating(true)
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocating(false)
          setLocationDenied(false)
          setDetectedCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        },
        () => {
          setLocating(false)
          setLocationDenied(true)
        },
      )
    } else {
      setLocating(false)
      setLocationDenied(true)
    }
  }

  function useDetectedLocation() {
    if (!selectedSpecies || !detectedCoords) return
    navigate(`/find?species=${selectedSpecies}&lat=${detectedCoords.lat}&lng=${detectedCoords.lng}`)
  }

  function chooseCity(city: string) {
    if (!selectedSpecies) return
    navigate(`/find?species=${selectedSpecies}&city=${encodeURIComponent(city)}`)
  }

  function submitCustomLocation(e: FormEvent) {
    e.preventDefault()
    const trimmed = customLocation.trim()
    if (!selectedSpecies || !trimmed) return
    navigate(`/find?species=${selectedSpecies}&city=${encodeURIComponent(trimmed)}`)
  }

  return (
    <div className="grid gap-10 md:gap-14">
      <section className="relative overflow-hidden hero-backdrop text-surface">
        <CeramicLatticeBg />

        <div className="relative z-10 mx-auto grid max-w-[76rem] items-center gap-6 px-4 py-6 md:px-6 md:py-10 lg:grid-cols-12 lg:gap-10 lg:py-14">
          <div className="grid gap-4 lg:col-span-7">
            <h1 className="m-0 font-display text-[clamp(1.85rem,4.5vw,2.85rem)] font-bold leading-[1.08] tracking-tight text-surface">
              Found an animal that needs help?
            </h1>
            <p className="m-0 max-w-[50ch] text-[0.95rem] leading-relaxed text-surface/90 md:text-[1.0625rem]">
              Ranked vets, rescuers, transporters, and shelters across Pakistan — with honest hours and one-tap calling.
            </p>

            <div className="hidden flex-wrap items-center gap-2 pt-1 md:flex" aria-label="Quick city links">
              <span className="text-xs font-semibold uppercase tracking-wider text-surface/75 mr-1">
                Browse city:
              </span>
              {cityChoices.map((city) => (
                <Link
                  key={city}
                  to={`/find?city=${encodeURIComponent(city)}`}
                  className="inline-flex min-h-[38px] items-center rounded-full border border-surface/30 bg-surface/10 px-3.5 text-sm font-semibold text-surface no-underline transition-colors hover:bg-surface/20"
                >
                  {city}
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-4 text-ink shadow-elevated md:p-5 lg:col-span-5">
            <h2 className="m-0 mb-3 font-display text-[1.1875rem] font-bold leading-snug text-ink">
              Which animal is it?
            </h2>

            <div className="grid grid-cols-3 gap-2.5">
              {ANIMALS.map((a) => {
                const selected = selectedSpecies === a.species
                return (
                  <m.button
                    key={a.label}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={springs.snappy}
                    onClick={() => chooseAnimal(a.species)}
                    className={cn(
                      'flex min-h-[104px] min-w-[44px] flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 font-display text-[0.9375rem] font-bold cursor-pointer transition-[background-color,border-color,box-shadow] duration-150',
                      selected
                        ? 'border-blue bg-blue-soft text-blue shadow-card'
                        : 'border-border bg-surface text-ink shadow-card hover:border-border-strong hover:shadow-elevated',
                    )}
                  >
                    <AnimalFace species={a.face} size={46} />
                    <span>{a.label}</span>
                  </m.button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => chooseAnimal('wildlife')}
              className={cn(
                'mt-2.5 flex min-h-[48px] w-full items-center justify-between rounded-[10px] border px-4 text-sm font-semibold cursor-pointer transition-colors',
                selectedSpecies === 'wildlife'
                  ? 'border-blue bg-blue-soft text-blue'
                  : 'border-border bg-bg text-ink hover:border-border-strong',
              )}
            >
              <span>Another animal or wildlife</span>
              <Search size={17} aria-hidden="true" />
            </button>

            <AnimatePresence initial={false}>
              {selectedSpecies && (
                <m.section
                  ref={pickerRef}
                  key="city-picker"
                  aria-label="City picker"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: motionTokens.duration.normal, ease: motionTokens.easing.smooth }}
                  className="mt-3 grid gap-2.5 rounded-xl border border-border bg-bg p-3.5"
                >
                  <p className="m-0 flex items-center gap-2 text-sm font-semibold text-ink">
                    {locating ? (
                      <Loader2 size={16} className="shrink-0 animate-spin text-blue" aria-hidden="true" />
                    ) : (
                      <MapPin size={16} className="shrink-0 text-blue" aria-hidden="true" />
                    )}
                    <span>
                      {locationDenied
                        ? 'Location unavailable. Choose your city:'
                        : locating
                          ? 'Finding your location...'
                          : detectedCoords
                            ? 'Choose your location:'
                            : 'Choose your city:'}
                    </span>
                  </p>

                  {detectedCoords && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      fullWidth
                      onClick={useDetectedLocation}
                    >
                      <Navigation size={15} aria-hidden="true" />
                      <span>Use my current location</span>
                    </Button>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {cityChoices.map((city) => (
                      <Button
                        key={city}
                        type="button"
                        variant={detectedCoords ? 'outline' : 'primary'}
                        size="sm"
                        onClick={() => chooseCity(city)}
                      >
                        {city}
                      </Button>
                    ))}
                  </div>

                  <form onSubmit={submitCustomLocation} className="flex gap-2 pt-0.5">
                    <input
                      type="text"
                      aria-label="Enter city or area"
                      placeholder="Or type a city (e.g. Multan, Peshawar)"
                      value={customLocation}
                      onChange={(e) => setCustomLocation(e.target.value)}
                      className="min-h-[44px] min-w-0 flex-1 rounded-[10px] border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted hover:border-border-strong"
                    />
                    <Button
                      type="submit"
                      variant="secondary"
                      size="sm"
                      disabled={!customLocation.trim()}
                    >
                      Go
                    </Button>
                  </form>
                </m.section>
              )}
            </AnimatePresence>

            <Link
              to="/find?kind=vet&open=1"
              className={cn(buttonVariants({ variant: 'urgent', size: 'lg', fullWidth: true }), 'mt-3')}
            >
              <AlertTriangle size={18} aria-hidden="true" />
              <span>Emergency? Find an open vet</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-[76rem] gap-10 px-4 md:gap-14 md:px-6">
        <ScrollReveal>
          <section className="grid gap-5" aria-labelledby="how-heading">
            <div className="grid gap-1">
              <h2 id="how-heading" className="m-0 font-display text-2xl font-bold text-ink">
                How VSNP works
              </h2>
              <p className="m-0 max-w-[65ch] text-[0.95rem] text-muted">
                Three calm taps from finding an animal to reaching real help on the phone.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-3 md:gap-4">
              {HOW_IT_WORKS.map((item) => {
                const Icon = item.icon
                return (
                  <article
                    key={item.step}
                    className="grid content-start gap-2.5 rounded-xl border border-border bg-surface p-5 shadow-card"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-soft font-display text-sm font-bold text-blue">
                        {item.step}
                      </span>
                      <Icon size={17} className="text-blue" aria-hidden="true" />
                    </div>
                    <h3 className="m-0 font-display text-lg font-bold text-ink">{item.title}</h3>
                    <p className="m-0 text-sm leading-relaxed text-ink-secondary">{item.body}</p>
                  </article>
                )
              })}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.05}>
          <section className="grid gap-5" aria-labelledby="trust-heading">
            <div className="grid gap-1">
              <h2 id="trust-heading" className="m-0 font-display text-2xl font-bold text-ink">
                Built for trust, not guesswork
              </h2>
              <p className="m-0 max-w-[65ch] text-[0.95rem] text-muted">
                Honest status beats pretending every clinic has full hours online.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-3 md:gap-4">
              {TRUST_PILLARS.map((item) => {
                const Icon = item.icon
                return (
                  <article
                    key={item.title}
                    className="grid content-start gap-2 rounded-xl border border-border bg-surface p-5 shadow-card"
                  >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-blue-soft text-blue">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <h3 className="m-0 font-display text-base font-bold text-ink">{item.title}</h3>
                    <p className="m-0 text-sm leading-relaxed text-muted">{item.body}</p>
                  </article>
                )
              })}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <section
            className="grid gap-5 rounded-2xl border border-border-warm bg-surface-warm p-5 shadow-card md:grid-cols-12 md:items-center md:p-7"
            aria-labelledby="cities-heading"
          >
            <div className="grid gap-3 md:col-span-7">
              <h2 id="cities-heading" className="m-0 font-display text-xl font-bold text-ink">
                Active cities & coverage
              </h2>
              <p className="m-0 max-w-[60ch] text-sm leading-relaxed text-ink-secondary">
                Select a city to browse vets, shelters, rescuers, fosters, and transporters. Smaller towns still show the nearest options and transporters.
              </p>
              <div className="flex flex-wrap gap-2">
                {cityChoices.map((city) => (
                  <Link
                    key={city}
                    to={`/find?city=${encodeURIComponent(city)}`}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-surface px-4 text-sm font-semibold text-ink no-underline shadow-card transition-colors hover:border-blue hover:text-blue"
                  >
                    {city}
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid gap-3 rounded-xl border border-border bg-surface p-4 md:col-span-5">
              <h3 className="m-0 font-display text-base font-bold text-ink">
                Know a clinic or rescuer?
              </h3>
              <p className="m-0 text-sm text-muted">
                Share a listing or correction privately so volunteers can confirm it.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link to="/report?type=new">
                    <PlusCircle size={16} aria-hidden="true" />
                    <span>Suggest a place</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link to="/about">About VSNP</Link>
                </Button>
              </div>
            </div>
          </section>
        </ScrollReveal>
      </div>
    </div>
  )
}
