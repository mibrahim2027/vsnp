# Reuse catalog

Use these before writing anything by hand. If a task needs something not listed here, the implementer says so in its report, and the orchestrator decides whether to add it (ADR if it is a big dependency).

## Claude skills (install into `.claude/skills/`)
| Skill | Source | Use |
|---|---|---|
| webapp-testing | `npx skills add https://github.com/anthropics/skills --skill webapp-testing`, or copy `skills/webapp-testing` from github.com/anthropics/skills | Playwright screenshots at 360 px and console checks for T3, T6, T7, T8 |
| frontend-design | same repo, `skills/frontend-design` | visual decisions; avoids templated looks |
| skill-creator | same repo, `skills/skill-creator` | turning a repeated procedure into a new project skill |

Read any skill's SKILL.md before installing it; skills are instructions your agents will follow.

## UI
- **Tailwind CSS + shadcn/ui.** Copy-in components (button, sheet, toggle, radio group, input, textarea), so the code lives in our repo and can be themed with our tokens. Add components only as tasks need them.
- **Lucide icons.** Consistent stroke icons for phone, WhatsApp-like chat, directions, map, flag, clock.
- **Fontsource.** Self-hosted fonts (the mockups used Baloo 2 and DM Sans). No Google Fonts requests at runtime.
- Keep colours and type as CSS variables in `src/theme.css`. Components read tokens, never hex values.

## Maps
- **react-map-gl** (`react-map-gl/maplibre`), with `maplibre-gl`. Mature React wrapper. This is the default.
- **mapcn.** shadcn-style copy-in map components on MapLibre. Nice fit with shadcn, but newer. Its default tiles come from CARTO, so switch the style to OpenFreeMap.
- **Tiles:** OpenFreeMap `https://tiles.openfreemap.org/styles/liberty`. Free, no key, but a public service provided as-is, so the list view must always work without the map (T7 acceptance).

## Data and hosting
- **Supabase** (Postgres + RLS + table editor as admin). Free projects pause after a week of inactivity; the daily publish keeps it active.
- **Cloudflare Pages** for the static site. The daily GitHub Actions workflow publishes.
- **tsx**, to run TypeScript scripts (`npx tsx scripts/import-sheet.ts`).

## Testing and quality
- **Vitest + Testing Library + jsdom.** Unit and component tests.
- **Playwright + @axe-core/playwright.** Accessibility checks on real pages (E4).
- **Lighthouse CI.** Performance budget on a throttled mobile profile (E4).

## Avoid
- Paid directory boilerplates and starters built around accounts, reviews or payments. They come with features the PRD rules out.
- Google Maps JS API (paid), Mapbox (keyed, proprietary).
- Copying UI from other animal-welfare sites. Design from our tokens.
