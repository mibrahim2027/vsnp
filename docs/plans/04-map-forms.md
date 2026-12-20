# P4 Map, forms, content

**Outcome:** a map synced with the list, a private way to report problems and suggest places, and emergency and about pages a vet has approved.

## Tasks
| Id | Agent | Review | Depends | Notes |
|---|---|---|---|---|
| T7 | implementer | reviewer | G3 | react-map-gl/maplibre + OpenFreeMap. Lazy chunk. The list works with tiles blocked. Area entries drawn as circles. |
| T8a | implementer | **safety-reviewer** | G3 | Report form into `submissions` (anon insert only), honeypot, keep the typed text on failure, "Only our team can see this." |
| T8b | implementer | **safety-reviewer** | G3 | Emergency page: the "find an open vet now" button first, then the required sentence, nothing else medical. About page: aim, GFN, how to help. |
| T8v | **person** | none | T8b | A named vet reads the emergency page. Name and date go in DECISIONS.md. Wording changes become a new implementer task. |
| G4 | orchestrator | none | all above | phase-gate skill; confirm the safety PASSes |

T7, T8a and T8b can run in parallel. T7 and T8a must not both edit Results.tsx; `graph:ready` will show it if they would.

## Watch for
- **A report form that collects more than needed.** The contact field is optional, and no identity is required.
- **Emergency copy drifting into advice.** The `content-safety` eval blocks known remedy, IV and dosing terms. The vet review catches the rest.
- **Map attribution hidden by the bottom sheet.**

## Exit criteria
- [ ] `npm run verify` green, including `content-safety` with the Emergency page present
- [ ] safety-reviewer PASS for T8a and T8b
- [ ] vet review recorded (T8v)
- [ ] with tiles blocked in devtools, results still list and call (evidence in STATE.md)
- [ ] axe-core run on home, results and report shows no serious violations (E4)
