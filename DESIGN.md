---
name: VSNP — Vet and Shelter Network of Pakistan
description: Calm, high-trust, mobile-first civic rescue directory for Pakistan built in Margalla Cobalt and Multan Porcelain OKLCH tokens.
colors:
  bg: "oklch(97.5% 0.008 245)"
  surface: "oklch(99.2% 0.004 245)"
  surface-subtle: "oklch(94.5% 0.014 245)"
  surface-warm: "oklch(96.5% 0.028 85)"
  border: "oklch(88.5% 0.018 245)"
  border-strong: "oklch(78% 0.028 245)"
  ink: "oklch(22% 0.036 255)"
  ink-secondary: "oklch(38% 0.030 255)"
  muted: "oklch(47% 0.025 255)"
  primary: "oklch(44% 0.165 258)"
  primary-hover: "oklch(37% 0.155 258)"
  primary-deep: "oklch(26% 0.095 258)"
  primary-soft: "oklch(93% 0.035 255)"
  cerulean: "oklch(62% 0.130 225)"
  urgent: "oklch(46% 0.175 26)"
  urgent-hover: "oklch(39% 0.165 26)"
  urgent-soft: "oklch(94.5% 0.032 24)"
  ok: "oklch(45% 0.125 156)"
  ok-soft: "oklch(95% 0.032 154)"
  warn: "oklch(48% 0.125 72)"
  warn-soft: "oklch(95.5% 0.045 84)"
typography:
  display:
    fontFamily: "'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  heading:
    fontFamily: "'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: "-0.018em"
  subheading:
    fontFamily: "'Bricolage Grotesque', system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'DM Sans', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "'DM Sans', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0em"
  caption:
    fontFamily: "'DM Sans', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0.01em"
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  base: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "72px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.surface}"
  button-urgent:
    backgroundColor: "{colors.urgent}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "48px"
  button-urgent-hover:
    backgroundColor: "{colors.urgent-hover}"
    textColor: "{colors.surface}"
  button-call-fab:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    size: "48px"
  card-listing:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "16px"
  species-tile:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "12px 8px"
    height: "104px"
  status-open:
    backgroundColor: "{colors.ok-soft}"
    textColor: "{colors.ok}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  status-unknown:
    backgroundColor: "{colors.warn-soft}"
    textColor: "{colors.warn}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  status-closed:
    backgroundColor: "{colors.urgent-soft}"
    textColor: "{colors.urgent}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
---

# Overview

VSNP (Vet and Shelter Network of Pakistan) is a mobile-first civic rescue directory built for a stressed person standing beside an injured or stray animal on a slow 3G/4G connection, as well as field rescuers and volunteers coordinating care across Pakistan.

## Visual Direction: Margalla Cobalt & Multan Porcelain

The visual identity honors the team's approved blue palette through a calm, high-trust civic aesthetic inspired by Pakistani ceramic cobalt and warm porcelain paper:

- **Calm, never sterile:** Surfaces use cool-porcelain off-whites tinted toward hue `245°`. Pure `#000000` and `#ffffff` are strictly banned.
- **Warm, local humanity:** Animal illustrations depict local Pakistani strays and wildlife (desi street dog, tabby street cat, urban pigeon, working donkey, rabbit, street rat) as refined duotone editorial SVGs — never stock pedigree pets and never childish clipart.
- **Honest by design:** Blank hours and species are presented explicitly as *Hours unknown, call first* and *Species not listed* (ADR-004). Public crowd scores and unverified accusations never appear (ADR-002).

## Three-Mode Register System

Every route belongs to exactly one register. Never mix registers on the same screen:

1. **Action-First Hybrid Landing (`/`):**
   - **Above the fold (Triage Register):** Instant 3-tap rescue funnel (`Which animal is it?` → live geolocation status + instant 1-tap city picker → ranked results) plus an unmistakable Emergency escape hatch.
   - **Below the fold (Calm Editorial Register):** Explains how the directory works, VSNP's Honesty Promise, live city coverage, and the volunteer contribution path.
2. **Directory & Operations (Product Register — `/find`, `/l/:id`, `/report`, `/about`):**
   - Scanability first. Restrained blue accents (`<= 10%` visual area), crisp surface elevation, tabular numerals for distances (`2.4 km away`) and fake example phones (`+923000000001`), and fast `160–260ms` functional motion.
3. **Emergency Calm Mode (Zero-Decoration Triage — `/emergency`):**
   - Strips away animal illustrations, tile patterns, scroll animations, and decorative header navigation.
   - Places `"Find an open vet now"` as the very first link, immediately followed by the mandatory ADR-003 safety warning sentence and live open/unknown vet call cards.

# Colors

All colors must be declared as CSS custom properties in `src/theme.css` and bridged via Tailwind v4 `@theme inline`. Components must never hardcode hex, RGB, or inline OKLCH values. MapLibre WebGL reads `--blue-map: rgb(22, 76, 166)` because WebGL paint parsers may reject `oklch(...)`.

