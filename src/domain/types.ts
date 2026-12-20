export type Kind =
  | 'vet'
  | 'shelter'
  | 'rescuer'
  | 'foster'
  | 'transporter'
  | 'wildlife'
  | 'boarding'
  | 'advocacy'
  | 'supplies'

export type Species =
  | 'dog'
  | 'cat'
  | 'bird'
  | 'rabbit'
  | 'donkey'
  | 'reptile'
  | 'livestock'
  | 'wildlife'
  | 'other'

/** Minutes from midnight. day 0 = Sunday. Timezone: Asia/Karachi. */
export type Interval = { day: 0 | 1 | 2 | 3 | 4 | 5 | 6; open: number; close: number }

export type Coords = { lat: number; lng: number }

export type Listing = {
  id: string
  name: string
  kinds: Kind[]
  city: string
  area: string | null
  address: string | null
  coords: Coords | null
  precision: 'exact' | 'area'
  phones: string[]
  website: string | null
  /** null means unknown, never closed (ADR-004). */
  hours: Interval[] | null
  hoursRaw: string | null
  /** Empty means "species not listed", never "does not treat". */
  species: Species[]
  tags: string[]
  publicNote: string | null
  verifiedAt: string | null
}
