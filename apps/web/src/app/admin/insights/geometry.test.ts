import { describe, expect, it } from "vitest";
import { change, compactIdr, linePath, niceMax, periodDays, scale } from "./geometry";

describe("chart geometry", () => {
  it("scales a domain onto a range", () => {
    const y = scale([0, 100], [200, 0]);
    expect(y(0)).toBe(200);
    expect(y(50)).toBe(100);
    expect(scale([5, 5], [0, 10])(5)).toBe(0);
  });
  it("rounds the axis top up to a readable number", () => {
    expect(niceMax(0)).toBe(1);
    expect(niceMax(87)).toBe(100);
    expect(niceMax(1_234_000)).toBe(1_500_000);
    expect(niceMax(18_077_107)).toBe(20_000_000);
  });
  it("draws a polyline path", () => {
    expect(linePath([[0, 10], [5, 0], [10, 5]])).toBe("M0,10L5,0L10,5");
    expect(linePath([])).toBe("");
  });
  it("describes the change against the previous period", () => {
    expect(change(118, 100)).toEqual({ pct: 18, dir: "up" });
    expect(change(50, 100)).toEqual({ pct: -50, dir: "down" });
    expect(change(10, 0)).toEqual({ pct: null, dir: "new" });
    expect(change(0, 0)).toEqual({ pct: 0, dir: "flat" });
  });
  it("writes rupiah compactly for axes and in full for values", () => {
    expect(compactIdr(18_077_107)).toBe("Rp18.1M");
    expect(compactIdr(950_000)).toBe("Rp950K");
    expect(compactIdr(1_200_000_000)).toBe("Rp1.2B");
    expect(compactIdr(-5000)).toBe("-Rp5K");
    expect(compactIdr(0)).toBe("Rp0");
  });
  it("turns a period choice into WITA days and the previous period of equal length", () => {
    const now = new Date("2026-12-06T04:00:00Z");
    expect(periodDays("30d", now)).toEqual({ key: "30d", bucket: "day", cur: { fromDay: "2026-11-07", toDay: "2026-12-06" }, prev: { fromDay: "2026-10-08", toDay: "2026-11-06" }, heat: { fromDay: "2026-11-07", toDay: "2026-12-06" } });
    expect(periodDays("12m", now)).toMatchObject({ bucket: "week", cur: { fromDay: "2025-12-07", toDay: "2026-12-06" }, heat: { fromDay: "2026-09-08", toDay: "2026-12-06" } });
    expect(periodDays("nope", now).key).toBe("30d");
  });
});

describe("busyWords", () => {
  it("names the busiest slot and the quietest daytime hour", async () => {
    const { busyWords } = await import("./geometry");
    const grid = Array.from({ length: 7 }, () => Array<number>(24).fill(1));
    grid[4]![19] = 9;
    grid[0]![10] = 0; grid[1]![10] = 0; grid[2]![10] = 0;
    expect(busyWords(grid)).toEqual({ busiest: "Fri 19:00–20:00 (9 orders)", quietest: "10:00–11:00 across the week" });
    expect(busyWords(Array.from({ length: 7 }, () => Array<number>(24).fill(0)))).toEqual({ busiest: null, quietest: null });
  });
});
