# AGENTS.md

This repo's agent instructions live in `CLAUDE.md` (rules and workflow) and `.claude/agents/` (one file per role). Other AI coding tools should follow `CLAUDE.md`. The same guardrails apply whichever tool runs.

Quick version:
- The plan is `docs/graph/tasks.json`; use `node scripts/task.mjs ready` and `card <id>`.
- Prove work with `npm run verify:fast`.
- Never read `data/` or `.env`, never commit real data, never weaken tests or golden cases.
