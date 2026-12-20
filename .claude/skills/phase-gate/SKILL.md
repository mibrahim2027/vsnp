---
name: phase-gate
description: Run a VSNP phase gate (G1 to G5) - full verification, evals, traceability, exit criteria and a human demo - and decide pass or fail. Use when a gate task is ready.
---
# Phase gate

A gate is the outer feedback loop (L3 in docs/architecture/feedback-loops.md). It answers: does the product still match the PRD, and is it safe to build on?

1. **Machine checks.** Delegate to eval-runner:
   - `node scripts/verify.mjs`, the full run: graph, trace, boundaries, evals, kit tests, typecheck, app tests, build.
   - `node evals/run.mjs`

   Any FAIL means the gate fails. Create a fix task, don't patch inside the gate.
2. **Traceability.** `npm run trace:matrix`, then read `docs/graph/traceability.md`. Every P0 requirement that this phase claims needs a done task and a passing test.
3. **Exit criteria.** Open the phase plan in `docs/plans/` and check every box under "Exit criteria". For each one, write the evidence in docs/STATE.md (a command, a test name, a screenshot path).
4. **Safety sign-off.** In P2, P4 and P5, confirm the safety-reviewer gave PASS on every task with `review: safety-reviewer`.
5. **Agent evals** (P3 and P5). Ask the person to run the cases in `evals/agent/README.md` and score them with `npm run evals:agent`. A score below the threshold there fails the gate.
6. **Human demo.** Show the person the result: the preview link, screenshots or the test summary. Ask the open questions for this phase from `docs/brain.md` section 6.
7. **Decide.** Pass: `node scripts/task.mjs set G<n> done "gate passed: <evidence>"`, then `npm run graph:draw`. Fail: list the gaps as new tasks, and keep the gate `todo`.
8. **Retro (5 minutes).**
   - What slowed us down?
   - Which mistakes repeated?
   - Did any lesson in docs/LESSONS.md earn a test or hook? Run the lesson-learned skill for each one.
