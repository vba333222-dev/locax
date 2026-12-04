import { isValidTronAddress } from "@locax/db";
import { describe, expect, it } from "vitest";
import { EXAMPLE } from "./example";

describe("guide example addresses", () => {
  it("look like TRON addresses", () => {
    for (const a of [EXAMPLE.order, EXAMPLE.pasted]) {
      expect(a).toHaveLength(34);
      expect(a.startsWith("T")).toBe(true);
    }
  });
  it("differ in exactly one character, in the middle", () => {
    const diffs = [...EXAMPLE.order].flatMap((c, i) => (c === EXAMPLE.pasted[i] ? [] : [i]));
    expect(diffs).toHaveLength(1);
    expect(diffs[0]).toBe(EXAMPLE.diffAt);
    expect(EXAMPLE.diffAt).toBeGreaterThanOrEqual(15);
    expect(EXAMPLE.diffAt).toBeLessThanOrEqual(20);
  });
  it("can never receive money: both fail the checksum", () => {
    expect(isValidTronAddress(EXAMPLE.order)).toBe(false);
    expect(isValidTronAddress(EXAMPLE.pasted)).toBe(false);
  });
});
