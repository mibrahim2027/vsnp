# Agent architecture

One planner, specialist workers, separate reviewers. Expensive judgement (Opus) is spent on deciding and checking. Volume work goes to cheaper models (Sonnet, Haiku).

```mermaid
graph TD
  H[Person] <--> O[orchestrator<br/>opus, effort high<br/>main session]
  O -->|task card| I[implementer<br/>sonnet]
  O -->|task card| C[chore-runner<br/>haiku]
  O -->|question| S[scout<br/>haiku, read-only]
  O -->|run checks| E[eval-runner<br/>haiku, read-only]
  O -->|diff + card| R[reviewer<br/>sonnet, read-only]
  O -->|diff + card| SR[safety-reviewer<br/>opus, read-only]
  O -->|stuck or hard call| A[architect<br/>opus, read-only]
  I -.report.-> O
  R -.PASS/CHANGES.-> O
  SR -.PASS/BLOCK.-> O
  A -.diagnosis/ADR.-> O
```

## How it runs in Claude Code
- `.claude/settings.json` sets `"agent": "orchestrator"`, so a plain `claude` starts the main session as the orchestrator. That agent's prompt **replaces** Claude Code's default system prompt, so `orchestrator.md` has to be complete on its own.
- The other agents are subagents in `.claude/agents/`. The orchestrator calls them with the Agent tool.
- `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1` turns nesting off. Only the orchestrator delegates; subagents can't fan out further.
- Each agent sets `model` and `effort` in its frontmatter. Subagents can't change thinking; they inherit the main session's.
- `omitClaudeMd: true` on scout and eval-runner saves tokens. Their prompts carry the few rules they need.
- `kit-integrity` (in `npm run evals`) fails if a model drifts from the routing table below, or if a read-only agent gains Write/Edit.

## Roster

| Agent | Model / effort | Tools | Use for | Never |
|---|---|---|---|---|
| orchestrator | opus / high | Agent, Read, Glob, Grep, Bash, Edit, Write, Skill | choosing work, task cards, gates, state, talking to the person | editing src/, tests/, scripts/, evals/ |
| architect | opus / high | read-only + Bash | ADRs, trade-offs, diagnosing a task that failed twice | writing code |
| safety-reviewer | opus / high | read-only + Bash | privacy, publishing, RLS, secrets, CI, report form, emergency/about text | approving without running the tests |
| implementer | sonnet / medium | + Edit, Write, Skill | one task, test first | touching files outside its card |
| reviewer | sonnet / medium | read-only + Bash | fresh-eyes review against the card | rewriting the code |
| chore-runner | haiku / low | + Edit, Write | fixtures, renames, npm scripts, docs tidying | anything needing judgement |
| scout | haiku / low | read-only + Bash | "where is / what uses / summarise" | reading data/, .env, node_modules |
| eval-runner | haiku / low | Read, Bash, Grep | running verify and evals, short failure summaries | fixing or interpreting |

Effort for the orchestrator: `high` for planning, gates and anything safety-related. For long routine stretches (several chore tasks in a row), you can drop it to `medium` in `orchestrator.md`. Change it back before a gate.

## Routing rules

Route on four questions, in this order:

1. **Could a mistake hurt someone or leak data?** If yes, the safety-reviewer is mandatory (the task's `review: safety-reviewer`).
2. **Is the right answer unclear, or did it fail twice?** Then the architect decides first.
3. **Is it clear, but needs reasoning about code?** Then the implementer.
4. **Is it mechanical, with an exact spec?** Then the chore-runner.

Reading and summarising goes to scout or eval-runner, so long outputs never land in the orchestrator's context.

## Escalation ladder (no infinite loops)

| Situation | Next step |
|---|---|
| haiku agent fails or says "needs sonnet" | same task to implementer |
| implementer fails the same acceptance line twice | architect diagnoses, then implementer retries with the diagnosis |
| reviewer CHANGES twice on the same task | architect reviews the approach |
| safety-reviewer BLOCK | fix and re-review; no cap, never bypass |
| architect cannot resolve, or the fix needs a spec change | stop and ask the person |
| Stop hook blocked 3 times | hook lets it stop and logs it in STATE.md; the person looks |

Every step up is logged in `docs/STATE.md` with its reason. Repeated escalations of the same kind are a lesson (`lesson-learned` skill).

## Handoff contract

**In: the task card** (`node scripts/task.mjs card <id>`). It holds the goal, acceptance criteria, allowed files, tests and evals, hard rules, and extracted context (capped at about 6,000 characters per excerpt). The card is the whole briefing, so agents don't go browsing.

**Out: the report.** At most 150 words:
- each acceptance line, done or not
- files changed
- commands run, with pass/fail counts
- assumptions
- what to look at first

Reviewers answer PASS/CHANGES (or PASS/BLOCK) with file:line findings.

The orchestrator **always re-runs `npm run verify:fast` itself**. A report is a claim; verify is the evidence.

## Parallelism
- `task.mjs ready` flags pairs of tasks that share files. Only tasks with no shared files may run together, at most 3 at once.
- For risky parallel work, add `isolation: worktree` to a copy of the implementer definition. Each run then gets its own git worktree, and the orchestrator merges.
- The graph has natural parallel points: after T2, T3 and T5 can run side by side; in P4, T7, T8a and T8b can too.

## Cost shape (rough guide, not measured)

Opus turns are fewer but bigger: planning, cards, reviews of risky diffs, gates. Most tokens should go to Sonnet implementers. Haiku handles anything that is mostly reading output.

If the orchestrator starts reading whole files or long logs, context engineering has failed: route the reading through scout or eval-runner instead.

## Anti-patterns
- The orchestrator "just quickly" fixing code. It loses its overview, and nothing reviews the change.
- Passing whole documents instead of cards.
- Retrying the same model on the same failure a third time.
- A reviewer reviewing its own work (always use a fresh subagent).
- Weakening a test, hook or golden case to get green. The guards block most of this; the rest is a rule.
