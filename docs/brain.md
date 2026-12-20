# VSNP: project brain

Context for you and your coding agent. Read before `prd.md` and `plan.md`.
Sources: WhatsApp export (26 Aug to 7 Dec 2026) and the team's "Vet/Shelter Network" Google Sheet (sampled, not read row by row).
Confidence: **H** stated outright, **M** strong inference, **L** guess.

**Assumption (M):** you are "Ibrahim" in the chat. The export says "added you" on 7 Nov, shortly after Ibrahim was put forward.

## 1. Now (Mon 7 Dec)

- Project: Vet/Shelter Network in Pakistan (VSNP), inside The Good Future Network community (GFN). (H)
- Phase 2 (website) was due end of November. Missed. (H)
- Ibrahim promised progress by Mon 30 Nov, then said "working on it". (H)
- Follow-ups on 2 Dec and today 1:53 PM have no reply in the export. (H)
- Next phase waiting on the site: awareness and advocacy, with the site live. (H)

## 2. People

| Name in chat | Role | Conf. |
|---|---|---|
| Haris | Aim, data repository, map and DB questions. Product owner in practice | H |
| lj | Coordinator. Features, red list, education section, deadlines | M |
| Fizza | Latest direction (3 Dec), design refs, desi strays | H |
| Anna | NUST contact who recruited the developers | H |
| Muqtasid | Co-developer, final-year CS, offered to write an SRS | H |
| Ibrahim | Co-developer | H |
| Unnamed (+62 number) | Proposed the palettes and ran the poll | H |
| Ameera Adil | Created the group; shared a design link not visible in the export | M |

## 3. Reasoning chain

Each row: what was said → what it means → what to build.

| # | Evidence | Inference | Decision | Conf. |
|---|---|---|---|---|
| C1 | Haris, 7 Nov: consolidate welfare resources; map plus searchable database; for field workers and public | Core product is a directory, not a social network or shop | List + map + search | H |
| C2 | Fizza, 3 Dec: more than a shelter directory; map the whole rescue ecosystem | "Shelter" is one category. Entry point is the animal found, not the institution | Start with "I found an animal": species + place → options | M (newest, nobody has replied) |
| C3 | lj, 20 Nov: nearest vet; if closed at night, show open ones and what they treat | Needs hours, species, location | Open-now filter with an explicit "unknown" state | H |
| C4 | Sheet sample: timings filled in 2 of 15 rows, species in 6, coordinates in 14 | C3 cannot work on current data | Never treat blank as closed or "does not treat". Collect night-vet hours first | M (small sample) |
| C5 | Fizza: don't rate shelters good/bad; show intake policy, capacity, species, cost | A single score misleads | Fact fields with a "last confirmed" date, no stars | H |
| C6 | Fizza: smaller towns lack facilities; transporters, fosters, rescuers matter | Empty results are normal | Fallback to nearest in other towns + transporters | H |
| C7 | lj: rescuers and rescue centres listed separately | Distinct categories | Separate kinds | H |
| C8 | lj: consultation charges could be a feature; data not collected | Optional later | Nullable field, shown only when known | H |
| C9 | lj: scammers and hoarders in bold red | Warning list wanted | **Change proposed**, see R1 | H (ask), risk below |
| C10 | lj, 15 and 20 Nov: home IVs, CPR, charcoal, egg yolk, food guides, VCA links; realistic and raw | Education section wanted | **Change proposed**, see R2 | H |
| C11 | Poll: blue 7, pink 2, black/white 2, beige 0 | Blue palette approved | Blue tokens. Exact colours unknown: images are omitted from the export | H |
| C12 | Fizza: whimsy ref with cursor stardust; lj: too many colours/fonts, must stay navigable | Playful but plain | Max 2 fonts, one light flourish, high contrast | H |
| C13 | Fizza, lj: local strays, not pedigrees; include donkeys, cats, dogs, birds, rats | Home page imagery | Use team's own photos (lj offered cats) | H |
| C14 | lj: PostgreSQL or MySQL; Haris asked about SQL linked to map | Relational DB acceptable | Postgres | H |
| C15 | Sheet "Mapping" tab lists Leaflet, MapLibre, Protomaps; notes Google is paid | Open map stack preferred | MapLibre | M |
| C16 | Sheet "Basics": cheapest and easiest; volunteer work | Low running cost, low upkeep | Static site + free tiers | H |
| C17 | lj: agile, review after each sprint | Ship thin, iterate | Prototype first | H |

## 4. Data reality

- 235 entries on 6 Nov; the repository tab now spans about 268 rows. (H)
- Columns: name, city, type, phone, rating, comments, address, website, maps link, coordinates, timings, species.
- Types are free text and can be multiple: "Animal clinic, Pet Supplies", "Shelter", "Boarding / pet sitting", "Pet Breeder".
- Coverage: 9.7% of 237 cities/towns, 53.6% by population. Sukkur and Nawabshah were still pending on 18 Nov.
- "Gaps" tab names under-served areas (so far one in Karachi).
- "Budget" tab: Year 1 PKR 277,469 (about $1,000), including hosting 33,296 and developer 65,000. Approval status unknown.

## 5. Risks found

**R1. Public red list.** The sheet already holds an accusation against a named, identifiable clinic. Online defamation and "false information" carry criminal exposure under PECA; the 2025 amendment added up to 3 years and/or Rs 2 million for false information (s.26-A). Publishing could hit the team and whoever deploys the site. Proposal: keep reports private, show only Verified / Unverified publicly, delist when concerns are credible. Get a lawyer's view before any public warnings. I am not one.

**R2. Home treatment instructions.** Poisoning guidance from vet sources says to give nothing by mouth and not self-treat unless a vet directs it. Wrong home IVs or remedies can kill. Proposal: "what to do while getting to a vet", reviewed and signed by a named vet. No IV or dosing instructions.

**R3. AI-made feline symptom checker** (lj offered it). Unreviewed diagnosis tool. Leave out.

**R4. Home-based sitters.** The sheet has exact coordinates of apartment businesses, some noted as woman-run. Publish area only unless the person agrees.

**R5. Individuals' phone numbers** (rescuers, fosters, transporters). Publish only with recorded consent.

**R6. Ratings column** looks copied from Google. Don't republish without checking Google's terms.

**R7. Breeders** appear in the repository with a volunteer's angry note. Exclude from the public site; never publish raw comments.

## 6. Ask the team (in this order)

1. OK to drop the public red list for private reports + verification badges?
2. Which vet will review the emergency page?
3. Please re-send the blue palette images (and Ameera's link).
4. Who verifies listings and handles corrections after launch?
5. Do listed individuals know they will be public?
6. Urdu needed at launch? (Nobody has asked.)
7. Name and domain? "VSNP" was called not that catchy.
8. Muqtasid: who takes which tasks?

## 7. Rules for coding agents

- `prd.md` is the spec; `plan.md` is the order of work.
- Never commit the sheet export, phone lists, comments or reports. Use fake fixtures.
- Unknown data stays unknown. No invented hours, species or coordinates.
- Nothing from a "comments" column reaches public output.
- Mobile first, usable on slow connections and without the map.

## Not read

- Omitted media (palette images, photos, voice notes).
- `rufflesanimalwelfare` reference site (did not load).
- Full sheet rows. For a data audit, attach an XLSX export.
