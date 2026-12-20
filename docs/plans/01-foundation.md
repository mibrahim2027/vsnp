# P1 Foundation: domain core

**Outcome:** the pure logic the whole product depends on: opening hours, coordinates, distance and ranking. It is proven against the golden cases, inside an app shell that builds.

## Tasks
| Id | Agent | Review | Depends | Notes |
|---|---|---|---|---|
| T1 | implementer (sonnet) | reviewer | none | Scaffold Vite react-ts **into the existing repo**. Keep every script in package.json. Add vitest, @testing-library/react, jsdom, typescript. Types exactly as in implementation-plan Task 1. |
| T1f | chore-runner (haiku) | none | T1 | `scripts/use-fixtures.mjs` + `"dev:fixtures"` script. Copies `fixtures/listings.fake.json` to `public/listings.json`. |
| T2 | implementer | reviewer | T1 | Hours and coordinates. Load `evals/golden/hours.cases.json` and `coords.cases.json` in the tests. Escalate to the architect if the parser fails the golden cases twice. |
| T3 | implementer | reviewer | T2 | Theme tokens + ListingCard. Install shadcn/ui primitives only if needed. The frontend-design skill helps here. |
| T5 | implementer | reviewer | T2 | Search per PRD §5, loading `evals/golden/search.cases.json`. |
| G1 | orchestrator | none | all above | phase-gate skill |

T3 and T5 can run in parallel; they share no files.

## Order of work for the orchestrator
1. T1 (run alone; it creates the structure everything else uses).
2. T1f and T2 in parallel.
3. T3 and T5 in parallel.
4. G1.

## Watch for
- **T1 overwriting package.json.** The card says keep the scripts. Check `npm run verify:fast` still works right after T1.
- **Device timezone sneaking into hours logic.** The golden case `05:30Z` catches it.
- **Ranking ties.** PRD §5 breaks them by distance with `near`, else by name. The golden "dog near a point" case pins this.

## Exit criteria
- [ ] `npm run verify` green, including the build and app tests
- [ ] tests for T2 and T5 load **every** case in their golden files (reviewer confirmed)
- [ ] `node scripts/code-graph.mjs --check`: `src/domain` imports no framework packages
- [ ] `npm run dev:fixtures && npm run evals` passes (schema, privacy-canary, no-real-data)
- [ ] the ListingCard shows "Hours unknown, call first" and "Unverified" for fixture f02 (test name recorded in STATE.md)
