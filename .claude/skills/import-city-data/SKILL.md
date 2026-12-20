---
name: import-city-data
description: Safe procedure for bringing new rows from the team's Google Sheet into the database (new city, new batch, corrections). The person runs the real-data steps; agents only see counts and row numbers.
---
# Import city data

Agents never read the sheet, data/ or .env. This recipe splits the work so they never need to.

## Person
1. In the Sheet, File > Download > CSV for the Repository tab.
2. Save it as `data/repository-<YYYY-MM-DD>.csv`. That folder is gitignored and blocked for agents.
3. Run `npx tsx scripts/import-sheet.ts data/repository-<date>.csv --dry-run`. It prints counts and row numbers only.
4. Paste that report, and nothing else, into the chat.

## Orchestrator
5. Read the report:
   - imported, dropped (breeders), unknown type, no coordinates, no hours, swapped coordinates, phone problems
   - each with row numbers
6. Turn data problems into a short to-do for the team, by row number. Example: "rows 41, 57: coordinates look swapped".
7. Code problems: a header the importer does not recognise, a new type label.
   - Make an implementer task.
   - Add the new case to the golden file through a proposal in `docs/proposals/`, because golden files are protected.

## Person
8. Run without `--dry-run` once the report looks right. Everything lands **unpublished and unverified**.
9. Volunteers approve and verify listings in the Supabase table editor. The daily publish picks up only published rows.

## Never
- Never paste rows, names, numbers or comments into the chat.
- Never publish in bulk without verification.
- Never import the rating column.