| Token | OKLCH Value | Fallback Hex | Role & Contrast Guarantee |
| :--- | :--- | :--- | :--- |
| `--bg` | `oklch(97.5% 0.008 245)` | `#f4f7fb` | Page canvas background |
| `--surface` | `oklch(99.2% 0.004 245)` | `#fbfcfe` | Primary elevated card and sheet surface |
| `--surface-subtle` | `oklch(94.5% 0.014 245)` | `#e8eef7` | Recessed wells, map container, inactive tracks |
| `--surface-warm` | `oklch(96.5% 0.028 85)` | `#fbf3df` | Warm sandstone invite panel |
| `--border` | `oklch(88.5% 0.018 245)` | `#d2dceb` | Default `1px` structural hairline border |
| `--border-strong` | `oklch(78% 0.028 245)` | `#aec0d9` | Hover/active border and input boundary |
| `--ink` | `oklch(22% 0.036 255)` | `#0f1d36` | Primary text (`> 14:1` on `--surface`) |
| `--ink-secondary` | `oklch(38% 0.030 255)` | `#314461` | Body prose and descriptions (`> 8.5:1`) |
| `--muted` | `oklch(47% 0.025 255)` | `#4c5e78` | Metadata, area labels, timestamps (`> 5.8:1` AA) |
| `--blue` | `oklch(44% 0.165 258)` | `#164ca6` | Primary action CTA, Call buttons (`> 7.4:1` with `--surface`) |
| `--blue-hover` | `oklch(37% 0.155 258)` | `#0f3b86` | Primary hover and active state |
| `--blue-deep` | `oklch(26% 0.095 258)` | `#11274f` | Editorial hero backdrop and active filter chips |
| `--blue-soft` | `oklch(93% 0.035 255)` | `#e0ebfc` | Selected species tile tint and active soft fills |
| `--cerulean` | `oklch(62% 0.130 225)` | `#2b98c4` | Focus ring indicator and quiet accents |
| `--urgent` | `oklch(46% 0.175 26)` | `#ae2b1c` | Von Restorff isolated: Emergency CTAs, Closed status, errors (`> 6.5:1`) |
| `--urgent-hover` | `oklch(39% 0.165 26)` | `#8d1f14` | Urgent CTA hover state |
| `--urgent-soft` | `oklch(94.5% 0.032 24)` | `#fde8e6` | Closed pill and mandatory emergency warning surface |
| `--ok` | `oklch(45% 0.125 156)` | `#0d6b42` | Open Now and Verified badge ink (`> 6.3:1`) |
| `--ok-soft` | `oklch(95% 0.032 154)` | `#dff6ea` | Open Now pill and open-vet highlight tint |
| `--warn` | `oklch(48% 0.125 72)` | `#8c5200` | Hours unknown ("call first") and stale verification (`> 6.1:1`) |
| `--warn-soft` | `oklch(95.5% 0.045 84)` | `#fef2cf` | Hours unknown pill surface |

- **Status is never color alone:** Every status pill pairs an icon, explicit label text, and a tinted pill surface.
- **Von Restorff isolation:** `--urgent` is strictly reserved for Emergency CTAs, Closed pills, and error alerts.

# Typography

Strictly two self-hosted Fontsource font families with zero external font network requests:

1. **Display and Headings (`--font-display`):** `Bricolage Grotesque` (`@fontsource/bricolage-grotesque` weights `600`, `700`, `800`).
2. **UI, Body, and Data (`--font-body`):** `DM Sans` (`@fontsource/dm-sans` weights `400`, `500`, `600`, `700`).

| Role | Size | Line-Height | Tracking | Weight | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Hero Display (`h1` Home) | `clamp(1.9rem, 4.2vw, 2.75rem)` | `1.08` | `-0.025em` | `700` | Landing hero headline |
| Page Title (`h1` Inner) | `clamp(1.5rem, 3.2vw, 2rem)` | `1.16` | `-0.02em` | `700` | Results, Listing, Emergency, About |
| Section Heading (`h2`) | `1.25rem` | `1.24` | `-0.015em` | `700` | Section titles and triage prompts |
| Card Title (`h3`) | `1.0625rem` | `1.25` | `-0.01em` | `700` | Clinic, shelter, and rescuer names |
| Body Prose | `0.9375rem` | `1.55` | `0` | `400` | Prose capped at `max-width: 65ch` |
| UI Label / Button | `0.875rem–0.9375rem` | `1.25` | `0` | `600` | Buttons, chips, table labels |
| Caption / Meta | `0.8125rem` | `1.35` | `0.005em` | `500` | Distance, city/area, verified dates |

- Adjacent scale steps preserve a ratio `>= 1.25x` across display, heading, and body hierarchy.
- Apply `tabular-nums` to distances, phone numbers (`+923000000001`), result counts, and verification dates.

# Layout

