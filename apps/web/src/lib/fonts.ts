import localFont from "next/font/local";

// Overpass descends from Highway Gothic, the lettering of road guide signs.
// next/font preloads the file and size-matches the fallback, so headings do not rewrap when it loads.
// shortcut: latin subset only (Overpass has no Cyrillic or CJK), ru/zh/ja fall back to the system sans.
const overpass = localFont({ src: "./font-files/overpass-latin.woff2", weight: "100 900", variable: "--font-overpass" });

export const fontClass = overpass.variable;
