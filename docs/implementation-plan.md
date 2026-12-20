# VSNP Website v1 Implementation Plan

> **Kit note.** This is the detailed per-task build plan. Order, owners, review rules and exit criteria live in `docs/plans/` (master plan and phases P1 to P5) and `docs/graph/tasks.json`. Task cards (`node scripts/task.mjs card <id>`) extract the sections of this file they need. Heading names here are referenced by those cards, so rename a heading only together with `docs/graph/tasks.json` (`npm run trace` will tell you).

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A mobile-first directory that answers "who can help with this animal, near me, now".

**Architecture:** React static site reading `public/listings.json`. Supabase Postgres holds data; a build script exports only published, safe fields. The browser writes to one insert-only `submissions` table.

**Tech Stack:** Vite, React, TypeScript, React Router, Vitest, Testing Library, MapLibre GL + OpenFreeMap tiles, Supabase, Cloudflare Pages, GitHub Actions.

**Spec:** `prd.md` (context: `brain.md`)

## Global Constraints

- Timezone for all open/closed logic: Asia/Karachi (UTC+5, no DST).
- Blank hours → `unknown`. Blank species → "species not listed". Neither is ever "closed" or "no".
- No raw comments, reports, ratings or non-consented individuals in `listings.json`.
- No real phone numbers or names in fixtures or git.
- 360 px layout, 44 px touch targets, WCAG AA, `prefers-reduced-motion` honoured.
- Colours only via tokens in `src/theme.css`; at most 2 font families.

## Review Focus

1. Overnight hours ("6pm to 2am") queried after midnight: counts against the previous day (Task 2).
2. Swapped or junk coordinates: no pin, listing still shown (Task 2).
3. Location permission denied: city picker appears (Task 6).
4. Most rows lack species: results are not empty (Task 5).
5. A private column reaches the public JSON (Task 4).

## Order and cut line

Tasks 1, 2, 3, 5, 6 = clickable prototype to show the team (sample data). Then 4, 7, 8, 9.

## Files

```
src/domain/{types,geo,hours,search}.ts
src/pages/{Home,Results,Listing,Report,Emergency,About}.tsx
src/components/{ListingCard,Filters,MapView}.tsx
src/{data.ts,theme.css,App.tsx}
scripts/{import-sheet,publish}.ts
supabase/schema.sql
tests/*.test.ts(x)
```

---

### Task 1: Scaffold and types

**Files:** Create the Vite `react-ts` app, `src/domain/types.ts`, `public/listings.json` (10 fake listings), `.gitignore` (add `data/`, `.env*`).

**Produces:**

```ts
export type Kind = 'vet'|'shelter'|'rescuer'|'foster'|'transporter'|'wildlife'|'boarding'|'advocacy'|'supplies'
export type Species = 'dog'|'cat'|'bird'|'rabbit'|'donkey'|'reptile'|'livestock'|'wildlife'|'other'
export type Interval = { day: 0|1|2|3|4|5|6; open: number; close: number } // minutes; day 0 = Sunday
export type Coords = { lat: number; lng: number }
export type Listing = {
  id: string; name: string; kinds: Kind[]; city: string; area: string|null; address: string|null
  coords: Coords|null; precision: 'exact'|'area'; phones: string[]; website: string|null
  hours: Interval[]|null; hoursRaw: string|null; species: Species[]; tags: string[]
  publicNote: string|null; verifiedAt: string|null
}
```

- [ ] Scaffold; install `react-router-dom`, `vitest`, `@testing-library/react`, `jsdom`.
- [ ] Write fixtures covering: no hours, overnight, 24/7, no species, no coords, area precision.
- [ ] Verify: `npm run build && npx vitest run --passWithNoTests` exits 0.
- [ ] Commit `chore: scaffold`.

### Task 2: Coordinates, distance, hours

**Files:** Create `src/domain/geo.ts`, `src/domain/hours.ts`, `tests/geo.test.ts`, `tests/hours.test.ts`.

**Produces:**

```ts
parseCoords(raw: string): Coords | null          // null outside lat 23.5..37.5, lng 60.5..78
distanceKm(a: Coords, b: Coords): number         // haversine, R = 6371
parseHours(raw: string): Interval[] | null       // null when not confidently parsed
openStatus(h: Interval[]|null, at: Date): 'open'|'closed'|'unknown'  // close <= open means overnight
```

- [ ] Write failing tests:

