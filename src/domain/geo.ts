import type { Coords } from './types'

const EARTH_RADIUS_KM = 6371
const NUMBER = '-?\\d+(?:\\.\\d+)?'
const PAIR = new RegExp(`^(${NUMBER})\\s*(?:,|\\s)\\s*(${NUMBER})$`)

export function parseCoords(raw: string): Coords | null {
  const match = PAIR.exec(raw.trim())
  if (!match) return null
  const lat = Number(match[1])
  const lng = Number(match[2])
  if (lat < 23.5 || lat > 37.5 || lng < 60.5 || lng > 78) return null
  return { lat, lng }
}

const rad = (deg: number) => (deg * Math.PI) / 180

export function distanceKm(a: Coords, b: Coords): number {
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}
