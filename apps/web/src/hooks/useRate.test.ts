import { describe, expect, it } from "vitest";
import { allow, openStream } from "@/lib/rate-server";
import { deriveView, type PublicRate } from "./useRate";

const base: PublicRate = { status: "ok", unavailableReason: null, degradedReason: null, rate: "16500", source: "indodax", transport: "ws", ageMs: 1000, staleMs: 30_000 };

describe("deriveView", () => {
  it("connecting before any data", () => expect(deriveView(null, 0, 0)).toEqual({ state: "connecting", rate: null }));

  it("live when fresh over the primary path, age grows on the client", () => {
    expect(deriveView(base, 1000, 4000)).toEqual({ state: "live", rate: "16500", source: "indodax", ageSec: 4 });
  });

  it("delayed for backup source or REST transport", () => {
    expect(deriveView({ ...base, status: "degraded", degradedReason: "BACKUP_SOURCE", source: "tokocrypto" }, 0, 0).state).toBe("delayed");
    expect(deriveView({ ...base, transport: "rest" }, 0, 0).state).toBe("delayed");
  });

  it("never shows live once the payload is older than staleMs, even if the server said ok (frozen connection)", () => {
    expect(deriveView(base, 0, 29_000).state).toBe("live");
    expect(deriveView(base, 0, 29_001)).toEqual({ state: "unavailable", rate: null });
  });

  it("unavailable carries no price, and a payload missing rate/source/age is unavailable", () => {
    expect(deriveView({ ...base, status: "unavailable", rate: null, source: null, transport: null, ageMs: null }, 0, 0)).toEqual({ state: "unavailable", rate: null });
    expect(deriveView({ ...base, rate: null }, 0, 0).state).toBe("unavailable");
    expect(deriveView({ ...base, ageMs: null }, 0, 0).state).toBe("unavailable");
  });
});

describe("api guards", () => {
  it("limits requests per key per window and recovers", () => {
    const k = "t1";
    for (let i = 0; i < 3; i++) expect(allow(k, 3, 1000, 0)).toBe(true);
    expect(allow(k, 3, 1000, 10)).toBe(false);
    expect(allow(k, 3, 1000, 1001)).toBe(true);
    expect(allow("other", 3, 1000, 10)).toBe(true);
  });
  it("caps concurrent streams per key and releases once", () => {
    const rel = [openStream("s", 2), openStream("s", 2)];
    expect(openStream("s", 2)).toBeNull();
    rel[0]!();
    rel[0]!(); // double release must not free a second slot
    expect(openStream("s", 2)).not.toBeNull();
    expect(openStream("s", 2)).toBeNull();
  });
});
