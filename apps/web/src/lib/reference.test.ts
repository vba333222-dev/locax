import { describe, expect, it } from "vitest";
import { extractReference, normalizeReference, pastedReference, REFERENCE } from "./reference";

describe("normalizeReference", () => {
  it("uppercases and inserts the dash", () => expect(normalizeReference("lx7k2m9qx4tp")).toBe("LX-7K2M9-QX4TP"));
  it("maps Crockford look-alikes", () => expect(normalizeReference("LX-7K2O9")).toBe("LX-7K209"));
  it("maps I and L to 1 without a prefix", () => expect(normalizeReference("i")).toBe("LX-1"));
  it("reads a lone L as the start of the typed prefix", () => expect(normalizeReference("l")).toBe("LX-"));
  it("keeps the prefix for empty input", () => expect(normalizeReference("")).toBe("LX-"));
  it("caps at ten characters", () => expect(normalizeReference("LX-7K2M9-QX4TPZZZ")).toBe("LX-7K2M9-QX4TP"));
  it("produces a valid reference when complete", () => expect(REFERENCE.test(normalizeReference("7k2m9qx4tp"))).toBe(true));
});

describe("extractReference", () => {
  it("finds the reference in an order URL", () => expect(extractReference("https://x.io/en/order/LX-7K2M9-QX4TP?a=1")).toBe("LX-7K2M9-QX4TP"));
  it("trims and uppercases pasted text", () => expect(extractReference("  lx-7k2m9-qx4tp\n")).toBe("LX-7K2M9-QX4TP"));
  it("returns null without a reference", () => expect(extractReference("hello")).toBeNull());
});

describe("pastedReference", () => {
  it("takes a whole reference from anywhere", () => expect(pastedReference("LX-AAAAA", "see https://x.io/en/order/LX-7K2M9-QX4TP")).toBe("LX-7K2M9-QX4TP"));
  it("takes the partial reference out of prose, ignoring the words around it", () => expect(pastedReference("", "My order is LX-7K2M9-QX4T")).toBe("LX-7K2M9-QX4T"));
  it("appends a pasted second half to what is already typed", () => expect(pastedReference("LX-7K2M9", "QX4TP")).toBe("LX-7K2M9-QX4TP"));
});
