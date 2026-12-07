import { describe, expect, it } from "vitest";
import { money, usdt } from "./_ui";

describe("money", () => {
  it("groups integers", () => expect(money("1625000")).toBe("1,625,000"));
  it("keeps the minus sign", () => expect(money("-24375")).toBe("-24,375"));
  it("groups only the integer part", () => expect(money("1000.12345678")).toBe("1,000.12345678"));
  it("leaves a plain fraction alone", () => expect(money("100.00000000")).toBe("100.00000000"));
});

describe("usdt", () => {
  it("drops an all-zero fraction", () => expect(usdt("100.00000000")).toBe("100"));
  it("drops trailing zeros and groups", () => expect(usdt("1000.50000000")).toBe("1,000.5"));
  it("keeps small amounts exact", () => expect(usdt("0.00000100")).toBe("0.000001"));
});
