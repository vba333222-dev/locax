import { describe, expect, it } from "vitest";
import { parseIdrInput } from "./idr-input";

describe("IDR amounts typed by staff", () => {
  it("accepts whole rupiah with or without thousands separators, and a sign when allowed", () => {
    expect(parseIdrInput("12050")).toBe("12050");
    expect(parseIdrInput("12.050")).toBe("12050");
    expect(parseIdrInput("1,250,000")).toBe("1250000");
    expect(parseIdrInput(" 100 000 ")).toBe("100000");
    expect(parseIdrInput("-5.000", { signed: true })).toBe("-5000");
  });
  it("refuses decimals, misplaced separators, signs when not allowed, and junk", () => {
    for (const bad of ["1.5", "12,05", "1.50.000", "-5000", "", "abc", "12.050,00"]) expect(parseIdrInput(bad)).toBeNull();
  });
});
