import { describe, expect, it } from "vitest";
import { currentStates, monitoringDown } from "./monitoring";

const now = new Date("2026-12-07T10:00:00Z");
const ago = (min: number) => new Date(now.getTime() - min * 60_000);

describe("monitoringDown", () => {
  it("fresh watching network is up", () => {
    expect(monitoringDown([{ networkId: "tron", state: "watching", lastOkAt: ago(1) }], ["tron"], now)).toEqual({ down: false, since: null, networks: [] });
  });
  it("stale lastOkAt (6 min) is down with since", () => {
    expect(monitoringDown([{ networkId: "tron", state: "watching", lastOkAt: ago(6) }], ["tron"], now)).toEqual({ down: true, since: ago(6), networks: ["tron"] });
  });
  it("error state is down", () => {
    const r = monitoringDown([{ networkId: "bsc", state: "error", lastOkAt: ago(1) }], ["bsc"], now);
    expect(r).toEqual({ down: true, since: ago(1), networks: ["bsc"] });
  });
  it("an enabled network with no state yet is down", () => {
    expect(monitoringDown([], ["tron"], now)).toEqual({ down: true, since: null, networks: ["tron"] });
  });
  it("a disabled network does not count", () => {
    expect(monitoringDown([{ networkId: "bsc", state: "error", lastOkAt: ago(30) }], [], now)).toEqual({ down: false, since: null, networks: [] });
  });
  it("one down row of a network is enough, and since is the oldest lastOkAt", () => {
    const r = monitoringDown(
      [{ networkId: "tron", state: "watching", lastOkAt: ago(1) }, { networkId: "tron", state: "error", lastOkAt: ago(20) }, { networkId: "bsc", state: "error", lastOkAt: ago(9) }],
      ["tron", "bsc"],
      now,
    );
    expect(r).toEqual({ down: true, since: ago(20), networks: ["tron", "bsc"] });
  });
});

describe("currentStates", () => {
  it("keeps only rows for addresses still watched, so an old address's frozen row cannot hold monitoring down", () => {
    const old = { networkId: "tron", address: "TOld", state: "watching", lastOkAt: ago(60) };
    const cur = { networkId: "tron", address: "TNew", state: "watching", lastOkAt: ago(1) };
    const otherNet = { networkId: "bsc", address: "TNew", state: "watching", lastOkAt: ago(1) };
    const kept = currentStates([old, cur, otherNet], [{ networkId: "tron", address: "TNew" }]);
    expect(kept).toEqual([cur]);
    expect(monitoringDown(kept, ["tron"], now)).toEqual({ down: false, since: null, networks: [] });
    // without the filter the old row would report the network down
    expect(monitoringDown([old, cur], ["tron"], now).down).toBe(true);
  });
});
