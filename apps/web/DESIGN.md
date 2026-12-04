---
name: LocaX
description: The calculator is the green guide sign over the road. Asphalt ground, sign-green boards with an inset white border, white Highway-Gothic type, one amber for the action and the payout.
colors:
  almond-50: "#FFFFFF"
  almond-100: "#EEF1EF"
  almond-200: "#DDE4E0"
  almond-300: "#C5CFC9"
  almond-400: "#BFDCCB"
  cypress-950: "#0D1210"
  cypress-900: "#006A44"
  cypress-800: "#00583A"
  cypress-700: "#3E5A4C"
  cypress-600: "#5E7A6C"
  orange-50: "#FFF6D6"
  orange-100: "#FFEBA6"
  orange-500: "#FFC20E"
  orange-600: "#F2B000"
  orange-700: "#7A5200"
  brown-700: "#5A3B22"
  steel: "#39403C"
  success: "#1F6B4A"
  warning: "#8F5A00"
  error: "#B3261E"
typography:
  display:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 5.2vw, 4.75rem)"
    fontWeight: 850
    lineHeight: 0.98
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4vw, 3.25rem)"
    fontWeight: 850
    lineHeight: 1.02
    letterSpacing: "-0.015em"
  destination:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 6vw, 4.25rem)"
    fontWeight: 900
    lineHeight: 1
  figure:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 5vw, 3.25rem)"
    fontWeight: 900
    lineHeight: 1
    fontFeature: "tnum"
  value:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    fontFeature: "tnum"
  board-label:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    letterSpacing: "0.025em"
  title:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.375
  lead:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
  body:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
  km-post:
    fontFamily: "Overpass, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 900
    lineHeight: 1.2
    letterSpacing: "0.06em"
    fontFeature: "tnum"
rounded:
  sign: "1.75rem"
  sign-sm: "1.25rem"
  card: "1.5rem"
  exit-option: "0.9rem"
  control: "0.75rem"
  sign-tab: "0.6rem"
  km-post: "0.4rem"
  pill: "9999px"
spacing:
  gutter: "1rem"
  gutter-sm: "1.5rem"
  board: "1.5rem"
  board-lg: "2.5rem"
  section: "5rem"
  section-lg: "7rem"
components:
  button-primary:
    backgroundColor: "{colors.orange-500}"
    textColor: "{colors.cypress-950}"
    rounded: "{rounded.control}"
    padding: "0 1.5rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.orange-600}"
  button-primary-lg:
    backgroundColor: "{colors.orange-500}"
    textColor: "{colors.cypress-950}"
    rounded: "{rounded.control}"
    padding: "0 2rem"
    height: "3.5rem"
  button-secondary:
    backgroundColor: "{colors.cypress-900}"
    textColor: "{colors.almond-200}"
    rounded: "{rounded.control}"
    padding: "0 1.5rem"
    height: "3rem"
  button-secondary-hover:
    backgroundColor: "{colors.cypress-800}"
  button-board-outline:
    textColor: "{colors.almond-50}"
    rounded: "{rounded.control}"
    padding: "0 1.25rem"
    height: "3rem"
  button-board-outline-active:
    backgroundColor: "{colors.almond-50}"
    textColor: "{colors.cypress-900}"
  input-field:
    backgroundColor: "{colors.almond-50}"
    textColor: "{colors.cypress-950}"
    rounded: "{rounded.control}"
    padding: "0 1rem"
    height: "3rem"
  exit-option:
    textColor: "{colors.almond-50}"
    rounded: "{rounded.exit-option}"
    padding: "0.5rem 0.75rem"
    height: "4rem"
  exit-option-active:
    backgroundColor: "{colors.almond-50}"
    textColor: "{colors.cypress-900}"
  sign-board:
    backgroundColor: "{colors.cypress-900}"
    textColor: "{colors.almond-50}"
    rounded: "{rounded.sign}"
    padding: "2.5rem"
  sign-board-brown:
    backgroundColor: "{colors.brown-700}"
    textColor: "{colors.almond-50}"
    rounded: "{rounded.sign}"
    padding: "2.25rem"
  sign-tab:
    textColor: "{colors.almond-50}"
    typography: "{typography.value}"
    rounded: "{rounded.sign-tab}"
    padding: "0 0.75rem"
    height: "2.75rem"
  km-post:
    backgroundColor: "{colors.almond-50}"
    textColor: "{colors.cypress-900}"
    typography: "{typography.km-post}"
    rounded: "{rounded.km-post}"
    padding: "0.2rem 0.55rem"
  rate-badge:
    backgroundColor: "{colors.orange-500}"
    textColor: "{colors.cypress-950}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.25rem 0.75rem"
  nav-header:
    backgroundColor: "{colors.cypress-950}"
    textColor: "{colors.almond-200}"
    height: "4rem"
