import './theme.css'
import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { AlertTriangle, Flag, Info, Map as MapIcon, Search } from 'lucide-react'
import { VsnLogoMark } from './components/AnimalIcons'
import { MotionProvider, SlidingPill } from './components/motion/primitives'
import { buttonVariants } from './components/ui/Button'
import { cn } from './components/ui/cn'
import { getCities, loadListings } from './data'
import type { Listing as ListingType } from './domain/types'
import { submitReport } from './lib/submit'
import { About } from './pages/About'
import { Emergency } from './pages/Emergency'
import { Home } from './pages/Home'
import { Listing } from './pages/Listing'
import { Report, type SubmissionInput, type SubmitResult } from './pages/Report'
import { Results } from './pages/Results'

/** Application routes with injectable loader and submitter for testing. */
export function AppRoutes({
  loader = loadListings,
  reportSubmitter = submitReport,
}: {
  loader?: () => Promise<ListingType[]>
  reportSubmitter?: (input: SubmissionInput) => Promise<SubmitResult>
}) {
  const [listings, setListings] = useState<ListingType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const loc = useLocation()

  const reload = useCallback(() => {
    let active = true
    setLoading(true)
    setError(null)
    loader()
      .then((data) => {
        if (!active) return
        setListings(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Could not load listings')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [loader])

  useEffect(() => reload(), [reload])

  const cities = getCities(listings)
  const isLiveData = import.meta.env.VITE_DATA_MODE === 'live'
  const isEmergency = loc.pathname === '/emergency'
  const isHome = loc.pathname === '/'
  const isMapTab =
    loc.pathname === '/find' && new URLSearchParams(loc.search).get('view') === 'map'
  const isFindTab =
    isHome || (loc.pathname === '/find' && !isMapTab) || loc.pathname.startsWith('/l/')

  const navLinks = [
    { to: '/find', label: 'Find', active: loc.pathname === '/find' || loc.pathname.startsWith('/l/') },
    { to: '/report?type=new', label: 'Add a place', active: loc.pathname === '/report' },
    { to: '/about', label: 'About', active: loc.pathname === '/about' },
  ]

  const mobileTabs = [
    { key: 'find', to: '/', label: 'Find', icon: Search, active: isFindTab },
    { key: 'map', to: '/find?view=map', label: 'Map', icon: MapIcon, active: isMapTab },
    { key: 'report', to: '/report', label: 'Report', icon: Flag, active: loc.pathname === '/report' },
    { key: 'about', to: '/about', label: 'About', icon: Info, active: loc.pathname === '/about' },
  ]

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-bg text-ink">
        <header className="sticky top-0 z-20 border-b border-border bg-surface">
          <div className="mx-auto flex max-w-[76rem] items-center justify-between gap-3 px-4 py-2.5 md:px-6">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2.5 text-ink no-underline"
            >
              <VsnLogoMark size={28} className={isEmergency ? 'text-urgent' : 'text-blue'} />
              <span className="grid leading-tight">
                <span className="font-display text-lg font-extrabold tracking-tight text-ink">
                  VSNP
                </span>
                <span className="text-[0.72rem] font-medium text-muted hidden sm:block">
                  {isEmergency ? 'Emergency triage' : 'Vet & Shelter Network'}
                </span>
              </span>
            </Link>

            {isEmergency ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-urgent">
                <AlertTriangle size={16} aria-hidden="true" />
                <span>Emergency mode</span>
              </span>
            ) : (
              <>
                <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
                  {navLinks.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={cn(
                        'inline-flex min-h-[44px] items-center rounded-[10px] px-3.5 text-sm font-semibold no-underline transition-colors',
                        item.active
                          ? 'bg-blue-soft text-blue'
                          : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink',
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    to="/emergency"
                    className={cn(buttonVariants({ variant: 'urgent', size: 'sm' }), 'ml-2')}
                  >
                    <AlertTriangle size={15} aria-hidden="true" />
                    <span>Emergency</span>
                  </Link>
                </nav>

                <Link
                  to="/emergency"
                  className={cn(buttonVariants({ variant: 'urgent', size: 'sm' }), 'md:hidden')}
                >
                  <AlertTriangle size={15} aria-hidden="true" />
                  <span>Emergency</span>
                </Link>
              </>
            )}
          </div>
        </header>

        <main
          className={cn(
            'flex-1 w-full',
            isHome
              ? 'main-mobile-pb md:pb-12'
              : 'mx-auto max-w-[76rem] px-4 pt-5 main-mobile-pb md:px-6 md:pt-7 md:pb-12',
          )}
        >
          <Routes>
            <Route path="/" element={<Home cities={cities} />} />
            <Route
              path="/find"
              element={<Results listings={listings} loading={loading} error={error} onRetry={reload} />}
            />
            <Route
              path="/l/:id"
              element={<Listing listings={listings} loading={loading} error={error} onRetry={reload} />}
            />
            <Route path="/emergency" element={<Emergency listings={listings} />} />
            <Route path="/about" element={<About />} />
            <Route path="/report" element={<Report onSubmit={reportSubmitter} />} />
          </Routes>
        </main>

        <footer className="hidden md:block border-t border-border bg-surface-subtle/60">
          <div className="mx-auto flex max-w-[76rem] flex-wrap items-center justify-between gap-3 px-6 py-5 text-sm text-muted">
            <p className="m-0">
              {isLiveData
                ? 'Vet and Shelter Network of Pakistan · Volunteer directory'
                : 'Vet and Shelter Network of Pakistan · Volunteer directory · Demo fixture data'}
            </p>
            <div className="flex items-center gap-4">
              <Link to="/report?type=new" className="font-semibold text-blue no-underline hover:underline">
                Add a place
              </Link>
              <Link to="/about" className="font-semibold text-ink-secondary no-underline hover:underline">
                About
              </Link>
            </div>
          </div>
        </footer>

        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-border bg-surface px-2 pt-1 shadow-sheet safe-pb md:hidden"
        >
          {mobileTabs.map((tab) => {
            const Icon = tab.icon
            return (
              <Link
                key={tab.key}
                to={tab.to}
                className={cn(
                  'relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[10px] text-[0.75rem] font-semibold no-underline transition-colors',
                  tab.active ? 'text-blue' : 'text-muted hover:text-ink',
                )}
              >
                {tab.active && (
                  <SlidingPill
                    layoutId="mobile-nav-indicator"
                    className="absolute top-0 left-1/2 h-[3px] w-8 -translate-x-1/2 rounded-full bg-blue"
                  />
                )}
                <Icon size={20} aria-hidden="true" />
                <span>{tab.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </MotionProvider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
