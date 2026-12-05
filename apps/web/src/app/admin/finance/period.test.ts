import { describe, expect, it } from "vitest";
import { witaRange } from "./period";

const iso = (r: { range: { from: Date; to: Date } }) => [r.range.from.toISOString(), r.range.to.toISOString()];

describe("witaRange", () => {
  it("today is the WITA calendar day", () => {
    const r = witaRange({ p: "today" }, new Date("2026-12-04T16:30:00Z"));
    expect(r.fromDay).toBe("2026-12-05");
    expect(r.toDay).toBe("2026-12-05");
    expect(iso(r)).toEqual(["2026-12-04T16:00:00.000Z", "2026-12-05T16:00:00.000Z"]);
  });
  it("defaults to this month", () => {
    const r = witaRange({}, new Date("2026-12-05T03:00:00Z"));
    expect([r.fromDay, r.toDay, r.p]).toEqual(["2026-12-01", "2026-12-31", "month"]);
    expect(iso(r)[1]).toBe("2026-12-31T16:00:00.000Z");
  });
  it("7d is seven days ending today", () => {
    const r = witaRange({ p: "7d" }, new Date("2026-12-05T03:00:00Z"));
    expect([r.fromDay, r.toDay]).toEqual(["2026-11-29", "2026-12-05"]);
  });
  it("takes a custom range and refuses a reversed, invalid or over-long one", () => {
    const now = new Date("2026-12-05T03:00:00Z");
    expect(witaRange({ from: "2026-11-01", to: "2026-11-15" }, now)).toMatchObject({ fromDay: "2026-11-01", toDay: "2026-11-15", p: "range" });
    for (const q of [{ from: "2026-12-10", to: "2026-12-01" }, { from: "2026-02-30", to: "2026-03-01" }, { from: "x", to: "y" }, { from: "2024-01-01", to: "2026-01-01" }])
      expect(witaRange(q, now).p).toBe("month");
  });
});