---

# Design System: LocaX

## Overview

**Creative North Star: "The Gantry"**

The public site is a drive under an Indonesian overhead gantry at night. The ground is asphalt, near-black with a green cast. Information lives on guide signs: sign-green plates with generous rounded corners, a white border inset from the edge, white type cut in Overpass, the open descendant of Highway Gothic. Kuta and Denpasar are exits with arrows that point the way they leave the road. Amber is lane paint: it marks the one action, the payout figure, and the dashes that run between sections.

The page reads like signage, not like a fintech landing page. Every number sits in one label grid (name on the left, value right-aligned, unit beside it) with tabular figures, and the payout is always the largest figure on any board. One calculator state drives every board on the page, so the fee board, the exit boards and the hero calculator never disagree. Sections are addressed like kilometre posts (KM 1 to KM 4), and scrolling is the drive: boards approach, rows settle, the route's centre line draws itself.

Density is low and the type is big. Boards are few and large, set on open asphalt; the steel truss, posts and hangers are drawn in CSS, never photographed. Confirmed rejections: the fintech hero (headline, card, trust row), the tropical tourist poster, coral, indigo, and photography as decoration.

**Key Characteristics:**
- Dark asphalt ground for the whole public page; light neutrals only on plain working pages (legal body, order flow).
- Sign-green boards with an inset white rule are the only container on the asphalt.
- One amber, rationed to the action, the payout and lane paint.
- One label grid for every number, tabular figures, payout largest.
- Overpass at heavy weights (800 to 900) for everything that reads as a sign.
- Motion is the drive: arrival, approach, pass-under, all optional and behind reduced-motion and `@supports` gates.

## Colors

A night road: near-black asphalt, retroreflective white, sign green, one amber, and a brown sign for rest.

The scale names are historical (almond = light neutrals, cypress = asphalt and sign green, orange = amber). Use the names as they are; `src/lib/tokens.ts` and `globals.css` `@theme` are the source and a test keeps them in sync.

### Primary
- **Guide-Sign Green** (cypress-900): the plate of every board, the secondary button fill, the text colour of a selected option on a white chip, and sign-green headings on light pages. White on it passes 4.5:1.
- **Deep Sign Green** (cypress-800): pressed or hover state of green fills; the pending rate badge.

### Secondary
- **Lane Amber** (orange-500): the primary button, the payout figure, the second line of the hero headline, lane-paint dashes and centre lines, the route's drawn centre line, the km progress bar, nav link underlines, text selection. Amber is a fill or a large figure: on green it is only for large text (3:1); on asphalt it passes 4.5:1.
- **Worn Amber** (orange-600): hover of the primary button.
- **Amber Ink** (orange-700): the one amber that may be text on a light ground (accent badge text, the input caret).
- **Amber Wash** (orange-100, orange-50): accent badge ground on light pages.

### Tertiary
- **Tourist-Sign Brown** (brown-700): the rest-stop FAQ board only, as Indonesian tourist-information signs are brown.

