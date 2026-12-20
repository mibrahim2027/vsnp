---
name: add-listing-kind
description: Checklist for adding a new kind of helper (for example "groomer" or "ambulance") or a new species end to end, so types, import, filters, schema eval, fixtures and copy stay in step. Use when the team asks for a new category.
---
# Add a listing kind or species

A new kind touches several layers. Missing one makes a silent bug, such as listings that are imported but can never be filtered. Plan this as one implementer task, plus a chore task for fixtures.

1. **Decide.** Is it really a new kind, or a tag (docs/prd.md F14)? Do individuals of this kind need consent, or area-only location? Record the answer in docs/DECISIONS.md.
2. **Spec.** Propose the PRD and golden-case changes in docs/proposals/. A person edits prd.md and evals/golden/.
3. **Code (implementer).**
   - `src/domain/types.ts` (Kind or Species union)
   - the type-label mapping in `scripts/import-sheet.ts`
   - consent and precision rules in `scripts/publish.ts`
   - filter chips in `src/components/Filters.tsx`
   - the display label in `src/components/ListingCard.tsx`
4. **Eval.** Add the value to the KINDS or SPECIES list in `evals/checks/schema.mjs`.
   - If individuals need consent: also update `needsConsent` in privacy.cases.json, by proposal.
   - If home-based: also update `HOME_BASED` in schema.mjs.
5. **Fixtures (chore-runner).** Add one fake listing of the new kind to `fixtures/listings.fake.json`.
6. **Verify.** Run `npm run verify`. The safety-reviewer reviews if consent or precision rules changed.
