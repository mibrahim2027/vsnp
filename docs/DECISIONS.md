# Decisions (ADRs)

Status is one of: **accepted**, **proposed** (needs the team), or **superseded**. Agents may draft entries, marked proposed. Only a person changes a status.

## ADR-001 Static snapshot site, Postgres behind it (accepted)
Visitors read a pre-built `listings.json` on Cloudflare Pages. Supabase Postgres holds the data, private tables and the volunteer admin (table editor). A daily CI job publishes.
- **Why:** near-free, stays up if the database pauses or goes down, and no server for volunteers to maintain.
- **Rejected:** the Google Sheet published directly (no private reports, messy free text); our own API server (upkeep).

## ADR-002 Private reports instead of a public red list (accepted)
Concerns about vets, shelters or people go to a private `submissions` table. Volunteers review them and may delist. Publicly, only Verified or Unverified is shown.
- **Why:** naming people or clinics online as scammers or hoarders exposes the team to criminal complaints under PECA (2025 amendment). It also can't be verified fairly.
- **Revisit only with a lawyer's advice.** Agents treat this as binding until a person records otherwise.

## ADR-003 No home-treatment instructions (accepted; vet review still pending before adding first-aid steps)
The emergency page helps people reach an open vet. It says: "Do not give food, medicine or home remedies unless a vet tells you to." No IV, remedy or dosing content. The AI-made symptom checker is not included.
- **Why:** wrong home treatment can kill. Vet guidance on poisoning says to give nothing by mouth unless a vet directs it.

## ADR-004 Unknown is not closed (accepted)
Blank hours or species are shown as unknown ("call first", "species not listed"), never as closed or "does not treat". Open-now filtering keeps unknowns.
- **Why:** the sheet has timings for very few rows. Hiding unknowns would hide most help.

## ADR-005 Cloudflare Pages, not Vercel, for the public site (accepted)
Vercel's free Hobby plan is for personal, non-commercial use, and pauses features for 30 days on overage. Cloudflare Pages' free plan has unlimited static bandwidth. Vercel is fine for private previews.

## ADR-006 Agent topology and model routing (accepted)
- **Opus orchestrator** as the main session. It plans and delegates, and never codes.
- **Opus** for the architect and the safety-reviewer.
- **Sonnet** for the implementer and reviewer.
- **Haiku** for chores, scouting and running evals.
- **Nesting off.** Details in `docs/architecture/agents.md`. `kit-integrity` enforces the routing table.

## ADR-007 Open map stack with list fallback (accepted)
MapLibre via react-map-gl, with OpenFreeMap tiles (no key). The list view works without the map, since the free tile service is provided as-is.

## ADR-008 Privacy defaults for people (accepted)
- Rescuers, fosters, transporters and wildlife handlers are published only with recorded consent.
- Home-based kinds (boarding, foster, rescuer) show the area only: coordinates rounded to 2 decimals, no street address.
- Breeders are not listed.
- Raw comments and the copied ratings column are never published.
