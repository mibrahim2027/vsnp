# Master plan

**Goal:** a mobile-first website where someone who finds an animal in Pakistan picks the animal and their place and gets ranked, honest options: vets, rescuers, transporters, fosters, shelters, each with a call button, hours or "unknown, call first", and how recently someone checked it.

**Sources of truth:**
- What and why: `docs/prd.md` and `docs/brain.md`
- How, per task: `docs/implementation-plan.md`
- Order and status: `docs/graph/tasks.json`
- Now: `docs/STATE.md`

## Phases

| Phase | Plan | Outcome | Gate | Needs from people |
|---|---|---|---|---|
| P1 Foundation | `01-foundation.md` | domain logic (hours, distance, ranking) proven by golden cases; app shell builds; fixtures | G1 | none |
| P2 Data | `02-data.md` | schema with RLS; import and public export with privacy guarantees; real data imported (unpublished) | G2 | sheet export (T4d) |
| P3 Prototype | `03-prototype.md` | clickable finder on fake data, shown to the team | G3 | team review and decisions (T6p) |
| P4 Map, forms, content | `04-map-forms.md` | map, private report form, emergency and about pages | G4 | vet review of emergency page (T8v) |
| P5 Launch | `05-launch.md` | daily publish to Cloudflare Pages, launch checklist | G5 | launch gate (T9b) |
| P6 Backlog | (re-plan later) | PRD P1/P2 items F12 to F17 | none | none |

```
T1 ─┬─ T1f ───────────────┐
    └─ T2 ─┬─ T3 ─────────┤
           └─ T5 ─────────┴─ G1 ─┬─ T4a ─┐
                                 └─ T4b ─┼─ T4c ─┐
                                         └─ T4d ─┴─ G2 ── T6 ── T6p ── G3 ─┬─ T7 ───────┐
                                                                           ├─ T8a ──────┤
                                                                           └─ T8b ─ T8v ┴─ G4 ── T9a ── T9b ── G5
```
`npm run graph:draw` renders the live version, with statuses, in `docs/graph/tasks.mmd`.

## Parallel points
- After T2: T3 and T5.
- In P2: T4a and T4b.
- In P4: T7, T8a and T8b.

Always confirm with `npm run graph:ready`, which flags shared files.

## Critical path and risk
- **Critical path:** T1 → T2 → T5 → G1 → T4b → T4c → G2 → T6 → G3 → T8b → T8v → G4 → T9a → T9b.
- **People are the long poles:** T4d (sheet export), T6p (team decisions), T8v (vet review), T9b (consents and phone checks). Ask for each one early. The orchestrator raises them in STATE.md "Blocked on people" as soon as the phase starts.
- **The P3 decisions** (red list, Urdu, name and domain, palette) can change P4 scope. Re-plan P4 after G3 if they do.

## Model budget by phase (guide)
| Phase | Opus | Sonnet | Haiku |
|---|---|---|---|
| P1 | cards, gate, architect if hours parsing stalls | T1, T2, T3, T5 + reviews | T1f, eval runs |
| P2 | safety reviews of T4a and T4c, gate | T4a, T4b, T4c | eval runs, import report summaries |
| P3 | gate, agent evals | T6 + review | screenshots and checks via eval-runner |
| P4 | safety reviews of T8a and T8b, gate | T7, T8a, T8b | fixture and copy chores |
| P5 | safety review of T9a, gate, agent evals | T9a | runbook tidying |

## Definition of done (whole project, v1)
- Every P0 requirement shows as done in `npm run trace:matrix`, with passing tests.
- `npm run verify` is green, and CI refuses to deploy otherwise.
- All five gates passed, with evidence in STATE.md.
- Launch-gate items (T9b) signed off by people.