- **Mobile-first base:** Built and verified at `360px` width without horizontal overflow.
- **Desktop (`>= 900px`):** Single sticky porcelain top header (never double-stacked banners), asymmetric 55/45 (`7/5` 12-column) hero on `/`, max container `76rem` (`1216px`), and sticky `420px` list / `1fr` map split on `/find`.
- **Touch targets (Fitts's Law):** Every interactive control is `>= 44×44px`; primary Call FAB is `48×48px`; Emergency CTAs are `48–52px` tall.
- **Mobile navigation:** Fixed 4-tab bottom bar (`Find`, `Map`, `Report`, `About`) with safe-area bottom padding. Never add account, saved, or profile tabs (out of v1 scope).

# Elevation & Depth

Use layered shadows tinted toward hue `255°` with a crisp `1px` hairline border — never flat wire boxes, never pure black shadows, and never frosted glassmorphism blur:

- **Level 0 (Canvas):** `--bg`
- **Level 1 (Cards — `--shadow-sm`):** `0 1px 2px oklch(22% 0.04 255 / 0.05), 0 4px 12px oklch(22% 0.04 255 / 0.04), inset 0 1px 0 oklch(100% 0 0 / 0.7)`
- **Level 2 (Elevated Triage / Hover — `--shadow-md`):** `0 6px 20px oklch(22% 0.05 255 / 0.09), 0 2px 6px oklch(22% 0.04 255 / 0.05)`
- **Level 3 (Bottom Drawer / Sheets — `--shadow-lg`):** `0 16px 40px oklch(22% 0.06 255 / 0.14)`

Z-index scale: `z-0` content and lattice background, `z-10` sticky map and filters, `z-20` sticky top header, `z-30` mobile bottom navigation, `z-40` Vaul drawers and dialogs.

# Shapes

- **Structural containers:** `12px` radius for listing cards and species tiles; `16px` radius for the hero triage card and bottom drawer top corners.
- **Controls and inputs:** `10px` radius for buttons, inputs, and selects.
- **Capsule pills (`999px`):** Reserved strictly for status badges, kind filter chips, switch tracks, and the circular `48px` Call FAB.
- **Cultural texture:** A `4–5%` opacity geometric Multan ceramic lattice SVG background appears strictly on the `/` hero backdrop and never on inner utility pages or `/emergency`.

# Components

All reusable UI and motion primitives live inside `src/components/` (`src/components/ui/` and `src/components/motion/`) using relative imports so `scripts/code-graph.mjs` layer rules stay green:

- **`Button` (`src/components/ui/Button.tsx`):** CVA variants (`primary`, `urgent`, `secondary`, `outline`, `ghost`) built on `@radix-ui/react-slot`, `min-h-[44px]`, active scale `0.98`, `3px solid var(--cerulean)` focus ring.
- **`StatusPill` & `VerifiedBadge` (`src/components/ui/Badge.tsx`):** Icon + label + semantic tint. Flags verification older than `180` days or `null` dates clearly.
- **`Drawer` (`src/components/ui/Drawer.tsx`):** `vaul` swipeable bottom sheet for mobile city selection and overlays.
- **Motion System (`src/components/motion/`):** Single package `motion/react` wrapped in `<MotionConfig reducedMotion="user"><LazyMotion features={domAnimation}>`. Animate only GPU-composited `transform` and `opacity`.
  - `springs.snappy`: `{ type: 'spring', stiffness: 460, damping: 32, mass: 0.7 }`
  - `springs.gentle`: `{ type: 'spring', stiffness: 300, damping: 28, mass: 0.9 }`
  - `stagger.list`: `0.045s` (capped to settle under the `400ms` Doherty threshold)
  - Emergency screen (`/emergency`) uses zero decorative animation.
- **`ListingCard` (`src/components/ListingCard.tsx`):** Stretched link overlay when `detailTo` is supplied so the whole card opens `/l/:id`, while keeping the `48px` Call FAB (`tel:`) independently tappable above it. Renders safely without a Router when `detailTo` is omitted.
- **`MapView` (`src/components/MapView.tsx`):** Strictly lazy-loaded `maplibre-gl` with OpenFreeMap tiles, exact markers, `--blue-map` area-precision circles, attribution, and non-blocking tile error fallback.

# Do's and Don'ts

## Do's
- **Do** read every color, radius, shadow, and font from `src/theme.css`.
- **Do** keep the 3-tap rescue journey on `/` (`Species` → `Location/City` → `Call`).
- **Do** show `"Finding your location..."` simultaneously with 1-tap city buttons on species selection.
- **Do** keep blank hours as `"Hours unknown, call first"` and empty species as `"Species not listed"` (ADR-004).
- **Do** keep home-based helpers (`rescuer`, `foster`, `boarding`) at area precision only (ADR-008).
- **Do** verify changes at `360px` and `1280px` with `npm run verify` green.

## Don'ts
- **Don't** use generic purple-to-blue gradients, neon blobs, or dark-mode cyber themes.
- **Don't** use frosted glassmorphism blur cards over busy backgrounds.
- **Don't** use pure `#000000` or `#ffffff` anywhere in the palette.
- **Don't** use side-stripe (`border-left: 4px solid ...`) accent borders on cards or alerts.
- **Don't** put marketing pills or loud dashed demo pills inside primary hero chrome.
- **Don't** add star scores, crowd scores, public accusation lists, or home medical/dosing advice (ADR-002, ADR-003).
- **Don't** put decorative banners or animations on `/emergency`.
- **Don't** import from `src/lib/` inside `src/components/` or `src/pages/`.
