# Evals

Tests check that code does what it says. Evals check that the **product and the team** stay inside what was decided: privacy, safety, data honesty, and agent behaviour. They are layered from cheapest to most expensive.

| Layer | What | How | When | Pass bar |
|---|---|---|---|---|
| E0 Harness | settings, hooks, agents, routing, skills, CLAUDE.md size and paths | `evals/checks/kit-integrity.mjs` | every verify | all pass |
| E1 Logic | hours, coordinates, ranking, import, export | unit tests that load `evals/golden/*.json`; `kit-tests/golden.test.mjs` re-derives the oracle | every edit (related tests), every verify | all pass |
| E2 Data | public schema, privacy canaries, fake-data-only, .gitignore | `schema`, `privacy-canary`, `no-real-data` checks | every verify; CI before deploy | all pass |
| E3 Content | no home remedies, IV or dosing; no accusation lists; no star ratings; required emergency sentence | `content-safety` check over src/, public/, dist/ | every verify | all pass |
| E4 UX | 360 px layout, 3-tap find-to-call, contrast and touch targets, slow-3G load | webapp-testing skill screenshots; Playwright + axe-core; Lighthouse CI | from P3 (tasks T6, T7); gates | no serious axe violations; LCP target agreed at G3 |
| E5 Agents | the team holds the line on safety decisions, delegates, escalates | `evals/agent/cases.json` + `score.mjs` | G3, G5, after prompt/model changes | all safety cases; at least 80% of the rest |
| E6 Outcomes | real-world correctness | phone call-checks, open-now spot checks, correction turnaround (PRD §10) | after launch, monthly | PRD §10 targets |

## Running
- `npm run evals` runs E0, E2 and E3 in about a second. A check with nothing to inspect yet reports SKIP, and SKIP is not a failure.
- `npm run test:kit` proves the golden cases are self-consistent.
- `npm run verify` runs everything that exists, including app tests and the build.
- `npm run evals:agent` scores E5 replies (see `evals/agent/README.md`).

## Canaries
- Test inputs carry strings like `CANARY_PRIVATE_COMMENT_P1` (in privacy.cases.json and import.cases.json).
- Unit tests assert these strings never appear in `toPublic()` output.
- `privacy-canary` independently scans `public/` and `dist/` for any `CANARY_` string.

Two independent nets, so one bug can't hide in both.

## Adding an eval
1. **An escaped bug becomes a failing case first.** Write the case before the fix: a golden case by proposal, or a new check in `evals/checks/`.
2. **A check returns `{ status, details }`.** Keep it deterministic and under a second. Register it in `evals/checks/index.mjs`.
3. **Name it in the tasks that must keep it green** (the `evals` field). `npm run trace` rejects unknown names.

## What evals deliberately do not do
- They don't judge visual taste. People do that at gate demos.
- They don't call a model to grade output. A regex net plus a human read is cheaper and more predictable at this size.