```ts
const D = (s: string) => new Date(s + '+05:00')
expect(parseCoords('24.908600, 67.120736')).toEqual({ lat: 24.9086, lng: 67.120736 })
expect(parseCoords('67.12, 24.90')).toBeNull()
expect(parseCoords('Gulshan')).toBeNull()
expect(distanceKm({lat:24.8607,lng:67.0011},{lat:31.5204,lng:74.3587})).toBeCloseTo(1033, 0)

const fri = parseHours('9am to 6pm Friday Off')!
expect(fri.map(i => i.day)).toEqual([0,1,2,3,4,6])
expect(fri[0]).toMatchObject({ open: 540, close: 1080 })
expect(parseHours('24/7')).toHaveLength(7)
expect(parseHours('call first')).toBeNull()
expect(parseHours('')).toBeNull()

expect(openStatus(fri, D('2026-12-07T10:00:00'))).toBe('open')
expect(openStatus(fri, D('2026-12-11T10:00:00'))).toBe('closed')
expect(openStatus(null, D('2026-12-07T10:00:00'))).toBe('unknown')
const night = parseHours('6pm to 2am Sunday Off')!
expect(openStatus(night, D('2026-12-07T01:00:00'))).toBe('closed') // Sunday's session is off
expect(openStatus(night, D('2026-12-08T01:00:00'))).toBe('open')   // Monday's session
```

- [ ] Run `npx vitest run geo hours`: FAIL (not defined).
- [ ] Implement. Shift `at` by +5 h and read `getUTC*`; do not use device timezone. `24/7` = open 0, close 1440.
- [ ] Run again: PASS. Commit `feat: geo and hours`.

### Task 3: Theme and card

**Files:** `src/theme.css`, `src/components/ListingCard.tsx`, `tests/card.test.tsx`.

**Consumes:** `Listing`, `openStatus`. **Produces:** `<ListingCard listing status distanceKm? />`

- [ ] Test: `unknown` renders text "Hours unknown, call first"; phone renders `href="tel:+923000000000"`; `verifiedAt` null renders "Unverified"; older than 180 days renders "Verification out of date".
- [ ] Run: FAIL. Implement. Status is text plus colour, never colour alone.
- [ ] Placeholder tokens until the team re-sends the palette: `--blue:#1F5FBF; --bg:#F4F8FF; --ink:#14213D; --urgent:#B42318`.
- [ ] Run: PASS. Commit `feat: theme and card`.

### Task 4: Database, import, publish

**Files:** `supabase/schema.sql`, `scripts/import-sheet.ts`, `scripts/publish.ts`, `tests/import.test.ts`, `tests/publish.test.ts`.

**Consumes:** `parseCoords`, `parseHours`. **Produces:**

```ts
type Row = Record<string,string>                  // sheet headers → cells
type ListingRow = Omit<Listing,'id'> & { consent: boolean; published: boolean; privateComment: string|null }
mapRow(r: Row): ListingRow | null                 // null for breeders
normalizePhones(raw: string): string[]
parseSpecies(raw: string): Species[]              // keyword match; [] when blank
toPublic(rows: (ListingRow & {id:string})[]): Listing[]
```

Schema: `listings` (ListingRow fields + id), `submissions(id, type check in ('new','correction','report'), listing_id, body text check (length(body) <= 2000), contact, created_at, status)`. RLS on both. `anon` gets insert on `submissions` only: no select anywhere.

Type mapping: Animal clinic → vet; Shelter → shelter; Boarding / pet sitting → boarding; Pet Supplies → supplies; Pet Breeder → drop whole row; unrecognised → keep with `kinds: []`, unpublished, and log it.

- [ ] Write failing tests:

```ts
expect(normalizePhones('0300 0000000')).toEqual(['+923000000000'])
expect(normalizePhones('021 00000000 / 0300 0000000')).toEqual(['+922100000000','+923000000000'])
expect(mapRow({'Resource type':'Pet Breeder'} as any)).toBeNull()
expect(parseSpecies('Adult cats , dogs, wildlife (licensed)')).toEqual(['cat','dog','wildlife'])
expect(parseSpecies('')).toEqual([])
const b = mapRow({'Resource type':'Boarding / pet sitting','Coordinates on the map (e.g. 24.87425, 67.11842)':'24.812959, 67.012007','Address':'Flat 1, Test Block'} as any)!
expect(b).toMatchObject({ coords:{lat:24.81,lng:67.01}, precision:'area', address:null, published:false })

const out = JSON.stringify(toPublic([{...b, id:'1', published:true, privateComment:'SECRET'}]))
expect(out).not.toContain('SECRET')
expect(out).not.toContain('privateComment')
expect(toPublic([{...b, id:'2', published:false}])).toEqual([])
expect(toPublic([{...b, id:'3', published:true, kinds:['rescuer'], consent:false}])).toEqual([])
```

