---
name: "RentAja Student UI"
description: "Bold, warm, and trustworthy editorial design system for RentAja, a Malaysian student-accommodation marketplace matching students with rooms, compatible roommates, and verified property agents."
---

## Overview

RentAja Student UI balances editorial warmth with practical clarity for Malaysian university students searching for rooms and compatible roommates near campuses such as Sunway, UM, Bangi, and Setapak. The visual language feels youthful without looking childish, and considered without feeling exclusive or luxury-hotel cold.

- **Brand Personality:** Warm, direct, transparent, and grounded.
- **Design Style:** Editorial High-Contrast Light Mode — warm off-white canvas, deep plum typography and primary actions, crisp white elevated cards, and selective lime and coral-red accents.
- **Official Brand Assets:** Use `uploads/rentaja-bold-logo-3ebc60.svg` in desktop headers and `uploads/rentaja-bold-mark-a95d8e.svg` in compact and mobile contexts. Never recreate or recolour the logo.

## Colors

The palette anchors on deep plum (`#3A2437`) over a warm off-white page canvas (`#F6F3EE`) with pure white elevated surfaces (`#FFFFFF`). Match lime (`#D8F77F`) signals compatibility, completion, and verified positive states; brand red (`#D94B45` on light, `#FF6B5E` on dark plum) is reserved for the "Aja" wordmark, restrained editorial accents, and destructive/error states. Never use red and lime as large competing backgrounds.

- **Primary Plum (`#3A2437`):** Main text, primary CTA buttons, and high-emphasis panels (such as the Match Studio running panel).
- **Match Lime (`#D8F77F`):** Compatibility scores, progress accents, completion badges, and positive match indicators paired with `#3A2437` text.
- **Brand Red (`#D94B45` / `#FF6B5E`):** Logo accent, small editorial highlights, and error/destructive states (`#BA1A1A` on `#FFDDDA`).
- **Lavender & Mauve (`#C9B8CF` / `#8E7290`):** Secondary surfaces, soft pills, and muted structural accents.

```yaml
colors:
  primary: "#3A2437"
  on-primary: "#FFFFFF"
  brand-red: "#D94B45"
  red-dark-bg: "#FF6B5E"
  match-lime: "#D8F77F"
  on-match-lime: "#3A2437"
  lavender: "#C9B8CF"
  on-lavender: "#3A2437"
  lavender-soft: "#F2ECF4"
  mauve: "#8E7290"
  surface: "#F6F3EE"
  on-surface: "#3A2437"
  surface-elevated: "#FFFFFF"
  on-surface-elevated: "#3A2437"
  surface-variant: "#EDE8E1"
  on-surface-variant: "#655B63"
  outline: "#DED5DA"
  outline-variant: "#ECE6EA"
  warning: "#9A6700"
  warning-accent: "#F5A623"
  warning-container: "#FEF3C7"
  on-warning-container: "#4A2E00"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDDDA"
  on-error-container: "#410002"
```

## Typography

**DM Serif Display** carries display and editorial headings; one meaningful word in a large heading may use *DM Serif Display Italic* for editorial emphasis. **Inter** handles all interface copy, navigation, forms, and body text. **Inter ExtraBold (800)** with `tabular-nums` renders statistics, RM prices, and compatibility scores so figures align cleanly across cards.

```yaml
typography:
  display-lg:
    fontFamily: "DM Serif Display"
    fontSize: 52px
    fontWeight: 400
    lineHeight: 58px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "DM Serif Display"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.25px
  display-md:
    fontFamily: "DM Serif Display"
    fontSize: 40px
    fontWeight: 400
    lineHeight: 46px
    letterSpacing: -0.25px
  display-md-mobile:
    fontFamily: "DM Serif Display"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-lg:
    fontFamily: "DM Serif Display"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: 0px
  headline-lg-mobile:
    fontFamily: "DM Serif Display"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  stat-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 800
    lineHeight: 40px
    letterSpacing: -0.5px
  stat-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 32px
    letterSpacing: -0.4px
  stat-md:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 800
    lineHeight: 26px
    letterSpacing: -0.3px
```

## Layout & Spacing

- **Desktop:** 1200px maximum container width, 12 columns, 24px gutters.
- **Tablet:** 8 columns, 24px gutters.
- **Mobile:** 4 columns with 20px horizontal page margins. Touch targets are at least 44px on mobile and 48px for primary interactive buttons and inputs.
- **Sheets:** Filter panels and drawers adapt to bottom sheets on mobile viewports.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
  4xl: 48px
  5xl: 64px
```

## Elevation & Depth

Cards sit on the warm `#F6F3EE` canvas as crisp white (`#FFFFFF`) surfaces framed by a `1px solid #DED5DA` warm-grey border and a subtle plum-tinted ambient shadow: `0 4px 20px rgba(58,36,55,0.06)`. High-emphasis panels (such as the Match Studio running state) invert to deep plum (`#3A2437`) with match-lime (`#D8F77F`) accents.

## Shapes

Generous, friendly corner radii keep the interface approachable: `20px` on cards, `14px` on primary and secondary buttons (48px minimum height), `12px` on form inputs (48px minimum height), and `9999px` on status chips, roommate avatars, and compatibility pills.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 14px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Respect `prefers-reduced-motion` across all transitions and indeterminate progress animations. Animate `transform`, `opacity`, and color only.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, clear, and practical—written for Malaysian university students making real housing decisions.
- **Capitalisation:** Sentence case for headings, buttons, navigation, and labels.
- **Numbers & Dates:** Prices always display in `RM` (backed by integer sen); calendar dates use `YYYY-MM-DD` or clear readable Malaysian dates where appropriate; compatibility scores use `tabular-nums` paired with text bands (`Strong`, `Good`, `Possible`).
- **Privacy & Trust:** Never expose roommate phone numbers, emails, social handles, or full identities. Never expose agent contact details in first-phase screens. Explain privacy plainly.
- **Do's & Don'ts:**
  - Do use thin rounded line icons (`Material Symbols Outlined` with light/regular weight); never use emoji.
  - Do meet WCAG AA contrast and never communicate status through colour alone.
  - Do not add global search, notifications, chat, ratings, reviews, maps, social sharing, favourite hearts, social login, language selection, dark mode, or settings.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
