# P5 Deploy and launch

**Outcome:** a daily, automated, gated publish to Cloudflare Pages, and a launch the people responsible have signed off.

## Tasks
| Id | Agent | Review | Depends | Notes |
|---|---|---|---|---|
| T9a | implementer | **safety-reviewer** | G4 | `.github/workflows/publish.yml`: daily cron + manual run. Steps: publish → `npm run verify` → build → deploy. Refuses on 0 listings or any failure. Runbook in README. |
| T9b | **person** | none | T9a, T4d, T8v | Launch checklist below. |
| G5 | orchestrator | none | T9a, T9b | phase-gate skill + agent evals |

## Launch checklist (T9b, people)
- [ ] Red-list decision made and recorded (ADR-002)
- [ ] Every listed individual (rescuer, foster, transporter, wildlife handler) has consented; consent recorded in the table
- [ ] At least two volunteers own corrections, with a 7-day target
- [ ] Every published phone number called in the last 30 days
- [ ] The vet-approved emergency page is live
- [ ] Domain decided (pages.dev subdomain or custom); the owner of the registrar account named
- [ ] A lawyer's view sought before any public warnings (if the team still wants them)

## Watch for
- **Secrets in workflow logs.** Never `echo` them; mask everything.
- **Supabase free-tier pausing.** The daily publish queries the database. If pausing still happens, the site stays up and only publishing stops.
- **Deploying from a laptop.** The guard-bash hook blocks wrangler and vercel deploys; only CI deploys.

## Exit criteria
- [ ] manual workflow run green; the live `listings.json` contains no private keys (`privacy-canary` against the deployed file)
- [ ] a real phone, on mobile data: find → call in 3 taps
- [ ] agent evals pass the threshold
- [ ] launch checklist complete
- [ ] the first L4 field-loop dates set (call-check, corrections review)
