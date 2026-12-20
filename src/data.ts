import type { Listing } from './domain/types'

/** Load the static public listings snapshot. */
export async function loadListings(fetcher: typeof fetch = fetch): Promise<Listing[]> {
  const res = await fetcher('/listings.json')
  if (!res.ok) throw new Error('Could not load listings')
  return (await res.json()) as Listing[]
}

/** Return unique, alphabetically sorted city names from listings. */
export function getCities(listings: Listing[]): string[] {
  return [...new Set(listings.map((l) => l.city).filter(Boolean))].sort((a, b) => a.localeCompare(b))
}
