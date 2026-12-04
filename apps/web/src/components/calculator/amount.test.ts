import { describe, expect, it } from "vitest";
import { parseAmount } from "./amount";

describe("parseAmount", () => {
  it("never changes the size of a number", () => {
    const en = ["100,5", "1,000", "1,000.25", "100.", " 1 000 ", ""].map((v) => parseAmount(v, "en"));
    expect(en).toEqual(["100.5", "1000", "1000.25", "100", "1000", ""]);
    expect([parseAmount("100,5", "ru"), parseAmount("1,000", "ru"), parseAmount("1 000,5", "ru")]).toEqual(["100.5", "1.000", "1000.5"]);
  });
  it("rejects instead of guessing", () => {
    for (const v of ["-50", "1e3", "12abc", "1.000,50", "1,0000", "0,500", "1.2.3", "1234567890", "."]) expect(parseAmount(v, "en"), v).toBeNull();
  });
});
