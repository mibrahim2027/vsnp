---
name: next-task
description: Orchestrator routine for picking, delegating, verifying and closing the next VSNP task. Use at the start of a session, after /clear, or when the person says "continue", "next" or "keep going".
---
# Next task

1. **Orient (no reading sprees).**
   - `node scripts/task.mjs ready`
   - Read only the Now/Next/Blocked part of `docs/STATE.md` (the SessionStart hook usually injected it already).
   - If something is `doing` or `review`, finish that first.
2. **Choose.** Prefer, in order: tasks the person asked for; tasks that unblock a gate; safety-critical tasks; the rest. Human tasks: give the person a short checklist and pick an agent task to run meanwhile.
3. **Start.** `node scripts/task.mjs set <id> doing`
4. **Delegate.** `node scripts/task.mjs card <id>`. Send the card verbatim to the agent in the task's `agent` field. Add only what the person said that the card lacks.
5. **Check.** `npm run verify:fast` (or delegate to eval-runner when output may be long). Read the implementer's report against each acceptance line.
6. **Review.** If `review` is not `none`:
   - `node scripts/task.mjs set <id> review`
   - Send the card plus `git diff --stat` and the changed file list to that reviewer, in a fresh subagent.
   - CHANGES/BLOCK: send the findings to the implementer, then review again. Maximum 2 rounds, then the architect.
7. **Close.**
   - `node scripts/task.mjs set <id> done "<summary>"`
   - Update the Now/Next sections of `docs/STATE.md`.
   - `git add` the changed files by name, then `git commit -m "<id>: <summary>"`.
8. **Hygiene.** If the conversation is long, tell the person: "State is saved; run /clear and say continue."

Escalation: haiku failed once, or sonnet failed the same line twice: see the orchestrator's routing rules. Log every escalation in STATE.md.