### Neutral
- **Asphalt** (cypress-950): the page ground of the public site, the header, footer and mobile menu, and the label colour on amber.
- **Truss Steel** (steel): the truss lattice and scrollbar thumb; the truss rails and posts use the slightly lighter #4a524d and darker #2c322f in their gradients. The road shoulder under the route is #171d1a.
- **Retroreflective White** (almond-50): type on boards, the inset border, the km-post plate, selected options, input fields.
- **Pale Road** (almond-100): page ground of light working pages; skeleton loading.
- **Dim White** (almond-200): secondary text on boards, form labels on dark, the focus ring on dark surfaces.
- **Rule Grey** (almond-300): borders and dividers on light pages.
- **Sign Mint** (almond-400): muted text on green and asphalt (notes, intros, footer), the input's resting border, one fee-bar segment.
- **Muted Asphalt** (cypress-700, cypress-600): muted ink and placeholders on light grounds.
- **Status** (success, warning, error): only with a label, never colour alone; on boards they sit on a white chip.

### Named Rules
**The One Amber Rule.** Amber is lane paint. It marks the single action per view, the payout figure (and the payout share of the fee bar), and road markings. It is never body text on a light ground and never carries white text.

**The Asphalt Label Rule.** Anything set on amber is asphalt (cypress-950) and bold. White on amber is a forbidden pair and a test asserts it fails.

**The Plate Rule.** Colour areas on the asphalt are signs: green, or brown for the rest stop. There are no other tinted panels, gradients or glows on the public page.

## Typography

**Display Font:** Overpass (self-hosted variable 100 to 900, latin subset, with ui-sans-serif, system-ui fallback)
**Body Font:** Overpass (same family)

**Character:** One family, the open descendant of Highway Gothic, does everything. Signs are set heavy (800 to 900) and tight; running text is regular at a relaxed 1.6. Russian, Chinese and Japanese fall back to the system sans because the subset is latin only.

### Hierarchy
- **Display** (850, clamp 2.5 to 4.75rem, 0.98, -0.02em, balanced): the hero headline on the gantry board and legal page titles. The second line of the hero is amber.
- **Headline** (850, clamp 2 to 3.25rem, 1.02, -0.015em, balanced): section titles, each led by its km-post.
- **Destination** (900, clamp 2.5 to 4.25rem, 1): exit names on the delivery boards.
- **Figure** (900, clamp 2 to 3.25rem, 1, tabular): the payout, amber. In the hero calculator it scales with the container (clamp 2.1rem, 7cqi, 3rem) and rolls digit by digit.
- **Value** (800, 1.25 to 1.5rem, tabular): every other value in a label grid, right-aligned.
- **Board label** (800, 1.25rem, uppercase, wide tracking): the name of a board (calculator, fee breakdown).
- **Title** (800, 1.25rem, 1.375): step titles on the route signs, FAQ questions (700).
- **Lead** (400, 1.125rem): section intros, max 28 to 36rem.
- **Body** (400, 1rem, 1.6): answers, notes, legal text, max about 42rem.
- **Label** (600, 0.875rem): form labels, hints, badges, disclaimers.
- **Km-post** (900, 0.875rem, 0.06em, tabular): the section address.

### Named Rules
**The Label Grid Rule.** Every number is a row: name left, value right-aligned in Overpass extrabold with tabular figures, unit or note beneath the name or beside the value. Rows are divided by 2px white rules at 25% on boards.

**The Largest Figure Rule.** On any board, the payout is the biggest number, in amber, weight 900. No other figure competes with it.

**The CJK Leading Rule.** Chinese and Japanese headings drop the negative tracking and take line-height 1.25. Place names, payout-method chips and exit-board names never break inside a word (`word-break: keep-all`); exit-board names drop to clamp(1.75rem, 4.2vw, 3.5rem). The Japanese hero title shrinks to clamp(2rem, 3.6vw, 3.25rem); the Russian one to clamp(2rem, 3.9vw, 3.5rem) and hyphenates.

## Layout

One centred container (max 72rem, 1rem gutter, 1.5rem from 640px) on a full-bleed asphalt ground. Sections run 5rem top and bottom, 7rem from 1024px, and are separated by lane paint rather than background changes: a dashed amber line (56px dash, 112px period, 6px high) or a double amber centre line (two 3px rules). The footer opens with a centre line.

The hero is a single sign across the container, hung from a truss (2.25rem high) by two hangers at 18% from each edge, with posts at both page edges from 768px. On wide screens the sign splits into headline and calculator with a 3px white divider between; on phones it stacks and the hero subhead is dropped below 640px. Continue has two render points, one hidden per breakpoint: below 1024px it comes right after the payout and fee legend, with network, payout method and area after it; from 1024px it sits at the foot of the board. No action sticks to the viewport.

