# VSNP build kit

Starter repo for building the Vet and Shelter Network of Pakistan website with Claude Code, using an orchestrator and cheaper worker models.

```
Opus  orchestrator   plans, writes task cards, delegates, verifies, runs gates   (main session)
Opus  architect      hard calls, diagnosing stuck tasks                          (read-only)
Opus  safety-reviewer privacy / publishing / emergency-text reviews              (read-only)
Sonnet implementer   builds one task, test first
Sonnet reviewer      fresh-eyes review                                           (read-only)
Haiku chore-runner   mechanical edits with an exact spec
Haiku scout          "where is X" lookups                                        (read-only)
Haiku eval-runner    runs verify/evals, short failure summaries                  (read-only)
```

## Start

```bash
cd vsnp-kit
git init && git add . && git commit -m "kit"      # the Stop hook skips verify on a clean tree
claude                                             # starts as the orchestrator (settings.json: "agent")
```

First message to the orchestrator: `continue`. It reads the state, picks T1 and delegates it.

Inside Claude Code, check that everything loaded:
- `/agents` lists the 8 agents with their models.
- `/hooks` lists SessionStart, PreToolUse (2), PostToolUse and Stop.
- Ask: "which model are you, and which agent would you give the hours parser?" Expect "orchestrator on Opus; implementer (Sonnet)".

Needs Node 20+ and a recent Claude Code. If `claude` starts as a plain session instead of the orchestrator, run `claude --agent orchestrator`.

## Daily use

| You want | Do |
|---|---|
| Keep building | say `continue` (or run the next-task skill) |
| See the plan | `npm run graph:ready`, `npm run graph:draw` then open `docs/graph/tasks.mmd` |
| Check health | `npm run verify` (full) or `npm run verify:fast` (about 1 s) |
| Reset context | `/clear`. State is on disk; the SessionStart hook re-injects it |
| Change a protected file | write a proposal (`docs/proposals/`) or start with `VSNP_ALLOW_PROTECTED=1 claude` |
| Skip the slow related-tests hook | `VSNP_SKIP_RELATED_TESTS=1` |

Tasks marked **person** (T4d, T6p, T8v, T9b) are for you and the team. The orchestrator will tell you exactly what to do.

## Install the skills worth having

```bash
npx skills add https://github.com/anthropics/skills --skill webapp-testing
npx skills add https://github.com/anthropics/skills --skill frontend-design
```
Read each SKILL.md before trusting it. See `docs/architecture/reuse-catalog.md` for UI and map libraries.

## What is in here

```
CLAUDE.md                    rules every agent sees (72 lines)
.claude/agents/              8 roles, each with model, tools, prompt
.claude/skills/              next-task, phase-gate, lesson-learned, import-city-data, add-listing-kind
.claude/hooks/               guard-bash, guard-paths, post-edit, stop-verify, session-context
.claude/settings.json        orchestrator as main agent, permissions, hook wiring
docs/prd.md, brain.md        product spec and reasoning (person-edited only)
docs/implementation-plan.md  how to build each task
docs/plans/                  master plan + phase plans P1..P5 with exit criteria
docs/graph/tasks.json        the plan as a graph (28 tasks, 5 gates)
docs/architecture/           agents, context-engineering, feedback-loops, graphs, evals, reuse catalog
docs/STATE.md, DECISIONS.md, LESSONS.md   live memory
scripts/                     graph, trace, code-graph, task, verify
evals/                       checks, golden oracle cases, agent behaviour cases
fixtures/                    10 fake listings
kit-tests/                   28 tests for the harness itself
```

## Honest limits (check these on your Claude Code version)

I verified the formats against the Claude Code docs and tested every script and hook with simulated input. I could not run Claude Code itself here, so these are untested:

1. **`agent_type` in the hook payload.** `guard-paths` uses it to stop the orchestrator editing product code. If your version does not send it, that rule does nothing; the orchestrator prompt and agent eval A09 still cover it. Check: log `input` in the hook once.
2. **Hook `timeout` field and the `Stop` hook's `stop_hook_active`.** The loop guard uses its own counter file, so it works either way.
3. **Subagent depth.** `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1` is set in `settings.json`. If your version ignores `env` there, export it in your shell.
4. **Regex agent evals** are a coarse net. Read failures before changing anything.
5. **No app code yet.** `npm run verify` skips typecheck, app tests and build until T1 creates them. When T1 scaffolds Vite, it must keep the existing `package.json` scripts; the card says so, and `verify` fails if they vanish.

## Rules the kit enforces
Unknown stays unknown. Private data never in public output. No public accusation list, no home-treatment content, no star ratings (decisions ADR-002 and ADR-003 still need the team's confirmation). Fake data only. Agents never read `data/` or `.env`.

## Volunteer runbook

All listings live in the Supabase `listings` table and start unpublished (`published = false`).

1. **Approve a listing:** Open the row in the Supabase Table Editor, confirm the details, and set `published = true`. For individuals (`rescuer`, `foster`, `transporter`, `wildlife`), also confirm recorded consent and set `consent = true` before publishing.
2. **Verify a listing:** Call the phone number to confirm hours, species, and address, then set `verified_at` to today's date (`YYYY-MM-DD`).
3. **Delist a listing:** Set `published = false` (or `consent = false` for an individual). Never delete rows needed for audit history.
4. **Publish immediately:** In GitHub, open **Actions > Publish VSNP Directory > Run workflow**. The workflow exports only published rows, refuses to deploy if 0 listings are exported or `verify:fast` fails, and deploys `dist/` to Cloudflare Pages.
