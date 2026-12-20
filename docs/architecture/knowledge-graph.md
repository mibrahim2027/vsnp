# Graphs

Three small graphs give agents a map, so they don't have to read everything. All three are plain files that scripts check. A person can open them, and nothing needs a database or service.

## G1. Task graph: `docs/graph/tasks.json`
A DAG of tasks across phases P1 to P6, with one gate per delivery phase.

```json
{ "id": "T2", "phase": "P1", "agent": "implementer", "review": "reviewer", "status": "todo",
  "title": "...", "deps": ["T1"], "reqs": ["F5"], "files": ["src/domain/hours.ts"],
  "tests": ["npx vitest run tests/hours.test.ts"], "evals": ["unit"],
  "context": ["docs/implementation-plan.md#Task 2:", "docs/prd.md@F5"], "acceptance": ["..."] }
```

`npm run graph` checks these invariants:
- unique ids, known agents, known phases and statuses
- no cycles, no missing dependencies
- every delivery phase has exactly one gate
- each gate waits for every task in its phase
- every task in phase N+1 depends, directly or not, on gate N
- nothing active depends on the backlog

Commands:
- `npm run graph:ready`: what can start now, plus pairs that are unsafe to run in parallel.
- `npm run graph:draw`: writes `docs/graph/tasks.mmd`, a Mermaid view coloured by status.
- `node scripts/task.mjs card <id>`: turns a node into a task card.
- `node scripts/task.mjs set <id> <status>`: moves a node and logs it. It also enforces the review step.

## G2. Traceability graph: requirements → tasks → proof
`npm run trace` reads the requirement table in `docs/prd.md` and links it to tasks and their tests and evals. It fails when:
- a requirement has no task, or a P0 is only in the backlog
- a task cites a requirement that does not exist
- agent work names no test or eval, or an unknown eval
- a task's context reference no longer matches a heading or table row

`npm run trace:matrix` writes `docs/graph/traceability.md` for gate reviews.

## G3. Code graph: `docs/graph/code-graph.json`
`npm run boundaries` regenerates it from the import statements in `src/` and `scripts/` and checks these layer rules:

| From | May import |
|---|---|
| `src/domain/` | `src/domain/` only, and no React, MapLibre or Supabase packages |
| `src/components/` | domain, components, theme |
| `src/pages/` | domain, components, pages, data |
| `src/data*` | domain |
| `scripts/` | `src/domain/`, scripts |

It also fails on import cycles, unresolvable relative imports, and any mention of a service-role key in `src/`.

`node scripts/code-graph.mjs --why src/domain/hours.ts` prints what a file imports and what imports it. That's the scout's first stop and the architect's blast-radius check. The post-edit hook runs the boundary check after every source edit.

## Why these three, and not a vector index
The repository is small, and the important questions are structural. What is ready? What proves F5? What breaks if hours.ts changes? Exact graphs answer those questions exactly. Embedding search answers "what looks similar", which is not what a builder needs here.

If the codebase grows past a few hundred files, that's the time to add semantic search for prose docs.
