# VSNP website: PRD v0.1

Draft inferred from team chat and sheet. Items marked **(proposed)** are not yet agreed. Evidence IDs (C#, R#) point to `brain.md`.

## 1. Problem

Someone finds a hurt or abandoned animal in Pakistan and has no reliable way to learn what help exists nearby, whether it is open, or whether it handles that animal. "Take it to a shelter" is often wrong or impossible.

## 2. Users

| User | Need |
|---|---|
| Finder (public, often on a phone, stressed) | Who can help with this animal, here, now |
| Field worker / rescuer | Fast lookup of vets, transporters, fosters |
| Team volunteer | Add, correct, verify listings without a developer |

## 3. Goals and non-goals

**Goals:** find a relevant, contactable resource in under 3 taps from the home page; show how trustworthy and fresh each listing is; stay near-free to run; make coverage gaps visible.

**Not in v1:** public accusation lists, symptom checker, donations or sponsorship, user accounts, public reviews or ratings, in-app chat, adoption marketplace, native app, Urdu.

## 4. Requirements

P0 = launch, P1 = next sprint, P2 = later.

| ID | Requirement | P | From |
|---|---|---|---|
| F1 | "I found an animal": pick species, then city or my location, get ranked results | P0 | C2 |
| F2 | Directory with filters: kind, species, city, open now | P0 | C1, C3 |
| F3 | Map synced with the list; list works if map fails | P0 | C1 |
| F4 | Detail page: call and WhatsApp buttons, directions, hours, species, services, verification, last-confirmed date | P0 | C3, C5 |
| F5 | Open status is `open`, `closed` or `unknown`; unknown shows "call first" | P0 | C3, C4 |
| F6 | No results within 25 km: show nearest elsewhere and transporters | P0 | C6 |
| F7 | Kinds: vet, shelter, rescuer, foster, transporter, wildlife handler, boarding, advocacy group, supplies | P0 | C2, C7 |
| F8 | Suggest a listing, correct a listing, report a concern (private) | P0 | C9, R1 **(proposed)** |
| F9 | Verification badge: verified / unverified; verification older than 180 days shows as stale | P0 | R1 **(proposed)** |
| F10 | Emergency page: safe steps while getting to a vet, vet-reviewed. Ships as "find a vet now" until reviewed | P0 | C10, R2 **(proposed)** |
| F11 | About page: aim, GFN, how to join | P0 | C1 |
| F12 | Learn section: vetted article and video links (VCA and similar), food guides | P1 | C10 |
| F13 | Shelter fields: intake policy, capacity (open / limited / full / unknown) with date, cost | P1 | C5 |
| F14 | Tags: low-cost, rescue-friendly, on-site visits, large animals, exotics, wildlife | P1 | C2 |
| F15 | Consultation fee | P2 | C8 |
| F16 | Coverage page showing gap areas | P2 | sheet |
| F17 | Verified rescuers with sponsorship and published bills | P2 | C2 |

## 5. Ranking (F1, F2)

1. Filter by kind and city or radius.
2. Species: confirmed matches first, then "species not listed". Confirmed non-matches are hidden.
3. Within each: open, then unknown, then closed.
4. Then verified before unverified, then distance.

## 6. Data

**listing:** id, name, kinds[], city, area, address, lat, lng, precision (`exact`/`area`), phones[], website, hours (weekly intervals or null), hoursRaw, species[], tags[], publicNote, verifiedAt, consent, published.

**Private, never in the site build:** raw comments, concern reports, submissions, source rating.

**Publishing rules**

- Breeders are not imported (R7).
- Boarding, foster, rescuer: coordinates rounded to 2 decimals (about 1 km), street address removed (R4).
- Foster, rescuer, transporter, wildlife handler: published only with consent (R5).
- Every import lands unverified and unpublished until a volunteer approves it.

## 7. Non-functional

- Mobile first, 360 px wide. Directory usable on slow 3G.
- Map library loads only when the map is shown.
- WCAG AA contrast, 44 px touch targets, reduced motion respected.
- Visitors read a static snapshot, so the site stays up if the database is down.
- No analytics cookies. Browser location is used on the device and never sent or stored.

## 8. Design

Blue palette (poll). Whimsical, calm, at most two fonts. Local strays and donkeys, birds, rats on the home page, using photos the team owns. Emergency screens drop the decoration.

## 9. Approaches considered

| Option | For | Against |
|---|---|---|
| A. Google Sheet → static site | Cheapest, volunteers know Sheets | No private reports or moderation; messy free text stays messy |
| **B. Postgres (Supabase) → static snapshot** (picked) | Relational as the team expects, private tables, table editor as admin, free to start | One-time import; free projects pause after a week of low activity |
| C. Own API server + Postgres | Full control | Hosting and upkeep a volunteer team does not need |

B's pause risk affects only forms and publishing. A daily scheduled build queries the database, which should keep it active.

## 10. Success (3 months after launch, targets proposed)

- 100% of published listings have a working phone number.
- Hours known for at least 5 night-capable vets each in Karachi, Lahore, Islamabad.
- 50% of published listings verified.
- Corrections handled within 7 days.

## 11. Open decisions

See `brain.md` §6. Items 1, 2 and 5 block launch, not the build.
