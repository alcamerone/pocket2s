---
name: "Pocket2s Pub Table"
description: "Warm, tactile pub-table design system pairing dark walnut surfaces, baize felt, amber ale accents, and cream playing-card stock for casual online poker."
---

## Overview

**Pocket2s** is a casual, zero-friction online poker app built for friends playing around a virtual pub table. Inspired by late-night cards over a pint on a weathered oak table, the interface trades sterile casino neon and generic web forms for warm walnut timber, deep green baize felt, amber ale highlights, and crisp cream playing-card stock.

The aesthetic is **Tactile Pub Heritage**: inviting, unpretentious, and immediately legible at a glance. Every surface feels grounded and physical without heavy skeuomorphic clutter—using rich dark wood tones for the room, deep baize felt for the active table, and high-contrast cream card stock for hole and community cards.

## Colors

The palette draws directly from the pub table: deep espresso-walnut surfaces (`#1A120D` to `#3D332D`), warm amber ale (`#D9822B` / `#FFB77A`) for primary actions and active turn indicators, deep baize felt (`#18512F`) for the poker table, and cream playing-card stock (`#F5EFE2`) with classic crimson (`#B8292F`) and charcoal (`#1D1814`) suits.

- **Primary (`primary`, `primary-container`):** Warm amber highlights and rich ale-gold buttons that draw the eye to primary actions (`Join Table`, `Create Room`, `Bet`).
- **Felt (`felt`, `secondary-container`):** Deep pub baize green reserved for the poker table surface and pot focal area.
- **Card Stock (`card-stock`, `suit-red`, `suit-black`):** Warm off-white card stock and high-contrast suit inks for effortless card readability.
- **Surfaces:** Layered dark walnut and espresso neutrals (`surface` -> `surface-container-low` -> `surface-container` -> `surface-container-high` -> `surface-container-highest`) create depth without harsh borders.

```yaml
colors:
  primary: "#FFB77A"
  on-primary: "#4C2700"
  primary-container: "#D9822B"
  on-primary-container: "#2E1500"
  secondary: "#9AD4A7"
  on-secondary: "#00391B"
  secondary-container: "#18512F"
  on-secondary-container: "#E3F7E7"
  tertiary: "#67D3FF"
  on-tertiary: "#003546"
  error: "#FFB4AB"
  on-error: "#690005"
  error-container: "#93000A"
  on-error-container: "#FFDAD6"
  background: "#1A120D"
  on-background: "#F1DFD6"
  surface: "#1A120D"
  surface-dim: "#140C08"
  surface-bright: "#423731"
  surface-container-lowest: "#140C08"
  surface-container-low: "#231A15"
  surface-container: "#271E18"
  surface-container-high: "#322822"
  surface-container-highest: "#3D332D"
  on-surface: "#F1DFD6"
  surface-variant: "#544437"
  on-surface-variant: "#DAC2B1"
  outline: "#A28D7E"
  outline-variant: "#544437"
  inverse-surface: "#F1DFD6"
  inverse-on-surface: "#392E29"
  inverse-primary: "#8F4E00"
  felt: "#18512F"
  on-felt: "#F1DFD6"
  felt-rail: "#3D2B1F"
  on-felt-rail: "#F1DFD6"
  card-stock: "#F5EFE2"
  on-card-stock: "#1D1814"
  suit-red: "#B8292F"
  suit-black: "#1D1814"
  shadow: "#000000"
  scrim: "#000000"
```

## Typography

A three-role pairing balances pub-sign character with crisp table legibility:
- **Cormorant Infant** (`headline` / `display`) brings classic vintage serif warmth to the **Pocket2s** wordmark, section titles, and pot callouts.
- **Proza Libre** (`body` / `label`) provides open, humanist sans-serif clarity for form labels, player names, and action buttons.
- **Source Code Pro** (`mono`) renders all chip stacks, blinds, buy-ins, and pot amounts with `tabular-nums` alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Cormorant Infant"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 62px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Cormorant Infant"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Cormorant Infant"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Cormorant Infant"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: 0px
  title-md:
    fontFamily: "Proza Libre"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Proza Libre"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Proza Libre"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Proza Libre"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Proza Libre"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-lg:
    fontFamily: "Source Code Pro"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop-first **Fixed-Max-Width Grid** (`max-w-6xl` for the landing lobby, full-viewport centered table arena for gameplay) built on a strict **4px / 8px** spacing scale. Landing lobby cards use generous breathing room (`24px`–`32px` internal padding), while the poker table keeps all 6 seats, community cards, and the betting dock visible within a single desktop viewport without scrolling.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved through **tonal walnut layering** (`surface` -> `surface-container` -> `surface-container-high`) paired with subtle `outline-variant` (`1px`) hairlines and warm, diffused ambient shadows (`shadow-lg`) on playing cards and the poker table rail. Active turn seats and primary CTAs stand out via warm amber (`primary` / `primary-container`) highlights rather than neon glows.

## Shapes

Rounded, tactile corners inspired by playing cards and coasters:
- Playing cards and compact chips use `md` (`10px`) or `sm` (`6px`).
- Buttons and form inputs use `DEFAULT` (`8px`).
- Seat pods and lobby panels use `lg` (`16px`) and `xl` (`24px`).
- The poker table felt uses `full` (`9999px`) pill/oval geometry framed by a warm timber rail.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 10px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and tactile—like snapping a card onto felt or sliding a stack of chips. Button presses and hover states resolve in `120ms`, while cards and overlays enter with a smooth deceleration over `220ms`. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Friendly, laid-back, and direct—like a mate dealing at the pub ("Start a room. Join a room. Play. Too easy!"). No casino hype, no corporate jargon.
- **Capitalisation:** Sentence case for helper copy and labels; concise Title Case for primary action buttons (`Join Room`, `Create Room`, `All In`).
- **Numbers:** Currency values always use two decimal places (`$20.00`, `$0.20`, `$32.40`) with `tabular-nums` in `mono` font.
