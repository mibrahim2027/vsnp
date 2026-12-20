# Fixtures

`listings.fake.json`: 10 made-up listings in the **public** shape (what `public/listings.json` looks like after publishing). Names match the design mockups.

They cover the awkward cases on purpose: unknown hours (f02, f06), "call first" (f04, f08), 24/7 (f03), no species listed (f02, f07), no coordinates (f10), area-only location (f04, f07, f09, f10), stale verification (f05) and unverified (f02, f09).

- Copy into the app with `npm run dev:fixtures` (task T1f). Never edit `public/listings.json` by hand.
- Fake phone numbers contain seven zeros in a row. `npm run evals` rejects anything else.
- To add a case, add it here and run `npm run evals`. Hours must agree with `hoursRaw`.
