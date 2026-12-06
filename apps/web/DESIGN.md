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

<!-- impeccable:design-map -->
Name: LocaX
Colors: status: success #1F6B4A; status: warning #8F5A00; status: error #B3261E
Fonts: Geologica (hero, section, cta, payout, figure, title); Onest (lead, body, label, index)
Spacing: gutter 1rem, gutter-sm 1.5rem, panel 1.25rem, panel-lg 2rem, section 6rem, section-lg 9rem
Radius: panel 2rem, field 1rem, chip 1rem, pill 9999px
Don't:
- Don't invent numbers, testimonials or licences; don't animate a figure the user is reading after it settles.
Do:
- Do let the current change light between sections; don't put a second canvas on a page.
- Do keep one ember action per view; don't colour secondary actions ember.
Map: src/components/motion/flow.ts
Map: src/lib/tokens.ts
Map: src/app/globals.css
Map: src/lib/fonts.ts
Map: src/components/ui/Button.tsx
Map: src/components/calculator/Calculator.tsx
Map: src/components/calculator/FeeBoard.tsx
Map: src/components/home/RouteTrack.tsx
Full: .impeccable/design-full.md (read a section when you need its detail)
