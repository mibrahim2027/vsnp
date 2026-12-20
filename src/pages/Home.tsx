import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, MapPin, Search } from 'lucide-react'
import { AnimalFace } from '../components/AnimalIcons'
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

/** Home screen: cobalt scalloped banner, 3x2 arched animal tiles, and emergency CTA. */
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
    <section className="home-stack">
      <div className="hero-banner scallop-edge">
        <div className="hero-banner__top">
          <span className="hero-banner__location">
            <MapPin size={16} aria-hidden="true" />
            <span>{cityChoices[0] ?? 'Pakistan'}</span>
          </span>
          <span className="sample-pill">Sample data</span>
        </div>
        <h1 className="hero-banner__title">Found an animal that needs help?</h1>
        <p className="hero-banner__sub">See who can help near you.</p>
      </div>

      <h2 className="section-heading">Which animal is it?</h2>

      <div className="animal-grid">
        {ANIMALS.map((a) => (
          <button
            key={a.label}
            type="button"
            className={`animal-tile ${selectedSpecies === a.species ? 'animal-tile--selected' : ''}`}
            onClick={() => chooseAnimal(a.species)}
          >
            <AnimalFace species={a.face} size={52} />
            <span>{a.label}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className="other-animal-bar"
        onClick={() => chooseAnimal('wildlife')}
      >
        <span>Another animal or wildlife</span>
        <Search size={18} aria-hidden="true" />
      </button>

      {selectedSpecies && (
        <section aria-label="City picker" className="city-panel">
          <p className="city-panel__title">
            <MapPin size={18} aria-hidden="true" />
            <span>{locationDenied ? 'Location unavailable. Choose your city:' : 'Choose your city:'}</span>
          </p>
          <div className="city-grid">
            {cityChoices.map((city) => (
              <button key={city} type="button" className="btn btn--primary" onClick={() => chooseCity(city)}>
                {city}
              </button>
            ))}
          </div>
        </section>
      )}

      <Link to="/find?kind=vet&open=1" className="btn btn--urgent btn--full">
        <AlertTriangle size={18} aria-hidden="true" />
        <span>Emergency? Find an open vet</span>
      </Link>
    </section>
  )
}
