/**
 * LocaX design tokens: single source of truth for colour.
 * Mirrored in src/app/globals.css (@theme). A test (tokens.test.ts) fails if the two drift apart.
 *
 * Dusk: ink night, warm paper type, sea teal accent, ember for the action and the payout. Public site and admin.
 */
export const palette = {
  // ---- Dusk (2026-12-04 redesign): ink night, warm paper type, sea teal accent, ember for the action and payout.
  night: {
    950: "#07090C",
    900: "#0C1117",
    800: "#141B24",
    700: "#1F2935",
    600: "#2E3A48",
  },
  mist: {
    50: "#F4F1EA",
    100: "#E4E0D6",
    200: "#C9C4B8",
    300: "#9E9A90",
    400: "#6F6C66",
  },
  dusk: {
    300: "#6FC3BC",
    500: "#2B8A8A",
    700: "#0F4C52",
  },
  ember: {
    300: "#FFC58A",
    500: "#FF8A3D",
    600: "#F06F1E",
    700: "#A9440B",
  },
  // Status colours sit outside the 60-30-10 ratio and are used sparingly (badges, form states).
  status: {
    success: "#1F6B4A",
    warning: "#8F5A00",
    error: "#B3261E",
  },
  white: "#FFFFFF",
} as const;

/** Dusk roles, for the public site and admin alike. */
export const dusk = {
  bg: palette.night[950],
  surface: palette.night[900],
  panel: palette.night[800],
  line: palette.night[600],
  text: palette.mist[50],
  textSoft: palette.mist[200],
  textMuted: palette.mist[300],
  accent: palette.dusk[300],
  cta: palette.ember[500],
  ctaInk: palette.night[950],
  payout: palette.ember[500],
} as const;

/**
 * Pairs that must pass contrast in tests.
 * min = 4.5 for normal text, 3 for large/bold text and UI components (WCAG 2.2 AA).
 */
export const contrastPairs: ReadonlyArray<{
  name: string;
  fg: string;
  bg: string;
  min: 3 | 4.5;
}> = [
  // Dusk
  { name: "dusk: text on bg", fg: dusk.text, bg: dusk.bg, min: 4.5 },
  { name: "dusk: text on surface", fg: dusk.text, bg: dusk.surface, min: 4.5 },
  { name: "dusk: text on panel", fg: dusk.text, bg: dusk.panel, min: 4.5 },
  { name: "dusk: soft text on panel", fg: dusk.textSoft, bg: dusk.panel, min: 4.5 },
  { name: "dusk: muted text on bg", fg: dusk.textMuted, bg: dusk.bg, min: 4.5 },
  { name: "dusk: muted text on panel", fg: dusk.textMuted, bg: dusk.panel, min: 4.5 },
  { name: "dusk: accent text on bg", fg: dusk.accent, bg: dusk.bg, min: 4.5 },
  { name: "dusk: accent text on panel", fg: dusk.accent, bg: dusk.panel, min: 4.5 },
  { name: "dusk: payout on bg", fg: dusk.payout, bg: dusk.bg, min: 4.5 },
  { name: "dusk: payout on panel", fg: dusk.payout, bg: dusk.panel, min: 4.5 },
  { name: "dusk: cta label on ember", fg: dusk.ctaInk, bg: dusk.cta, min: 4.5 },
  { name: "dusk: cta label on ember hover", fg: dusk.ctaInk, bg: palette.ember[600], min: 4.5 },
  { name: "dusk: control border on panel", fg: palette.mist[400], bg: dusk.panel, min: 3 },
  { name: "dusk: error on paper chip", fg: palette.status.error, bg: palette.mist[50], min: 4.5 },
  { name: "dusk: success on paper chip", fg: palette.status.success, bg: palette.mist[50], min: 4.5 },
  { name: "dusk: warning on paper chip", fg: palette.status.warning, bg: palette.mist[50], min: 4.5 },
  { name: "dusk: selected option text on paper", fg: palette.night[700], bg: palette.mist[50], min: 4.5 },
  { name: "dusk: focus ring (mist) on bg", fg: palette.mist[50], bg: dusk.bg, min: 3 },
  { name: "dusk: focus ring (mist) on panel", fg: palette.mist[50], bg: dusk.panel, min: 3 },
];

/** Pairs that are intentionally NOT allowed. Tests assert they fail so nobody "fixes" them by accident. */
export const forbiddenPairs: ReadonlyArray<{ name: string; fg: string; bg: string }> = [
  { name: "dusk: paper text on ember", fg: palette.mist[50], bg: palette.ember[500] },
];
