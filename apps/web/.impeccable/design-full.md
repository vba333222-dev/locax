---
name: LocaX
description: Dusk. One continuous current of light behind a night page; warm paper type; ember for the one action and the payout. The calculator is the hero and the price is never held back.
colors:
  night-950: "#07090C"
  night-900: "#0C1117"
  night-800: "#141B24"
  night-700: "#1F2935"
  night-600: "#2E3A48"
  mist-50: "#F4F1EA"
  mist-100: "#E4E0D6"
  mist-200: "#C9C4B8"
  mist-300: "#9E9A90"
  mist-400: "#6F6C66"
  dusk-300: "#6FC3BC"
  dusk-500: "#2B8A8A"
  dusk-700: "#0F4C52"
  ember-300: "#FFC58A"
  ember-500: "#FF8A3D"
  ember-600: "#F06F1E"
  ember-700: "#A9440B"
  success: "#1F6B4A"
  warning: "#8F5A00"
  error: "#B3261E"
typography:
  hero:
    fontFamily: "Geologica, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 6.4vw, 6rem)"
    fontWeight: 600
    lineHeight: 0.94
    letterSpacing: "-0.045em"
  section:
    fontFamily: "Geologica, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4.25rem)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  cta:
    fontFamily: "Geologica, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 7.5vw, 7rem)"
    fontWeight: 600
    lineHeight: 0.92
    letterSpacing: "-0.05em"
  payout:
    fontFamily: "Geologica, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 9cqi, 3.5rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  figure:
    fontFamily: "Geologica, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 3vw, 2.25rem)"
    fontWeight: 500
    fontFeature: "tnum"
  title:
    fontFamily: "Geologica, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    letterSpacing: "-0.01em"
  lead:
    fontFamily: "Onest, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
  body:
    fontFamily: "Onest, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Onest, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
  index:
    fontFamily: "Onest, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    fontFeature: "tnum"
rounded:
  panel: "2rem"
  field: "1rem"
  chip: "1rem"
  pill: "9999px"
spacing:
  gutter: "1rem"
  gutter-sm: "1.5rem"
  panel: "1.25rem"
  panel-lg: "2rem"
  section: "6rem"
  section-lg: "9rem"
components:
  button-primary:
    backgroundColor: "{colors.ember-500}"
    textColor: "{colors.night-950}"
    rounded: "{rounded.pill}"
    padding: "0 2rem"
    height: "3.5rem"
  button-primary-hover:
    backgroundColor: "{colors.ember-600}"
  button-secondary:
    backgroundColor: "rgb(244 241 234 / 0.10)"
    textColor: "{colors.mist-50}"
    rounded: "{rounded.pill}"
    height: "3rem"
  button-ghost:
    textColor: "{colors.mist-50}"
    borderColor: "{colors.mist-200}"
    rounded: "{rounded.pill}"
    height: "3rem"
  panel:
    backgroundColor: "{colors.night-900}"
    borderColor: "rgb(244 241 234 / 0.10)"
    rounded: "{rounded.panel}"
    padding: "2rem"
  field:
    backgroundColor: "rgb(7 9 12 / 0.6)"
    textColor: "{colors.mist-50}"
    borderColor: "{colors.mist-400}"
    focusRing: "{colors.ember-500}"
    rounded: "{rounded.field}"
    height: "3.5rem"
  choice-selected:
    backgroundColor: "{colors.mist-50}"
    textColor: "{colors.night-950}"
    rounded: "{rounded.chip}"
  rate-badge-demo:
    backgroundColor: "{colors.ember-500}"
    textColor: "{colors.night-950}"
    rounded: "{rounded.pill}"
  nav-pill:
    backgroundColor: "rgb(12 17 23 / 0.72)"
    backdropBlur: "18px"
    rounded: "{rounded.pill}"
    height: "3.5rem"
---

# Design System: LocaX

## Overview

**Dusk.** The page is night, and behind it runs one current of light: a WebGL fragment shader (`src/components/motion/flow.ts`) drifting from left to right, USDT in, Rupiah out. It is the same current from the top of the home page to the closing call: each section sets its light (`data-glow`, `data-warm`), so it is bright behind the hero, sinks while you read the fee sum, turns sea-teal for the steps, warms to ember at the cash areas and returns full at the close. Typing an amount swells it; scrolling stirs it.

Type is warm paper on night. Ember is the one action and the one number that matters: the payout. Everything else is quiet so those two can be loud.

It must never feel like crypto trading (no neon purple, no charts, no tickers, no coins), a stiff bank, or Bali-tourist ornament. The calculator is the hero, and **the price is readable from the first frame**: nothing that holds the payout is ever hidden for an entrance.

## Colors

Source of truth: `src/lib/tokens.ts` (palette, `dusk` roles, contrast pairs under test), mirrored in `src/app/globals.css` `@theme`.

- **Night** (`night-950…600`): the ground and the panels. `night-950` page, `night-900` panels and cards, `night-800` the order ticket, `night-600` hairlines.
- **Mist** (`mist-50…400`): type. `mist-50` headings and values, `mist-200` body, `mist-300` notes and labels (the lowest text tone: it passes 4.5:1 on every night surface), `mist-400` only for control borders (3:1, never text).
- **Dusk** (`dusk-300/500/700`): the cool side of the current; `dusk-300` as accent text.
- **Ember** (`ember-300/500/600/700`): `ember-500` the primary action fill (night label) and the payout figure; `ember-300` the second line of display headings.
- **Status** (`success`, `warning`, `error`): always as text on a `mist-50` paper chip (tested), never on night.

### Named Rules

- One ember fill per view. The payout is ember; nothing else of that size is.
- Paper text on ember is forbidden (test asserts it fails).
- Errors sit on a paper chip next to their field.

