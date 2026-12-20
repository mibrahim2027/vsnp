# P3 Clickable prototype

**Outcome:** a working finder on fake data the team can click through on their phones, plus answers to the open team questions.

## Tasks
| Id | Agent | Review | Depends | Notes |
|---|---|---|---|---|
| T6 | implementer | reviewer | G2 | Home, results, listing detail, filters in the URL. Mobile first at 360 px. Use the webapp-testing skill for screenshots. |
| T6p | **person** | none | T6 | Share a preview (Vercel or Cloudflare preview is fine for a private demo). Ask the brain.md §6 questions. Record the answers in DECISIONS.md. |
| G3 | orchestrator | none | T6, T6p | phase-gate skill + agent evals |

## Screens
The design proposal images (`0 Overview.png` to `8 Desktop.png`) are the visual target. Keep their structure, not every pixel:
1. **Home.** "Found an animal that needs help?", animal tiles, "Another animal or wildlife", the emergency button.
2. **Results.** Kind chips, an "Open now only" toggle, cards with a status pill (open / hours unknown / closed), Verified or Unverified, a round call button.
3. **Listing detail.** Status, call button, WhatsApp and Directions buttons, a facts table (treats, also offers, hours, fee, address), "Report a problem with this listing".
4. **Nothing nearby.** The nearest options elsewhere, transporters, "Suggest a place".

Map and report form screens belong to P4.

## Watch for
- **Animal art.** The mockups used drawn placeholders. Real photos must be the team's own (lj offered cat photos). No stock images of pedigree animals.
- **Status by colour alone.** Every status pill needs text too.
- **3 taps from home to a call:** animal, then city, then call on a card.

## Exit criteria
- [ ] `npm run verify` green
- [ ] screenshots at 360 px of home, results, detail and nothing-nearby saved under `docs/screens/` and linked in STATE.md
- [ ] the flow test covers: location denied shows the city picker; a failed load shows retry
- [ ] agent evals pass the threshold (`npm run evals:agent`)
- [ ] team answers recorded in DECISIONS.md: red list, Urdu, name and domain, palette
- [ ] P4 re-planned if any answer changes scope