- [ ] Run: FAIL. Implement. `toPublic` builds each object from an explicit field list (no spread). Match the coordinate header by prefix "Coordinates". Never import the rating column. `area` starts null; volunteers fill it.
- [ ] Run: PASS.
- [ ] Apply schema; import a CSV export of the Repository tab from `data/` (gitignored). Log counts: imported, dropped, unrecognised, no coords, no hours.
- [ ] Verify with the anon key: selecting from `listings` and `submissions` returns no rows; inserting a submission succeeds.
- [ ] Commit `feat: data pipeline`.

### Task 5: Search and ranking

**Files:** `src/domain/search.ts`, `tests/search.test.ts`.

**Produces:**

```ts
type Query = { species?: Species; kind?: Kind; city?: string; near?: Coords; openOnly?: boolean; at: Date }
type Hit = { listing: Listing; status: 'open'|'closed'|'unknown'; distanceKm: number|null; speciesConfirmed: boolean }
search(all: Listing[], q: Query): { hits: Hit[]; fallback: Hit[] }
```

Order: `prd.md` §5. `openOnly` removes `closed` and keeps `unknown`. `fallback` fills only when no hit is within 25 km (with `near`) or `hits` is empty: up to 5 nearest matches anywhere, plus transporters.

- [ ] Tests: confirmed cat vet ranks above blank-species vet, which is still present; dog-only vet absent for `species:'cat'`; order open < unknown < closed; `openOnly` keeps unknown; town with no listings returns empty `hits` and non-empty `fallback`.
- [ ] Run: FAIL. Implement. Run: PASS. Commit `feat: search`.

### Task 6: Finder, results, detail

**Files:** `src/App.tsx`, `src/data.ts`, `src/pages/{Home,Results,Listing}.tsx`, `src/components/Filters.tsx`, `tests/flow.test.tsx`.

**Consumes:** `search`, `ListingCard`. **Produces:** routes `/`, `/find?species=&city=&kind=&open=1`, `/l/:id`.

- [ ] Tests: Home → "Cat" → choose city shows ranked cards; a mocked geolocation error shows the city picker; failed JSON load shows "Could not load listings" with a retry button.
- [ ] Run: FAIL. Implement. Filters live in the URL so results can be shared. WhatsApp link only for `+923` numbers. Detail page has a Directions link (`https://www.google.com/maps/dir/?api=1&destination=lat,lng`), omitted when `coords` is null.
- [ ] Run: PASS. Check at 360 px. Commit `feat: finder`.
- [ ] **Show the team.** Send the preview link and `brain.md` §6 questions.

### Task 7: Map

**Files:** `src/components/MapView.tsx`; modify `src/pages/Results.tsx`.

**Produces:** `<MapView hits onSelect(id) />`

- [ ] Lazy-load `maplibre-gl`; style `https://tiles.openfreemap.org/styles/liberty`; keep attribution visible.
- [ ] List/Map toggle on mobile, side by side from 900 px. Area-precision entries draw a circle, not a pin.
- [ ] Verify: block the tile host in devtools; the list still works. `npm run build` shows maplibre in its own chunk.
- [ ] Commit `feat: map`.

### Task 8: Forms and content pages

**Files:** `src/pages/{Report,Emergency,About}.tsx`, `tests/report.test.tsx`.

- [ ] Tests: empty body blocks submit; filled honeypot sends nothing; success says "Sent privately to the team"; failure keeps the typed text.
- [ ] Run: FAIL. Implement insert into `submissions`. Run: PASS.
- [ ] Emergency page v1: "Find an open vet now" button and "Do not give food, medicine or home remedies unless a vet tells you to." Further steps only after a named vet signs off.
- [ ] About: aim (from Haris's 7 Nov message), GFN, how to help. Home art: team-owned photos only.
- [ ] Commit `feat: forms and pages`.

### Task 9: Deploy and daily publish

**Files:** `.github/workflows/publish.yml`.

- [ ] Workflow: daily cron + manual run; `publish.ts` (service key from repo secrets) → test → build → deploy to Cloudflare Pages. Fail without deploying if the export has 0 listings.
- [ ] Verify: manual run green; live `listings.json` contains no `privateComment` or `rating`.
- [ ] Verify on a real phone: find → call in 3 taps.
- [ ] Volunteer note in `README.md`: approve, verify, delist.
- [ ] Commit `ci: publish`.

## Launch gate (people, not code)

- [ ] Red-list decision made.
- [ ] Listed individuals consented.
- [ ] A volunteer owns corrections.
- [ ] Each published phone number checked.
