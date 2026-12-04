/**
 * LocaX design tokens: single source of truth for colour.
 * Mirrored in src/app/globals.css (@theme). A test (tokens.test.ts) fails if the two drift apart.
 *
 * The Gantry: asphalt ground, sign-green boards with white type, one amber for the action.
 * The scale names (almond = light neutrals, cypress = asphalt and sign green, orange = amber) predate this palette.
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
  // ---- The Gantry (old pages). shortcut: kept until every public page is rebuilt, then delete with .legacy-free admin.
  almond: {
    50: "#FFFFFF",
    100: "#EEF1EF",
    200: "#DDE4E0",
    300: "#C5CFC9",
    400: "#BFDCCB",
  },
  cypress: {
    950: "#0D1210",
    900: "#006A44",
    800: "#00583A",
    700: "#3E5A4C",
    600: "#5E7A6C",
  },
  orange: {
    50: "#FFF6D6",
    100: "#FFEBA6",
    500: "#FFC20E",
    600: "#F2B000",
    700: "#7A5200",
  },
  // The brown tourist-information sign, used for the FAQ board only.
  brown: {
    700: "#5A3B22",
  },
  // Status colours sit outside the 60-30-10 ratio and are used sparingly (badges, form states).
  status: {
    success: "#1F6B4A",
    warning: "#8F5A00",
    error: "#B3261E",
  },
  white: "#FFFFFF",
} as const;

/** Dusk roles: the redesigned public site uses these. */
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

/** Semantic roles. Components use these names, never raw hex. */
export const roles = {
  bg: palette.almond[100],
  surface: palette.almond[50],
  surfaceMuted: palette.almond[100],
  border: palette.almond[300],
  ink: palette.cypress[950],
  inkMuted: palette.cypress[700],
  asphalt: palette.cypress[950],
  inverseBg: palette.cypress[900],
  inverseInk: palette.almond[200],
  inverseInkMuted: palette.almond[400],
  cta: palette.orange[500],
  ctaInk: palette.cypress[950],
  accentText: palette.orange[700],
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
  { name: "ink on bg", fg: roles.ink, bg: roles.bg, min: 4.5 },
  { name: "ink on surface", fg: roles.ink, bg: roles.surface, min: 4.5 },
  { name: "sign green as text on bg", fg: palette.cypress[900], bg: roles.bg, min: 4.5 },
  { name: "muted ink on bg", fg: roles.inkMuted, bg: roles.bg, min: 4.5 },
  { name: "muted ink on surface", fg: roles.inkMuted, bg: roles.surface, min: 4.5 },
  { name: "white on sign green", fg: palette.white, bg: roles.inverseBg, min: 4.5 },
  { name: "inverse ink on sign green", fg: roles.inverseInk, bg: roles.inverseBg, min: 4.5 },
  { name: "inverse muted on sign green", fg: roles.inverseInkMuted, bg: roles.inverseBg, min: 4.5 },
  { name: "inverse muted on asphalt", fg: roles.inverseInkMuted, bg: roles.asphalt, min: 4.5 },
  { name: "white on brown sign", fg: palette.white, bg: palette.brown[700], min: 4.5 },
  { name: "accent text on bg", fg: roles.accentText, bg: roles.bg, min: 4.5 },
  { name: "accent text on surface", fg: roles.accentText, bg: roles.surface, min: 4.5 },
  // Amber is a fill, or a large figure on the board. Its label is asphalt and bold.
  { name: "cta label on amber", fg: roles.ctaInk, bg: roles.cta, min: 4.5 },
  { name: "amber figures on sign green (large text only)", fg: palette.orange[500], bg: palette.cypress[900], min: 3 },
  { name: "amber on asphalt", fg: palette.orange[500], bg: roles.asphalt, min: 4.5 },
  { name: "success on bg", fg: palette.status.success, bg: roles.bg, min: 4.5 },
  { name: "warning on bg", fg: palette.status.warning, bg: roles.bg, min: 4.5 },
  { name: "error on bg", fg: palette.status.error, bg: roles.bg, min: 4.5 },
  { name: "focus ring (asphalt) on bg", fg: palette.cypress[950], bg: roles.bg, min: 3 },
  { name: "focus ring (almond) on sign green", fg: palette.almond[200], bg: palette.cypress[900], min: 3 },
  { name: "focus ring (almond) on asphalt", fg: palette.almond[200], bg: roles.asphalt, min: 3 },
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
  { name: "amber text on light ground", fg: palette.orange[500], bg: roles.bg },
  { name: "white text on amber", fg: palette.white, bg: palette.orange[500] },
  { name: "dusk: paper text on ember", fg: palette.mist[50], bg: palette.ember[500] },
];