## Typography

**Geologica** (display) and **Onest** (body/UI), self-hosted (`src/lib/fonts.ts`, CSP is `font-src 'self'`), Latin plus a lazily loaded Cyrillic file. Chinese and Japanese use the system CJK fonts.

### Hierarchy

`.hero-display` (h1 on home), `.section-display` (h2 sections, h1 of inner pages), `.cta-display` (the close), the payout figure, `figure` for fee values, `title` for panel headings, then lead/body/label. Numbers are always `tabular-nums`.

### Named Rules

- Display headings rise word by word (`SplitText`, split with `Intl.Segmenter` so CJK splits into words). Real text stays in the DOM.
- Russian display sizes step down and hyphenate; CJK gets more leading and no negative tracking (`globals.css`, Home block).
- A split word may never be wider than its line (`overflow-wrap: anywhere` on split words).
- English casing: headings and body are sentence case ("How it works"); buttons, nav and footer links are Title Case ("Track Order", "Choose This Area"); legal document names keep their own (Terms of Service). Sentence-shaped links ("New to USDT? Read the guide") stay sentence case.

## Layout

Max width 72rem with 1rem/1.5rem gutters. One idea per screen on the home page, each section numbered (`.section-index`, 01–04). Wide screens pin two sections: the fee sum (230vh) and the steps track (320vh), both only with JS and without reduced motion.

## Elevation & Depth

Depth comes from light, not shadows: the current behind, glass where something floats over it (the nav pill: night at 72% with an 18px blur), solid night panels for anything you read. Panels have a 1px paper hairline at 10%.

## Shapes

Panels 2rem radius, fields and choices 1rem, actions and badges are pills.

## Components

- **Buttons** (`src/components/ui/Button.tsx`): primary ember pill (never small), secondary paper tint, ghost outline. All lift 2px on hover and press down on tap.
- **Calculator** (`src/components/calculator/Calculator.tsx`): dark fields with an ember focus ring; method and area are radio rows whose selected fill slides between options (`layoutId`); the payout is an odometer (`RollingNumber`, structure read by an e2e test).
- **Fee sum** (`src/components/calculator/FeeBoard.tsx`): gross, minus each fee, a drawn rule, equals the payout. Lines settle as you scroll via one CSS variable `--p`.
- **Steps** (`src/components/home/RouteTrack.tsx`): outlined numerals that fill with ember as the track passes.
- **Cash areas** (`src/components/calculator/ExitBoards.tsx`): cards that tilt towards the pointer with a following glow and a route drawn on arrival.
- **Navigation** (`src/components/layout/Navbar.tsx`): transparent over the home hero, a floating glass pill once scrolled, hides while reading down, active-section pill, scroll progress line; mobile sheet opens with a circular wipe.
- **Order ticket** (`src/components/order/OrderForm.tsx`): the selection with a torn edge; it shares a view-transition name with the calculator panel, so the panel morphs into it.
- **Status screen** (`src/components/layout/StatusScreen.tsx`): 404 and errors over the current.

### Pages and calls to action

- **Home** (`/`): calculator, fees, how it works, cash areas, FAQ, then `CtaBand`. On phones a sticky pill (`StickyCta`) carries the live payout back to the calculator once it has scrolled away; it steps aside for the calculator, the band, the footer and any focused field.
- **Guide** (`/guide`): six chapters over the current, each with its own `data-glow`/`data-warm`. A sticky contents rail with a sliding pill and a progress line on desktop; a bottom chapter pill with progress on phones. Two hands-on demos: the network matcher (same road draws, different roads break) and the address check (ends light up, a scan sweeps the middle, the swapped character flares). Demo addresses are fake, fail the checksum and can't be selected.
- **Track** (`/track`): the reference as a ticket strip, `LX-` printed and ten slots that land as you type or fill in a run on paste; a short shake on an unknown reference; the strip morphs into the status page reference (`ViewTransition name="order-ref"`). Orders on this device below, each removable.
- **CtaBand**: the end of every public page (home, guide, track, legal at `size="sm"`). Split headline, one magnetic primary, an optional quiet secondary link.

## Motion

Tokens: `--ease-out-expo` (cubic-bezier(0.16, 1, 0.3, 1)), `--ease-in-out-quart`, 200/450/800 ms; JS mirror in `src/components/motion/tokens.ts` with one spring.

The current degrades with the device: no real GPU (a software renderer such as SwiftShader or llvmpipe) gets one still frame, like reduced motion; a weak GPU whose frames keep running long first drops to half resolution, then freezes on its last frame.

### Named Rules

- **The price is never held back.** No `data-reveal` on the calculator or anything holding the payout; the panel only slides (transform).
- **Above the fold animates in CSS** (`data-reveal="split-load"` / `"fade-load"`), so it never waits for hydration (LCP).
- **Below the fold reveals once** through one IntersectionObserver (`MotionRoot`), and content is hidden only after an inline script has set `html.js`: without JS everything is visible.
- **Transform and opacity only**, scroll state in motion values or CSS variables, never React state. Known exceptions: the mobile menu's clip-path wipe and `flex-grow` on the 6px fee bar.
- **Interruptible**: CSS transitions and springs, never chained timeouts.
- **Reduced motion**: no Lenis, no pinning, a still shader frame, instant page swaps, loops run once.
- **Shader budget**: one WebGL context per page, half resolution (a third on touch, 30 fps), starts when the browser is idle, pauses off screen and in hidden tabs, CSS gradient fallback.
- Lenis smooths the wheel only; touch scrolling stays native.

## Do and Don't

- Do let the current change light between sections; don't put a second canvas on a page.
- Do keep one ember action per view; don't colour secondary actions ember.
- Don't invent numbers, testimonials or licences; don't animate a figure the user is reading after it settles.
