# P2 Data pipeline

**Outcome:** the team's sheet can be imported safely into Postgres, and a public JSON can be produced that can't leak private fields. Real rows are imported but unpublished.

## Tasks
| Id | Agent | Review | Depends | Notes |
|---|---|---|---|---|
| T4a | implementer | **safety-reviewer** | G1 | `supabase/schema.sql` with RLS. The test reads the SQL text and asserts the policies, so it runs without a database. |
| T4b | implementer | reviewer | G1 | `mapRow`, `normalizePhones`, `parseSpecies` against `evals/golden/import.cases.json`. The dry-run report prints counts and row numbers only. |
| T4c | implementer | **safety-reviewer** | T4b | `toPublic` + `scripts/publish.ts` against `evals/golden/privacy.cases.json`. Explicit field list; fail on 0 listings. |
| T4d | **person** | none | T4a, T4b | Export the Repository tab to `data/`, dry-run, paste the counts, then run for real. See the import-city-data skill. |
| G2 | orchestrator | none | all above | phase-gate skill; confirm both safety PASSes |

T4a and T4b can run in parallel.

## Supabase setup (person, once)
1. Create a free project.
2. In the SQL editor, run `supabase/schema.sql`.
3. Store `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as GitHub repo secrets (needed for T9a), and locally in `.env` for the import. `.env` is gitignored and agents are blocked from reading it.
4. The anon key goes into the site build later (it is public by design; RLS protects the data).

## Watch for
- **The header with a trailing space** ("Services/Species they take in "). Match headers by trimmed prefix.
- **Multi-type cells** ("Animal clinic, Pet Supplies").
- **The import report leaking values.** The safety-reviewer checks that it prints counts and row numbers only.
- **Coordinates for home-based kinds.** Rounded to 2 decimals (about 1 km), address removed.

## Exit criteria
- [ ] `npm run verify` green
- [ ] safety-reviewer PASS recorded for T4a and T4c
- [ ] with the anon key, selecting from `listings` and `submissions` returns nothing, and inserting into `submissions` works (person ran it; result in STATE.md)
- [ ] the dry-run counts for the real sheet are in STATE.md (counts only)
- [ ] every imported row is `published = false`
