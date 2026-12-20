import './theme.css'
import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { Flag, Info, Map as MapIcon, Search } from 'lucide-react'
import { AnimalFace } from './components/AnimalIcons'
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
  const isMapTab = loc.pathname === '/find' && new URLSearchParams(loc.search).get('view') === 'map'
  const isFindTab = loc.pathname === '/' || (loc.pathname === '/find' && !isMapTab) || loc.pathname.startsWith('/l/')

  return (
    <div className="app-shell">
      <header className="desktop-header scallop-edge">
        <div className="desktop-header__inner">
          <Link to="/" className="desktop-header__brand">
            <span className="desktop-header__title">Animal help, near you</span>
            <span className="desktop-header__sub">Vet and Shelter Network of Pakistan</span>
          </Link>

          <div className="desktop-header__faces" aria-hidden="true">
            <AnimalFace species="dog" size={34} />
            <AnimalFace species="cat" size={34} />
            <AnimalFace species="bird" size={34} />
            <AnimalFace species="donkey" size={34} />
            <AnimalFace species="rabbit" size={34} />
            <AnimalFace species="rat" size={34} />
          </div>

          <nav aria-label="Primary" className="desktop-header__nav">
            <Link to="/find" className="desktop-nav-link">
              Find
            </Link>
            <Link to="/report?type=new" className="desktop-nav-link">
              Add a place
            </Link>
            <Link to="/about" className="desktop-nav-link">
              About
            </Link>
            <span className="sample-pill">Sample data</span>
            <Link to="/emergency" className="btn btn--urgent">
              Emergency
            </Link>
          </nav>
        </div>
      </header>

      <main className="page-main">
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

      <nav aria-label="Mobile navigation" className="bottom-nav">
        <Link to="/" className={`bottom-nav__item ${isFindTab ? 'bottom-nav__item--active' : ''}`}>
          <Search size={20} aria-hidden="true" />
          <span>Find</span>
        </Link>
        <Link to="/find?view=map" className={`bottom-nav__item ${isMapTab ? 'bottom-nav__item--active' : ''}`}>
          <MapIcon size={20} aria-hidden="true" />
          <span>Map</span>
        </Link>
        <Link to="/report" className={`bottom-nav__item ${loc.pathname === '/report' ? 'bottom-nav__item--active' : ''}`}>
          <Flag size={20} aria-hidden="true" />
          <span>Report</span>
        </Link>
        <Link to="/about" className={`bottom-nav__item ${loc.pathname === '/about' ? 'bottom-nav__item--active' : ''}`}>
          <Info size={20} aria-hidden="true" />
          <span>About</span>
        </Link>
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