Inside the calculator (a size container) the network select and payout method sit side by side from a 32rem container. Payout methods are a wrapping row of chips that grow to fill the line and never get narrower than their longest word. The area selector is one column below a 20rem container and two above.

Text-plus-board sections use a 0.8 : 1.2 two-column grid from 1024px (title and lead left, board right). The route is four signs in a row joined by a drawn road segment under each, on phones one road down the left edge with the stops beside it. The exit boards are a two-column grid from 768px, mirrored so each arrow points outward. The FAQ sign is sticky beside its list on wide screens.

Breakpoints follow Tailwind defaults: 640px (gutter, sign radius), 768px (posts, exit grid), 1024px (two-column layouts, pass-under, desktop nav).

## Elevation & Depth

Depth is physical: signs are plates hanging in the dark, lifted by a tight contact shadow and a long soft drop below. The inset white border is drawn with stacked inset shadows rather than a CSS border so it sits a few pixels inside the edge, as on a real sign. Nothing else on the asphalt casts a shadow except the header once the page scrolls.

### Shadow Vocabulary
- **Sign plate** (`box-shadow: inset 0 0 0 6px <plate>, inset 0 0 0 9px #fff, 0 2px 3px rgb(0 0 0 / 0.35), 0 40px 60px -30px rgb(0 0 0 / 0.7)`): every sign. Under 640px the inset is 4px / 6.5px and the drop 0 30px 50px -30px.
- **Header lift** (`box-shadow: 0 12px 28px -18px rgb(0 0 0 / 0.8)`): animated onto the sticky header over the first 5rem of scroll.
- **Card** (`--shadow-card`): light surface cards on working pages only.

### Named Rules
**The Hanging Plate Rule.** A sign's depth comes from its inset rule and its drop into the dark. Do not add glows, coloured shadows, blur or glass to a sign.

## Shapes

Generous, sign-like rounding: 1.75rem on signs (1.25rem under 640px), 0.9rem on exit options, 0.75rem on controls, 0.6rem on sign tabs, 0.4rem on km-posts, and full pills for badges and the fee bar. Borders on the asphalt are white: 2px on fields and segment options, 3px on exit options, sign tabs and the board-outline button. The inset white rule is the signature silhouette; every board carries it.

Exit arrows are thick-stroked (3 to 3.25) diagonal arrows pointing the way each exit leaves the road: Kuta up-left, Denpasar up-right.

## Components

### Buttons
Heavy, flat, sign-coloured.
- **Shape:** gently rounded (0.75rem), minimum height 3rem (3.5rem large).
- **Primary:** amber fill, asphalt bold label at 1.175rem (1.25rem large). One per view. The small size is refused in code for primary.
- **Hover / Focus:** a 2px lift on hover (motion-safe), 1px press on active, amber deepens to orange-600. Focus is a 3px outline 3px out, asphalt on light, dim white on dark.
- **Secondary:** sign-green fill, dim white label; hover to deep green.
- **Board outline:** on a sign, a 3px white outline with white label; hover or selected fills white with a green label ("Choose this area").
- **Ghost:** 2px green outline on light working pages.

### Chips
- **Rate badge:** a pill with a dot and words, never colour alone: amber for demo and delayed, white chip with green or red text for live and down, deep green for pending.
- **Status badge:** the same pill family on light pages (neutral, success, warning, error, accent).

### Cards / Containers
- **Sign:** the container of the public page. Green plate, 1.75rem corners, inset white rule, padding 1.5rem rising to 2.5rem.
- **Brown sign:** the same plate in tourist-sign brown, for the FAQ.
- **Surface card:** white, 1.5rem corners, rule-grey border and the card shadow, for light working pages only.

