import { beforeEach, describe, expect, it, vi } from "vitest";
import { forgetOrder, listOrders, rememberOrder } from "./device-orders";

const ref = (n: number) => `LX-AAAAA-${String(n).padStart(5, "0")}`;
let store: Map<string, string>;

beforeEach(() => {
  store = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
});

describe("device orders", () => {
  it("dedupes, keeping the newest time", () => {
    rememberOrder(ref(1), 1);
    rememberOrder(ref(1), 5);
    expect(listOrders()).toEqual([{ reference: ref(1), createdAt: 5 }]);
  });
  it("lists newest first and caps at ten", () => {
    for (let i = 1; i <= 12; i++) rememberOrder(ref(i), i);
    const list = listOrders();
    expect(list).toHaveLength(10);
    expect(list[0]!.reference).toBe(ref(12));
    expect(list.at(-1)!.reference).toBe(ref(3));
  });
  it("forgets an order", () => {
    rememberOrder(ref(1), 1);
    forgetOrder(ref(1));
    expect(listOrders()).toEqual([]);
  });
  it("treats corrupt storage as empty", () => {
    store.set("locax.orders", "{nope");
    expect(listOrders()).toEqual([]);
  });
  it("ignores invalid references", () => {
    store.set("locax.orders", JSON.stringify([{ reference: "x", createdAt: 1 }]));
    expect(listOrders()).toEqual([]);
  });
  it("never throws when storage is blocked", () => {
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } });
    expect(() => rememberOrder(ref(1))).not.toThrow();
    expect(listOrders()).toEqual([]);
  });
});
