# Golden cases (the oracle)

These files are the agreed right answers. Unit tests in the app load them; they are not test code themselves.

| File | Used by task | What it pins |
|---|---|---|
| `hours.cases.json` | T2 | `parseHours` output and `openStatus` at fixed times, Karachi time |
| `coords.cases.json` | T2 | `parseCoords` (Pakistan bounds, swapped pairs) and `distanceKm` |
| `search.cases.json` | T5 | PRD §5 ranking, `openOnly`, fallback |
| `import.cases.json` | T4b | `mapRow`, `normalizePhones`, `parseSpecies` on rows with the sheet's real headers |
| `privacy.cases.json` | T4c | `toPublic`: who gets published and that no `CANARY_` string survives |

## Rules

- **Protected.** Agents may not edit this folder; the `guard-paths` hook blocks it. To change an answer, an agent writes a proposal in `docs/proposals/` and a person edits the file.
- **Self-checked.** `kit-tests/golden.test.mjs` re-derives the hours, coords and search answers with an independent reference implementation. Run `npm run test:kit` after any edit here.
- **Fake data only.** Fake phone numbers contain seven zeros in a row. `npm run evals` fails on anything else.

## How a test should load them

```ts
import cases from '../evals/golden/hours.cases.json'
for (const c of cases.status) {
  it(`${c.raw} @ ${c.at}`, () => expect(openStatus(parseHours(c.raw), new Date(c.at))).toBe(c.expect))
}
```

Keep the task's own hand-written assertions as well. They read better in a diff, and the golden loop catches what they miss.
