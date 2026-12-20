import './theme.css'
import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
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

  return (
    <div style={{ maxWidth: '48rem', margin: '0 auto', padding: 'var(--space)', boxSizing: 'border-box' }}>
      <header
        style={{
          marginBottom: 'var(--space)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: 'var(--tap)',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            color: 'var(--ink)',
            textDecoration: 'none',
          }}
        >
          VSNP Directory
        </Link>
        <nav aria-label="Primary" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link to="/emergency" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 'var(--tap)', color: 'var(--urgent)', fontWeight: 600, textDecoration: 'none' }}>
            Emergency
          </Link>
          <Link to="/report" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 'var(--tap)', color: 'var(--blue)', fontWeight: 600, textDecoration: 'none' }}>
            Report
          </Link>
          <Link to="/about" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 'var(--tap)', color: 'var(--ink)', fontWeight: 600, textDecoration: 'none' }}>
            About
          </Link>
        </nav>
      </header>
      <main>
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
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/about" element={<About />} />
          <Route path="/report" element={<Report onSubmit={reportSubmitter} />} />
        </Routes>
      </main>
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
