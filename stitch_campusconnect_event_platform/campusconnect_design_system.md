---
name: "CampusConnect Design System"
description: "A clean, modern, and approachable light-mode design system for campus event discovery and registration."
---

## Overview

CampusConnect is a campus event discovery and registration platform built for university students. The interface balances energetic academic community spirit with crisp, distraction-free utility. Built on a light slate canvas with high-contrast dark navy typography and a vibrant violet brand accent, the system prioritizes scannability, clear status feedback, and effortless registration flows across desktop and mobile viewports.

## Colors

The palette preserves CampusConnect's exact brand and semantic colors—**Violet** (`#6D5EF8`) for primary actions and brand focus, **Light Slate** (`#F8FAFC`) for the page canvas, **Dark Navy** (`#111827`) for primary text, **Slate** (`#475569`) for secondary text, **Emerald Green** (`#10B981`) for confirmed registrations and availability, and **Coral** (`#F97360`) for full-capacity warnings—paired with tonal spread steps for accessible text, borders, and soft container tints.

- **Brand & Surfaces:** `light-slate` (`#F8FAFC`) forms the main background, while pure white (`#FFFFFF`) elevates cards and navigation bars.
- **Interactive & Semantic Accents:** `violet` (`#6D5EF8`) drives primary CTAs and active filters; `emerald-green` (`#10B981`) and `coral` (`#F97360`) communicate registration and capacity states, paired with dark tonal text (`success-30`, `danger-20`) and soft background tints (`success-95`, `danger-95`) for WCAG AA legibility.

```yaml
colors:
  violet: "#6D5EF8"
  light-slate: "#F8FAFC"
  dark-navy: "#111827"
  slate: "#475569"
  emerald-green: "#10B981"
  coral: "#F97360"
  white: "#FFFFFF"
  border-subtle: "#E2E8F0"
  primary-30: "#3C22C7"
  primary-40: "#5543DF"
  primary-90: "#E4DFFF"
  primary-95: "#F3EEFF"
  neutral-30: "#3A485B"
  neutral-70: "#9EACC3"
  neutral-90: "#D5E3FC"
  neutral-95: "#EAF1FF"
  success-10: "#002113"
  success-30: "#005236"
  success-90: "#6FFBBE"
  success-95: "#BEFFDB"
  danger-20: "#670602"
  danger-30: "#872015"
  danger-90: "#FFDAD4"
  danger-95: "#FFEDEA"
  light:
    surface: "#F8FAFC"
    on-surface: "#111827"
    surface-card: "#FFFFFF"
    on-surface-card: "#111827"
    on-surface-muted: "#475569"
    primary: "#5543DF"
    on-primary: "#FFFFFF"
    primary-container: "#F3EEFF"
    on-primary-container: "#3C22C7"
```

## Typography

Headings use **Wix Madefor Display** for friendly geometric clarity and strong page hierarchy. Body copy, navigation links, form inputs, and badges use **Instrument Sans** for crisp legibility at small sizes. Dates, times, seat counts, and student identifiers apply `tabular-nums` (or **Source Code Pro** for technical metadata) so figures align cleanly across cards.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

CampusConnect uses a **Fixed-Max-Width Grid** (`max-w-6xl` / `1152px`–`1200px`) centered on desktop (`1280px`) with a 12-column responsive structure (3 columns for event catalog cards on desktop, 2 columns on tablet, 1 column on mobile). All spacing adheres strictly to an **8px grid** (`8px`, `16px`, `24px`, `32px`, `48px`), keeping component internal padding (`16px`–`24px`) distinct from page section gaps (`24px`–`32px`).

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
```

## Elevation & Depth

Hierarchy relies on **clean surface separation and subtle hairline borders** (`1px solid #E2E8F0`) paired with soft, diffused ambient shadows on interactive cards (`0 1px 3px rgba(17, 24, 39, 0.06), 0 4px 12px rgba(17, 24, 39, 0.03)`). The top navigation bar sits on a crisp white surface with a bottom hairline border. Avoid heavy drop shadows, neon glows, or frosted-glass blurs.

## Shapes

Cards, banners, and confirmation panels use a **12px** (`md`) corner radius, while buttons, search inputs, and filter chips use an **8px** (`DEFAULT`) corner radius. Status badges and student email pills use `full` (`9999px`) pill radii to stay visually distinct from rectangular action buttons.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and immediate, reinforcing clarity without distraction. Button hover states, filter chip selections, and card border highlights respond within `120ms`, while view transitions settle smoothly in `200ms`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, clear, and student-centric—helpful and direct without corporate jargon or hype.
- **Capitalisation:** Sentence case for headings, descriptions, and form placeholders; concise title case for navigation links, event titles, and action buttons (`Explore Events`, `My Registrations`, `View Details →`, `Register Now`).
- **Dates & numbers:** Short month-day-year format (`Apr 12, 2025`, `12 Nov`) and `tabular-nums` for times and remaining seat counts (`5:00 PM`, `8 seats left`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
