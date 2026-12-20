# Proposals

Agents can't edit `docs/prd.md`, `docs/brain.md`, `evals/golden/**` or `.claude/settings.json` and `.claude/hooks/`. When one of those needs to change, the agent writes a proposal here instead, and a person applies it.

File name: `YYYY-MM-DD-<topic>.md`

```markdown
# <what should change>
Target file: evals/golden/search.cases.json
Why: <the bug, decision or gap>
Exact change: <the diff or the new case, in full>
What would break if we don't: <...>
Proposed by: <agent>, task <id>
```

To apply one:
1. Read the proposal.
2. Edit the file yourself, or start Claude with `VSNP_ALLOW_PROTECTED=1 claude` for that one change.
3. Run `npm run verify`.
4. Move the proposal to `docs/proposals/done/`.
