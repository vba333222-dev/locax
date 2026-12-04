import { describe, expect, it } from "vitest";
import { formatDecimal, formatIdr } from "./index";

describe("number formats", () => {
  it("groups per locale", () => {
    for (const l of ["en", "zh", "ja"] as const) expect(formatIdr("16500000", l)).toBe("Rp16,500,000");
    expect(formatIdr("16500000", "ru")).toBe("Rp16\u00a0500\u00a0000");
    expect(formatDecimal("1000.5", "ru")).toBe("1\u00a0000,5");
    expect(formatDecimal("1000.5", "ja")).toBe("1,000.5");
  });
});
