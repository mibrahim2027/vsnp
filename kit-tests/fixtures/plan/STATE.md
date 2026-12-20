# State

## Now
- T1 done: Vite React TS app, strict types, placeholder page. Build, app tests and evals green.
- Next: T1f (fixtures) and T2 (hours/coords) can run in parallel.
- Open: kit tests in `kit-tests/` hardcode T1 as the ready task and fail. Proposal: `docs/proposals/2026-12-20-kit-tests-track-ready-task.md`. A person applies it.

## Next
1. T1f wire fake fixtures into public/listings.json (haiku)
2. T2 hours/coords (sonnet), in parallel with T1f
3. T3 card and T5 search, in parallel, then gate G1

## Blocked on people
- ADR-002 (red list) and ADR-003 (no home treatment): team to confirm. Needed before P4.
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
