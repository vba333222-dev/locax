import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./contrast";
import { contrastPairs, forbiddenPairs, palette } from "./tokens";

describe("brand colours", () => {
  it("uses the exact brand hex values", () => {
    expect(palette.cypress[950]).toBe("#0D1210");
    expect(palette.cypress[900]).toBe("#006A44");
    expect(palette.orange[500]).toBe("#FFC20E");
    expect(palette.night[950]).toBe("#07090C");
    expect(palette.ember[500]).toBe("#FF8A3D");
  });
});

describe("contrast (WCAG 2.2 AA)", () => {
  it.each(contrastPairs)("$name meets $min:1", ({ fg, bg, min }) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(min);
  });

  it.each(forbiddenPairs)("$name stays below 4.5:1 (do not use for body text)", ({ fg, bg }) => {
    expect(contrastRatio(fg, bg)).toBeLessThan(4.5);
  });

  it("matches the known reference value for black on white", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
  });
});

describe("globals.css stays in sync with tokens.ts", () => {
  const css = readFileSync(join(__dirname, "../app/globals.css"), "utf8").toLowerCase();
  const flat: Array<[string, string]> = [];
  for (const [family, shades] of Object.entries(palette)) {
    if (typeof shades === "string") continue;
    if (family === "status") continue;
    for (const [shade, hex] of Object.entries(shades)) flat.push([`--color-${family}-${shade}`, hex as string]);
  }
  it.each(flat)("%s = %s", (name, hex) => {
    expect(css).toContain(`${name}: ${hex.toLowerCase()}`);
  });
  it.each(Object.entries(palette.status))("status %s", (key, hex) => {
    expect(css).toContain(`--color-${key}: ${hex.toLowerCase()}`);
  });
});
