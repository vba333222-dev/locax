import { describe, expect, it } from "vitest";
import { explorerTxUrl } from "./explorer";

const h = "ab".repeat(32);

describe("explorerTxUrl", () => {
  it("links TRC-20 to Tronscan", () => expect(explorerTxUrl("TRC-20", h)).toBe(`https://tronscan.org/#/transaction/${h}`));
  it("links BEP-20 to BscScan with the 0x prefix", () => expect(explorerTxUrl("BEP-20", h)).toBe(`https://bscscan.com/tx/0x${h}`));
  it("has no link for an unknown standard", () => expect(explorerTxUrl("ERC-20", h)).toBeNull());
});
