import { describe, expect, it } from "vitest";
import { Backoff } from "./backoff.js";

describe("Backoff", () => {
  it("grows exponentially and caps (no jitter)", () => {
    const b = new Backoff({ baseMs: 1000, maxMs: 10_000, jitter: 0 });
    expect([1, 2, 3, 4, 5, 6].map(() => b.next())).toEqual([1000, 2000, 4000, 8000, 10_000, 10_000]);
  });
  it("applies jitter within [70%, 100%] and never exceeds the cap", () => {
    const low = new Backoff({ baseMs: 1000, maxMs: 60_000, jitter: 0.3, random: () => 0 });
    const high = new Backoff({ baseMs: 1000, maxMs: 60_000, jitter: 0.3, random: () => 1 });
    expect(low.next()).toBe(700);
    expect(high.next()).toBe(1000);
    const capped = new Backoff({ baseMs: 50_000, maxMs: 60_000, jitter: 0.3, random: () => 1 });
    capped.next();
    expect(capped.next()).toBeLessThanOrEqual(60_000);
  });
  it("counts attempts and resets", () => {
    const b = new Backoff({ baseMs: 10, maxMs: 100, jitter: 0 });
    b.next();
    b.next();
    expect(b.attempts).toBe(2);
    b.reset();
    expect(b.attempts).toBe(0);
    expect(b.next()).toBe(10);
  });
});
