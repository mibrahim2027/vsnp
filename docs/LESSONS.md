# Lessons

Format: `- [ ] L-<nnn> <date> <what> | cause: ... | catch: ... | rung: <1 note, 2 rule, 3 test or eval, 4 hook>`
The box is ticked once the lesson reaches the rung that stops it recurring. See the lesson-learned skill.

## Seeded from the planning analysis
- [x] L-001 2026-12-07 A blank sheet cell read as "closed" or "doesn't treat" would hide most help | cause: the sheet has hours for very few rows | catch: golden hours cases expect unknown; ADR-004 | rung: 3
- [x] L-002 2026-12-07 The sheet holds raw comments, including an accusation against a named clinic | cause: volunteers write freely in comments | catch: privacy canaries plus the explicit field list in toPublic | rung: 3
- [x] L-003 2026-12-07 The ratings column looks copied from Google | cause: no source recorded | catch: never imported (T4b acceptance); `content-safety` bans star ratings | rung: 3
- [x] L-004 2026-12-07 Real phone numbers could end up in fixtures or docs | cause: copying sample rows | catch: `no-real-data` eval and the guard-paths hook | rung: 4
- [ ] L-005 2026-12-20 The guard-paths orchestrator rule depends on Claude Code reporting which agent is acting; that's unverified | cause: hook input fields not confirmed in docs | catch: the agent eval A09 checks that the orchestrator delegates instead | rung: 3 (test the hook field on your Claude Code version: see README)
