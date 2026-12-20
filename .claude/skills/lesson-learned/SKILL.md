---
name: lesson-learned
description: Turn a mistake into a lasting fix by climbing the promotion ladder (note, rule, test or eval, hook). Use after any bug that escaped review or a gate, any repeated agent mistake, or when the person corrects the same thing twice.
---
# Lesson learned

The aim is that no mistake happens three times. Each rung is stronger and more expensive than the last.

| Rung | Where | Use when |
|---|---|---|
| 1. Note | `docs/LESSONS.md` entry | first time, cause understood |
| 2. Rule | one line in `CLAUDE.md` or an agent prompt | it happened twice, or one line of guidance prevents it |
| 3. Test or eval | unit test, golden case (person edits), or a check in `evals/checks/` | it can be detected automatically |
| 4. Hook | `.claude/hooks/` (person approves) | it must never happen, and detection is cheap and exact |

## Steps
1. Write the entry in docs/LESSONS.md: what happened, the root cause (not the symptom), and what would have caught it.
   Format: `- [ ] L-<nnn> <date> <one line> | cause: ... | catch: ... | rung: 1`
2. Choose the lowest rung that would have caught it **reliably**. Prompts drift and checks don't, so prefer a test or eval over a rule.
3. Make the change as a normal task:
   - Rungs 2 and 3: create the task in tasks.json via the orchestrator, then run `npm run graph && npm run trace`.
   - Rung 4, or golden-case edits: write a proposal in `docs/proposals/` for the person, because hooks and golden files are protected.
4. When it is in place, tick the box and set `rung:` to the new level.
5. CLAUDE.md must stay under 150 lines. If a new rule would push it over, move detail into docs/ and leave a pointer.
