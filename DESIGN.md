---
name: "Brew & Bite â€” Design System"
description: "Warm, contemporary cafe ordering design system pairing espresso brown, warm cream surfaces, charcoal ink, and subtle burnt-orange accents."
---

## Overview

Brew & Bite is a mobile-first, QR-triggered dine-in cafe ordering experience designed to feel effortless, warm, and tactileâ€”like a thoughtfully printed modern cafe menu brought to life in the browser. It balances editorial warmth with fast, thumb-friendly ordering ergonomics, soft elevated cards, and clear customization flows.

The visual direction pairs warm cream paper surfaces with deep espresso-brown primary actions, crisp charcoal typography, and subtle burnt-orange highlights for active states, badges, and customization cues. Photography is bright, natural-light overhead and tabletop culinary imagery.

## Colors

The palette is anchored in warm cream (`#FFF8F5` / `#FAF6F0`) and deep coffee brown (`#4A2C1D` / `#31170A`) with warm charcoal (`#1F1B17`) for high-legibility reading and burnt orange (`#9F4200` / `#E4702E`) as a restrained accent for bestsellers, active tabs, and customization badges.

- **Primary:** Deep espresso brown for primary CTAs, active category pills, and brand anchors.
- **Secondary:** Warm caramel roast for subtle secondary accents and category highlights.
- **Accent (Orange):** Burnt orange for bestseller tags, active indicators, and subtle warmth.
- **Functional Status:** Green (`success`) for veg indicators and ready states, amber (`warning`) for preparing states, and red (`error`) for non-veg indicators, unavailable states, and cancellations.

```yaml
colors:
  warm-cream: "#FAF6F0"
  coffee-brown: "#4A2C1D"
  charcoal: "#1F1B17"
  burnt-orange: "#E4702E"
  orange-60: "#E4702E"
  orange: "#9F4200"
  on-orange: "#FFFFFF"
  orange-container: "#FFDBCB"
  on-orange-container: "#341100"
  success: "#006E2D"
  on-success: "#FFFFFF"
  success-container: "#C5FFC8"
  on-success-container: "#002109"
  warning: "#904D00"
  on-warning: "#FFFFFF"
  warning-container: "#FFDCC3"
  on-warning-container: "#2F1500"
  light:
    primary: "#31170A"
    on-primary: "#FFFFFF"
    primary-container: "#4A2C1D"
    on-primary-container: "#FFDBCB"
    secondary: "#815433"
    on-secondary: "#FFFFFF"
    secondary-container: "#FEC299"
    on-secondary-container: "#4B270A"
    tertiary: "#9F4200"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDBCB"
    on-tertiary-container: "#341100"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFF8F5"
    on-background: "#1F1B17"
    surface: "#FFF8F5"
    surface-dim: "#E2D8D2"
    surface-bright: "#FFF8F5"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FCF2EB"
    surface-container: "#F6ECE6"
    surface-container-high: "#F0E6E0"
    surface-container-highest: "#EAE1DA"
    on-surface: "#1F1B17"
    surface-variant: "#F1DFD7"
    on-surface-variant: "#50443F"
    outline: "#82746E"
    outline-variant: "#D4C3BC"
    inverse-surface: "#342F2B"
    inverse-on-surface: "#F9EFE8"
    inverse-primary: "#ECBCA7"
  dark:
    primary: "#ECBCA7"
    on-primary: "#47291A"
    primary-container: "#4A2C1D"
    on-primary-container: "#FFDBCB"
    secondary: "#F5BA92"
    on-secondary: "#4B270A"
    secondary-container: "#683F20"
    on-secondary-container: "#FFDCC5"
    tertiary: "#FFB692"
    on-tertiary: "#562000"
    tertiary-container: "#7A3000"
    on-tertiary-container: "#FFDBCB"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#17130F"
    on-background: "#EAE1DA"
    surface: "#17130F"
    surface-dim: "#17130F"
    surface-bright: "#3E3834"
    surface-container-lowest: "#110D0A"
    surface-container-low: "#1F1B17"
    surface-container: "#231F1B"
    surface-container-high: "#2E2925"
    surface-container-highest: "#393430"
    on-surface: "#EAE1DA"
    surface-variant: "#50443F"
    on-surface-variant: "#D4C3BC"
    outline: "#9D8E87"
    outline-variant: "#50443F"
    inverse-surface: "#EAE1DA"
    inverse-on-surface: "#342F2B"
    inverse-primary: "#7A5645"
```

## Typography

An editorial serif-sans pairing gives Brew & Bite warmth and legibility. **Playfair Display** brings artisanal cafe character to display titles and brand headings, **Raleway** keeps menu descriptions, buttons, and customization options crisp on mobile screens, and **Source Code Pro** renders order codes, prices (`â‚¹`), and table numbers with `tabular-nums` alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Raleway"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Raleway"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Raleway"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Raleway"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Raleway"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Raleway"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.2px
```

## Layout & Spacing

Mobile-first fluid layout (`390px` primary viewport) with generous `16px` horizontal page margins, `12pxâ€“16px` card gutters, and a sticky bottom navigation bar (`64px` height + safe area). On tablet and desktop, customer views center within a comfortable `max-w-3xl` / `max-w-5xl` container, while the Admin Order Management dashboard uses a responsive 12-column grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

Surfaces step outward cleanly from the warm cream canvas (`surface`) to pure white elevated product and summary cards (`surface-container-lowest`) with ultra-soft, warm-tinted ambient shadows (`0 4px 16px rgba(49, 23, 10, 0.06)`). Avoid harsh borders or heavy drop shadows; use subtle `1px` `outline-variant` hairlines only for interactive chips, quantity steppers, and order summary dividers.

## Shapes

Generous, friendly rounded corners echo cafe ceramics and pill-shaped menu tabs: `16px`â€“`24px` for product and category cards, `12px` for food thumbnails and inputs, and `9999px` (full capsule) for buttons, category tabs, and status badges.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is tactile, unhurried, and purposefulâ€”giving immediate feedback on taps and smooth deceleration for bottom sheets and page transitions.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, welcoming, and appetizing without fluff ("Freshly Made. Happily Served.", "Good food, good mood!").
- **Capitalisation:** Sentence case for descriptions and customization prompts; Title Case for menu items, category names, and primary CTAs.
- **Currency & Numbers:** Always format prices in Indian Rupees with the `â‚¹` symbol and `tabular-nums` (e.g., `â‚¹40`, `â‚¹350`). Order codes follow `BB-YYYY-NNNNN` (e.g., `BB-2026-00125`).
- **Actions:** Clear verb-led labels (`Confirm & Add to Cart`, `Explore More Items`, `Proceed to Order Confirmation`, `Confirm Order`, `Start Preparing`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** â†’ `@components/badge.html` â€” `badge-numeric`, `badge-dot`
- **Button** â†’ `@components/button.html` â€” `button-primary`, `button-icon`, `button-with-icon`
- **Card** â†’ `@components/card.html` â€” `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Modal** â†’ `@components/modal.html` â€” `modal-standard`, `modal-alert`, `modal-drawer`
- **Tabs** â†’ `@components/tabs.html` â€” `tabs-horizontal`, `tabs-with-icon`
