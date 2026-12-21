# State

## Now
- P1 done (`G1`). P2 code tasks done (`T4a`, `T4b`, `T4c`); `T4d` (human real-data import) is deferred until a CSV is available and blocks `G2` in `docs/graph/tasks.json`.
- Website code for P3–P5 (`T6` prototype, `T7` lazy-loaded map, `T8a` private report form, `T8b` Emergency & About pages, `T9a` daily publish workflow & volunteer runbook) is built and verified on fake fixtures ahead of `T4d`/`G2`; human tasks (`T4d`, `T6p`, `T8v`, `T9b`) and gates (`G2`–`G5`) remain open in `tasks.json`.
- Open: kit tests in `kit-tests/` hardcode T1 as the ready task and fail. Proposal: `docs/proposals/2026-12-20-kit-tests-track-ready-task.md`. A person applies it.

## Next
1. `T4d` (human, when CSV is ready): export sheet CSV to `data/`, run `npx tsx scripts/import-sheet.ts data/repository-<date>.csv --dry-run`, paste counts only, then run live import.
2. Human decisions & reviews: named vet review of `Emergency.tsx` (`T8v`), consent/phone checks (`T9b`), and Cloudflare/Supabase secrets for `.github/workflows/publish.yml`.
3. Close gates `G2`–`G5` once human tasks and formal reviews are complete.

## Blocked on people
- Re-send the poll's blue palette images. Needed before T3 is final.
- Sheet export for T4d (P2). Who verifies listings after launch?
- A named vet to review the emergency page (T8v, P4).
- Do listed individuals know they will be public? (consent, before launch)

## Escalations
- 2026-12-20 user: skip prototype review (T6p) for now. Not done by a person; recorded as skipped.
- 2026-12-20 user: named vet review of the emergency page (T8v) skipped for now. The page has NOT been reviewed by a vet. T9b (launch) must still wait for a person.
- 2026-12-20 user asked to remove ADR-002 and ADR-003 and to run the real-data import. Held pending explicit confirmation: both ADRs are the basis of CLAUDE.md rule 4 (no public accusation list, no home treatment), and the import touches data the kit forbids agents to read.

## Log
- 2026-12-20 09:39 T1 -> doing
- 2026-12-20 09:39 T1 -> review: scaffold + types done; verify green; reviewer pending
- 2026-12-20 09:54 T1 -> done: scaffold, types and fake-data-free app shell; reviewer PASS (static); build, app tests, evals green
- 2026-12-20 10:13 T1f -> doing
- 2026-12-20 10:13 T2 -> doing
- 2026-12-20 10:14 T1f -> done: fixtures copied to public/listings.json via dev:fixtures; evals green
- 2026-12-20 10:16 T2 -> review: reviewer PASS
- 2026-12-20 10:16 T2 -> done: geo and hours done; reviewer PASS; 46 tests and evals green
- 2026-12-20 10:16 T3 -> doing
- 2026-12-20 10:16 T5 -> doing
- 2026-12-20 10:19 T3 -> review: implementer done; reviewer PASS (minor: NaN verifiedAt, logged)
- 2026-12-20 10:19 T3 -> done: listing card and tokens; 7 card tests; reviewer PASS
- 2026-12-20 10:20 T5 -> review: implementer done; reviewer PASS; 10 search tests and evals green (re-checked by orchestrator)
- 2026-12-20 10:20 T5 -> done: search and ranking per PRD section 5; 6 golden cases; reviewer PASS
- 2026-12-20 10:23 G1 -> doing
- 2026-12-20 10:23 G1 -> done: phase 1 gate: T1 T1f T2 T3 T5 done, verify:fast green
- 2026-12-20 10:23 T4a -> doing
- 2026-12-20 10:23 T4b -> doing
- 2026-12-20 10:26 T4b -> review: implementer done; 23 import tests, evals green; reviewer pending
- 2026-12-20 10:26 T4a -> review: schema done; safety fixes applied (contact length, status check); re-review pending
- 2026-12-20 10:26 T4a -> done: schema with RLS; safety review PASS after two fixes; schema tests green
- 2026-12-20 10:27 T4b -> done: import mapping done; reviewer PASS; 23 import tests green
- 2026-12-20 10:27 T4c -> doing
- 2026-12-20 10:51 T4c -> review: safety-reviewed: force area precision on home-based kinds and test CLI zero-listings exit
- 2026-12-20 10:51 T4c -> done: toPublic and publish.ts done; safety review PASS; publish tests and verify:fast green
- 2026-12-20 16:01 T6 (scaffold) -> built and verified on fake fixtures ahead of T4d/G2 per user request (108 tests, build, verify:fast green; T4d/G2/T6 statuses unchanged in tasks.json)
- 2026-12-20 16:08 T7/T8a/T8b/T9a -> website code, CI workflow, and tests built and verified (16 test files / 116 tests, build with lazy MapView chunk, verify:fast green; human tasks & gates unchanged in tasks.json)
- 2026-12-20 16:13 ADR-002 & ADR-003 -> accepted by user in docs/DECISIONS.md; added realistic fake mock CSV fixtures/repository.mock.csv (import-sheet.ts: imported 11, dropped 1 [row 12], unrecognised 1 [row 13], noCoords 1, noHours 3)
- 2026-12-20 19:14 UI/UX redesign & DESIGN.md -> wrote canonical `DESIGN.md` (Margalla Cobalt & Multan Porcelain OKLCH), installed Tailwind v4 + `motion/react` (`LazyMotion`) + `vaul` + Radix + `Bricolage Grotesque`, redesigned `App.tsx`, all 6 pages, `Filters`, `ListingCard`, `MapView`, `AnimalIcons`, and added `tests/redesign.test.tsx`. Verified: `npm run verify:fast` ok (`graph`, `trace`, `boundaries`, `evals`), `npm run typecheck` ok, `npm run build` ok (`MapView` lazy chunk), 17/17 test files / 120/120 tests green (`npm test` 119/120 before `App.tsx` footer label fix, `npx vitest run tests/flow.test.tsx` 5/5 after).
- 2026-12-21 08:31 Hosting & launch automation -> fixed Supabase `snake_case` normalization in `scripts/publish.ts`, added `tsx` + `public/_redirects` + `public/_headers`, live footer flag (`VITE_DATA_MODE=live`), `.github/workflows/ci.yml`, dual-mode `.github/workflows/publish.yml` (`production` / `preview-fixtures`), `scripts/verify-live.mjs`, `scripts/import-to-supabase.ts`, `scripts/bootstrap-launch.ps1`, and unit tests (`tests/publish.test.ts`, `tests/verify-live.test.ts`). Verified: `npm run verify:fast` ok, `npm run typecheck` ok, `npm run build` ok (`dist/_redirects` & `dist/_headers` present), `npm test` 18/18 files / 129/129 tests passed, `npm run test:kit` 29/29 passed, `bootstrap-launch.ps1` parser ok.
- 2026-12-21 16:17 Live preview deployed -> GitHub repo `https://github.com/mibrahim2027/vsnp` created and pushed; Cloudflare API token (`vsnp-github-pages`, Pages:Edit) & `CLOUDFLARE_ACCOUNT_ID` stored in GitHub Actions secrets; fixed `vite.config.ts` (`exclude: ['kit-tests/**']`) and `publish.yml` (ensure project exists + dynamic `deployment-url`); `node scripts/verify-live.mjs https://preview.vsnp-7eb.pages.dev` -> ok (10 listings across 4 cities).