### Inputs / Fields
- **Style:** white field, 2px mint border, 0.75rem corners, min 3rem, 1.125rem medium text, suffix unit (USDT) in bold muted ink at the end.
- **Focus:** the border turns sign green and a 4px amber ring surrounds the whole field; the inner control draws no second outline.
- **Error:** red border; on a board the error message sits on a white chip so it keeps 4.5:1.
- **Method chips:** payout method as a wrapping row of chips that grow to fill the line (never narrower than their longest word), 2px white at 50% at rest, solid white with green text when chosen. Exit options are the larger version: arrow, area name and courier fee.

### Navigation
- **Header:** sticky, asphalt at 95% with backdrop blur, 4rem high. Links are dim white semibold, turning white with a 2px amber underline 8px below. A 3px amber km bar along the bottom edge fills with scroll progress (hidden where scroll timelines are unsupported).
- **Language switch:** a 2px outlined group; the active language is a white chip with asphalt text.
- **Mobile:** a full-screen asphalt menu where each link is its own sign in display type.

### Km-post
A small white plate with green tabular text ("KM 1") set inline at the start of a section headline, decorative to assistive tech. It is the section's address on the drive, numbers only.

### Sign tab
The exit-number tab: a 2.75rem square-ish plate with a 3px white border and a heavy tabular numeral, used on the route signs.

### Fee board
The quote as a sign: board label and rate badge on top, then label-grid rows (rate, gross, service fee, network fee, courier fee), the amber payout row, and what you will send. It reads the same state as the hero calculator.

### Fee bar
A 0.75rem pill split into proportional segments with 2px gaps, decorative; the legend under it carries the shares as text. Segments are amber for the payout share (it is the payout, as on the board), white for the service fee, mint (almond-400) for the network fee; a fee too small to see keeps a 4px sliver.

### Motion (the drive)
All motion sits behind `prefers-reduced-motion: no-preference`; scroll effects sit behind `@supports (animation-timeline: ...)`, so content is complete without any of it. One easing everywhere, `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Arrival:** the truss drops in (0.9s), the hangers draw down (0.7s, 0.2s delay), the board swings down from a 10° tilt (0.7s), a headlight sweep crosses it once (1.6s, 0.35s delay), the hero text rises in steps of 0.08s.
- **Approach:** boards rise from 3rem below at 0.9 scale and 0.2 opacity across their entry.
- **Pass-under:** on screens 1024px and wider only, the hero board tips back 22° and fades to 0.35 as it leaves the top. Phones keep it still because it holds the input.
- **Rows and stops:** fee rows and FAQ items slide in from 1.5rem left, staggered by entry range; exit boards swing in from their own side; route signs light up from 0.55 brightness; the centre line draws stretch by stretch.
- **Numbers:** digits roll like a mechanical counter, 0.7s with 35ms per place; fee bar segments grow over 0.6s.
- **Details:** FAQ answers open by animating block size (0.45s); the plus turns 45°; exit arrows nudge 6px outward on hover.

## Do's and Don'ts

### Do:
- **Do** put every block of content on the asphalt into a sign: green plate, 1.75rem corners, the inset white rule.
- **Do** set every figure in the label grid with tabular numbers, and make the payout the largest, amber, weight 900.
- **Do** use exactly one amber primary action per view, with an asphalt bold label.
- **Do** separate sections with lane paint (amber dashes or the double centre line), not background changes.
- **Do** address sections with a km-post in the headline line, numbers only.
- **Do** gate every animation behind `prefers-reduced-motion: no-preference` and every scroll effect behind `@supports`; the page must be complete without them.
- **Do** keep text pairs to the tested contrast list in `src/lib/tokens.ts`; add a pair there before using a new one.

### Don't:
- **Don't** set amber as text on a light ground or put white text on amber (both are tested forbidden pairs).
- **Don't** use coral, indigo, or photography as decoration on the public page.
- **Don't** build a fintech hero (headline, floating card, trust row) or a tropical poster.
- **Don't** add blur to titles or to approaching boards, and don't animate the hero board away on phones.
- **Don't** add tinted panels, gradients, glows or glass to the asphalt (the sticky header's 95% asphalt with backdrop blur is the one exception); depth comes from the hanging plate.
- **Don't** use colour alone for status; every badge has words.
- **Don't** apply this system to `/admin`; it keeps its previous look under `.legacy`.
