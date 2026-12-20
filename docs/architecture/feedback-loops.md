# Feedback loops

Each loop catches a different class of mistake at the cheapest point. The inner loops are fast and automatic; the outer ones are slow and involve people.

```mermaid
graph LR
  L0[L0 Guard<br/>before an action] --> L1[L1 Edit<br/>seconds after an edit]
  L1 --> L2[L2 Task<br/>verify + review]
  L2 --> L3[L3 Gate<br/>phase exit]
  L3 --> L4[L4 Field<br/>after launch]
  L4 --> L5[L5 Learn<br/>promotion ladder]
  L5 -.new rule/test/hook.-> L0
```

| Loop | Trigger | Signal | Who acts | Cap / escalation |
|---|---|---|---|---|
| L0 Guard | before Bash, Write or Edit | `guard-bash`, `guard-paths` hooks; permission deny rules | the tool call is refused with a reason | none; the person can override with `VSNP_ALLOW_PROTECTED=1` |
| L1 Edit | after each Write or Edit under src/, scripts/, tests/ | `post-edit` hook: boundary check, then `vitest related` | the same agent, in the same turn | the agent's 3-try limit |
| L2 Task | task reaches review | `verify:fast` run by the orchestrator; reviewer or safety-reviewer | the implementer fixes findings | 2 review rounds, then the architect |
| L2b Stop | the agent tries to end a turn with uncommitted changes | `stop-verify` hook runs `verify --fast` | the agent keeps working | 3 stops, then STATE.md note for the person |
| L3 Gate | gate task ready | full `verify`, evals, trace matrix, exit criteria, human demo, agent evals (G3, G5) | the orchestrator turns gaps into tasks | the gate stays open until green |
| L4 Field | after launch | reports and corrections, call-checks of phone numbers, open-now accuracy samples | volunteers through the table editor; the orchestrator plans fixes | weekly review |
| L5 Learn | escaped bug, repeated correction | `docs/LESSONS.md` | the lesson-learned skill | climb a rung until it stops recurring |

## L0 Guard
These block the actions that are expensive to undo:
- recursive deletes
- force pushes and hard resets
- blanket `git add`
- reading `.env` or `data/`
- deploying by hand
- editing the spec, the oracle or the guardrails
- real-looking phone numbers
- a service-role key in browser code

## L1 Edit
Feedback arrives seconds after the mistake, while the agent still has the change in mind. Keep it fast: boundary checks take milliseconds, related tests a few seconds. Set `VSNP_SKIP_RELATED_TESTS=1` if a slow suite makes editing painful. The Stop hook still catches it later.

## L2 Task
Done means three things:
- The acceptance lines are proven by a named test or eval.
- `verify:fast` is green, run by the orchestrator, not just claimed by the agent.
- The required review is PASS.

`task.mjs` enforces the order: a task with a reviewer can only move `review` → `done`.

## L3 Gate (G1 to G5)
Run with the phase-gate skill. A gate checks the product against the PRD, not just the code against itself:
- the trace matrix
- the exit criteria in the phase plan
- a demo to a person
- the team decisions due in that phase

## L4 Field
After launch, the product's correctness depends on the data:
- **Corrections inbox.** Target: handled within 7 days (PRD §10).
- **Monthly call-check.** Call a sample of 20 published numbers.
- **Open-now spot check.** Night-capable vets in Karachi, Lahore and Islamabad.

Problems found become data fixes (volunteers) or tasks (orchestrator).

## L5 Learn
See the lesson-learned skill. A test beats a reminder: rules in prompts drift, checks do not.

## Metrics worth watching (from STATE.md log lines)
- **First-pass review rate:** tasks done without a CHANGES round.
- **Escalations per phase,** and why.
- **Stop-hook blocks per task.** If high, the L1 loop is too slow or the card is unclear.
- **Lessons promoted vs open.**
