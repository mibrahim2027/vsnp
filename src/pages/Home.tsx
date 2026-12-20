import { useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Species } from '../domain/types'

const ANIMALS: { species: Species; label: string }[] = [
  { species: 'cat', label: 'Cat' },
  { species: 'dog', label: 'Dog' },
  { species: 'bird', label: 'Bird' },
  { species: 'rabbit', label: 'Rabbit' },
  { species: 'donkey', label: 'Donkey' },
  { species: 'wildlife', label: 'Another animal or wildlife' },
]

const DEFAULT_CITIES = ['Islamabad', 'Karachi', 'Lahore']

const tileStyle: CSSProperties = {
  minHeight: 'var(--tap)',
  minWidth: 'var(--tap)',
  padding: 'var(--space)',
  borderRadius: 'var(--radius)',
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--ink)',
  fontFamily: 'var(--font-body)',
  fontWeight: 600,
  fontSize: '1rem',
  textAlign: 'left',
  cursor: 'pointer',
}

/** Home screen: pick an animal, then use device location or pick a city. */
export function Home({ cities }: { cities: string[] }) {
  const navigate = useNavigate()
  const [selectedSpecies, setSelectedSpecies] = useState<Species | null>(null)
  const [locationDenied, setLocationDenied] = useState(false)
  const cityChoices = cities.length > 0 ? cities : DEFAULT_CITIES

  function chooseAnimal(species: Species) {
    setSelectedSpecies(species)
    if (typeof navigator !== 'undefined' && navigator.geolocation?.getCurrentPosition) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          navigate(`/find?species=${species}&lat=${pos.coords.latitude}&lng=${pos.coords.longitude}`)
        },
        () => {
          setLocationDenied(true)
        },
      )
    } else {
      setLocationDenied(true)
    }
  }

  function chooseCity(city: string) {
    if (!selectedSpecies) return
    navigate(`/find?species=${selectedSpecies}&city=${encodeURIComponent(city)}`)
  }

  return (
    <section style={{ display: 'grid', gap: 'var(--space)' }}>
      <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
        Found an animal that needs help?
      </h1>
      <p style={{ margin: 0, color: 'var(--muted)' }}>Pick the animal to see nearby vets, shelters, and rescuers.</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--space)' }}>
        {ANIMALS.map((a) => (
          <button key={a.species} type="button" style={tileStyle} onClick={() => chooseAnimal(a.species)}>
            {a.label}
          </button>
        ))}
      </div>

      {selectedSpecies && (
        <section
          aria-label="City picker"
          style={{
            display: 'grid',
            gap: 'var(--space)',
            padding: 'var(--space)',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--line)',
            background: 'var(--surface)',
          }}
        >
          <p style={{ margin: 0, fontWeight: 600 }}>
            {locationDenied ? 'Location unavailable. Choose your city:' : 'Choose your city:'}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {cityChoices.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => chooseCity(city)}
                style={{
                  minHeight: 'var(--tap)',
                  minWidth: 'var(--tap)',
                  padding: '0 var(--space)',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--line)',
                  background: 'var(--blue)',
                  color: 'var(--surface)',
                  fontFamily: 'var(--font-body)',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {city}
              </button>
            ))}
          </div>
        </section>
      )}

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
        Emergency: find an open vet now
      </Link>
    </section>
  )
}
