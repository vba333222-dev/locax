import { describe, expect, it } from "vitest";
import { shareLabel, shares } from "./shares";

describe("shares", () => {
  it("splits the converted value into percentages", () => {
    expect(shares(["16137000", "330000", "33000"]).map((v) => v.toFixed(1))).toEqual(["97.8", "2.0", "0.2"]);
    expect(shares(["0", "0", "0"])).toEqual([0, 0, 0]);
  });
  it("never labels a real fee as zero", () => {
    expect([0.04, 0, 2].map((v) => shareLabel(v, String))).toEqual(["<0.1%", "0.0%", "2.0%"]);
  });
});
