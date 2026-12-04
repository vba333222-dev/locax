import localFont from "next/font/local";

// next/font preloads the file and size-matches the fallback, so headings do not rewrap when it loads.
// shortcut: Overpass serves the old Gantry pages only; delete it once every public page uses the new faces.
const overpass = localFont({ src: "./font-files/overpass-latin.woff2", weight: "100 900", variable: "--font-overpass" });

// next/font/local cannot give each file its own unicode-range, so Latin and Cyrillic are separate families
// stacked in --font-display / --font-sans. The Cyrillic file is not preloaded: the browser fetches it only
// when a Cyrillic glyph is on screen (font loader options must be literals, hence the repeated range). zh/ja fall back to the system CJK fonts (CJK web fonts are too large).

// Geologica: display, variable weight. Onest: body and UI, variable weight.
const displayLatin = localFont({ src: "./font-files/geologica-latin.woff2", weight: "100 900", variable: "--font-display-latin" });
const displayCyrillic = localFont({ src: "./font-files/geologica-cyrillic.woff2", weight: "100 900", variable: "--font-display-cyr", preload: false, declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }] });
const bodyLatin = localFont({ src: "./font-files/onest-latin.woff2", weight: "100 900", variable: "--font-body-latin" });
const bodyCyrillic = localFont({ src: "./font-files/onest-cyrillic.woff2", weight: "100 900", variable: "--font-body-cyr", preload: false, declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }] });

export const fontClass = [overpass, displayLatin, displayCyrillic, bodyLatin, bodyCyrillic].map((f) => f.variable).join(" ");
