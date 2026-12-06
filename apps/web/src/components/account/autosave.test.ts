import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createAutosaver } from "./autosave";

const deferred = () => {
  let resolve!: () => void;
  const p = new Promise<void>((r) => (resolve = r));
  return { p, resolve };
};

describe("createAutosaver", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("saves once, with the last value, after typing stops", async () => {
    const save = vi.fn(async (_v: string) => {});
    const statuses: string[] = [];
    const a = createAutosaver(save, (s) => statuses.push(s), 800);
    a.set("S");
    await vi.advanceTimersByTimeAsync(300);
    a.set("Sa");
    await vi.advanceTimersByTimeAsync(300);
    a.set("Sarah");
    await vi.advanceTimersByTimeAsync(799);
    expect(save).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(save.mock.calls).toEqual([["Sarah"]]);
    expect(statuses).toEqual(["saving", "saved"]);
  });

  it("flush saves at once (blur, leaving the page)", async () => {
    const save = vi.fn(async (_v: string) => {});
    const a = createAutosaver(save, () => {}, 800);
    a.set("Sarah");
    await a.flush();
    expect(save.mock.calls).toEqual([["Sarah"]]);
    await vi.advanceTimersByTimeAsync(1000);
    expect(save).toHaveBeenCalledTimes(1);
    await a.flush();
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("never runs two saves at once: a change during a save goes after it", async () => {
    const first = deferred();
    const save = vi.fn((v: string) => (v === "A" ? first.p : Promise.resolve()));
    const a = createAutosaver(save, () => {}, 800);
    a.set("A");
    await vi.advanceTimersByTimeAsync(800);
    a.set("B");
    await vi.advanceTimersByTimeAsync(800);
    expect(save.mock.calls).toEqual([["A"]]);
    first.resolve();
    await vi.advanceTimersByTimeAsync(0);
    expect(save.mock.calls).toEqual([["A"], ["B"]]);
  });

  it("reports an error and keeps going", async () => {
    const statuses: string[] = [];
    const save = vi.fn(async (v: string) => {
      if (v === "bad") throw new Error("400");
    });
    const a = createAutosaver(save, (s) => statuses.push(s), 800);
    a.set("bad");
    await a.flush();
    a.set("good");
    await a.flush();
    expect(statuses).toEqual(["saving", "error", "saving", "saved"]);
  });

  it("skips values already saved, starting from the initial one; a failed value can be retried", async () => {
    const save = vi.fn(async (v: string) => {
      if (v === "bad") throw new Error("400");
    });
    const a = createAutosaver<string>(save, () => {}, 800, "Sarah");
    a.set("Sarah");
    await a.flush();
    expect(save).not.toHaveBeenCalled();
    a.set("Sara");
    await a.flush();
    a.set("Sara");
    await a.flush();
    expect(save.mock.calls).toEqual([["Sara"]]);
    a.set("bad");
    await a.flush();
    a.set("bad");
    await a.flush();
    expect(save.mock.calls.filter(([v]) => v === "bad")).toHaveLength(2);
  });
});
