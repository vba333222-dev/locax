import localFont from "next/font/local";

// next/font preloads the files and size-matches the fallback, so headings do not rewrap when they load.
// shortcut: latin subset only, add the latin-ext files when a locale needs them.
const inter = localFont({
  src: "../../../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
});
const fraunces = localFont({
  src: "../../../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-fraunces",
  adjustFontFallback: "Times New Roman",
});

export const adminFontClass = `legacy ${inter.variable} ${fraunces.variable}`;
