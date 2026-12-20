# VSNP website

A mobile-first directory for Pakistan. Someone who finds an animal picks the animal and their place, and gets ranked, honest options: vets, rescuers, transporters, fosters, shelters. Each has a call button, hours (or "unknown, call first"), and when someone last checked it. Volunteer project: cheap to run, easy to maintain.

## Read this way
- Live state: `docs/STATE.md`. Plan as a graph: `docs/graph/tasks.json` (via `node scripts/task.mjs`).
- Product: `docs/prd.md` (what) and `docs/brain.md` (why, risks). Both are person-edited only.
- How to build each task: `docs/implementation-plan.md`. Phases: `docs/plans/`.
- Team and routing: `docs/architecture/agents.md`. Context rules: `docs/architecture/context-engineering.md`.
- Loops, graphs, evals: `docs/architecture/feedback-loops.md`, `docs/architecture/knowledge-graph.md`, `docs/architecture/evals.md`.
- Libraries and skills to reuse: `docs/architecture/reuse-catalog.md`. Decisions: `docs/DECISIONS.md`.
- Do not read whole folders. Ask the scout, or run `node scripts/code-graph.mjs --why <file>`.

## Non-negotiables
1. **Unknown stays unknown.** Blank hours or species are never "closed" or "does not treat" (ADR-004).
2. **Private stays private.** Never in public output: comments, ratings, consent flags, reports, reporter contact. Public objects are built from an explicit field list.
3. **People's safety.** Individuals are published only with consent. Home-based helpers show the area only, no address. No breeders.
4. **No public accusation lists**, no home-treatment, IV or dosing content, no star ratings (ADR-002, ADR-003). Reversing one needs the person to confirm in their own words.
5. **Fake data only** in the repo. Fake phone numbers contain seven zeros in a row (`+923000000001`).
6. **Never read `data/` or `.env`.** Real-data steps are human tasks (import-city-data skill).
7. **Never weaken a guardrail to get green:** no editing golden cases, hooks, settings or tests to pass, no `--no-verify`. Write a proposal in `docs/proposals/` instead.

## Workflow
- The main session is the **orchestrator** (Opus). It plans, writes task cards, delegates, verifies and records. It does not edit src/, tests/, scripts/, evals/.
- One task at a time, from `node scripts/task.mjs ready`. Parallel only if it reports no shared files.
- **Test first.** Golden cases in `evals/golden/` are the oracle; tests load them.
- Done means:
  - every acceptance line is proven
  - `npm run verify:fast` is green, run by the orchestrator
  - the required review is PASS
  - status is moved with `task.mjs set`
  - the commit names its files explicitly
- **Escalate, don't loop.** Haiku fails once → Sonnet. Sonnet fails twice on the same line → architect. Still stuck → ask the person.

## Commands
```
npm run verify:fast     graph + trace + boundaries + evals   (~1 s)
npm run verify          + kit tests, typecheck, app tests, build
npm run graph:ready     what can start now
node scripts/task.mjs card <id> | set <id> <status> [note]
npm run evals           E0 harness, E2 data, E3 content
npm run test:kit        golden cases are self-consistent
npm run graph:draw      Mermaid view of the plan -> docs/graph/tasks.mmd
```

## Stack (decided)
- Vite + React + TypeScript (strict), React Router, Vitest + Testing Library.
- Tailwind + shadcn/ui primitives, Lucide icons, Fontsource fonts.
- MapLibre via react-map-gl, with OpenFreeMap tiles.
- Supabase Postgres with RLS; Cloudflare Pages; GitHub Actions daily publish.
- Layers: `src/domain` is pure logic, with no React, MapLibre or Supabase; `scripts/code-graph.mjs` enforces this.

## UI rules
- 360 px first, 44 px touch targets, WCAG AA contrast.
- Status as text plus colour, never colour alone.
- Respect `prefers-reduced-motion`.
- Colours and fonts come from tokens in `src/theme.css` only; at most two font families.
- Plain, kind copy for a stressed person on a phone.
- Local strays and the team's own photos; no stock pedigree pets.

## Writing code
- Small files (under about 300 lines). Greppable names. No dead code, no commented-out code.
- Change only the files your task card lists. Need another? Say so in your report.
- Reports to the orchestrator: 150 words or fewer, no code dumps.

## Hooks you will meet
- `guard-bash`, `guard-paths` refuse destructive or forbidden actions.
- `post-edit` runs boundary checks and related tests after edits.
- `stop-verify` won't let a turn end with a red `verify:fast`.
- `session-context` re-injects state after start, clear and compact.

Read their message, and fix the cause.
