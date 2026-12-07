import { describe, expect, it } from "vitest";
import { tronHexToBase58 } from "@locax/db";
import { unitsToUsdt } from "./units";
import { addressTopic, CHAINS, parseTransferLogs } from "./logs";
import tronLogs from "./fixtures/tron-logs.json";
import bscLogs from "./fixtures/bsc-logs.json";
import bscReceipt from "./fixtures/bsc-receipt.json";

// Real USDT Transfer logs from the public RPCs, plus hand-edited variants (last three of each file) that must be ignored:
// another contract, an Approval topic, removed: true. "Our address" is the recipient of the first real log.
const TRON_US = tronHexToBase58(`0x${tronLogs[0]!.topics[2]!.slice(-40)}`);
const BSC_US = "0x1Ef25B4B44627b1bF63293034156E8DDc308C8E9"; // mixed case, as an order stores it

describe("unitsToUsdt", () => {
  it("converts and floors to exactly 8 places", () => {
    expect(unitsToUsdt("1000000", 6)).toBe("1.00000000");
    expect(unitsToUsdt("100000000000000000001", 18)).toBe("100.00000000");
    expect(unitsToUsdt("123456789", 18)).toBe("0.00000000");
    expect(unitsToUsdt("0", 6)).toBe("0.00000000");
    expect(unitsToUsdt("1", 6)).toBe("0.00000100");
    expect(unitsToUsdt("1999999999999999999", 18)).toBe("1.99999999"); // floor, never round up
    expect(unitsToUsdt("123", 0)).toBe("123.00000000");
  });
});

describe("addressTopic", () => {
  it("pads TRON (via hex) and lowercases BSC", () => {
    expect(addressTopic("TRC-20", TRON_US)).toBe(tronLogs[0]!.topics[2]);
    expect(addressTopic("BEP-20", BSC_US)).toBe(bscLogs[0]!.topics[2]);
  });
});

describe("parseTransferLogs", () => {
  it("parses TRON logs: only USDT transfers to our address, from-address in base58", () => {
    const out = parseTransferLogs(tronLogs, CHAINS["TRC-20"], [{ address: TRON_US, topic: addressTopic("TRC-20", TRON_US) }]);
    expect(out).toEqual([
      {
        txHash: "f8adfd2221132911bdadbc393c8295c31a299b3584cd7edc77e169797c4b5d60",
        logIndex: 0,
        fromAddress: tronHexToBase58("0xd79796981a6752fab4bf0cf2a94bf687140e29ba"),
        toAddress: TRON_US,
        amountUsdt: "2534.51058500",
        rawValue: "2534510585",
        decimals: 6,
        blockTime: new Date(1796643675000),
        blockNumber: 0x548ca00,
      },
    ]);
    expect(out[0]!.fromAddress).toMatch(/^T[1-9A-HJ-NP-Za-km-z]{33}$/);
  });

  it("parses BSC logs: only USDT Transfer to our address, toAddress kept as the order stores it", () => {
    const out = parseTransferLogs(bscLogs, CHAINS["BEP-20"], [{ address: BSC_US, topic: addressTopic("BEP-20", BSC_US) }]);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({
      txHash: "655954b886856468102fdebff9a46a03764be0f6dedb29fea6670ceac69578b0",
      logIndex: 0x1d,
      fromAddress: "0x238a358808379702088667322f80ac48bad5e6c4",
      toAddress: BSC_US,
      amountUsdt: "723.47811803", // 723.478118036188514368 floored
      rawValue: "723478118036188514368",
      decimals: 18,
      blockNumber: 0x838ee00,
    });
    expect(out[0]!.blockTime.getTime()).toBe(Number(bscLogs[0]!.blockTimestamp) * 1000);
  });

  it("matches several targets and keeps each one's own address string", () => {
    const other = "0xC65Fc517582861D6bDaFcE25A58a31E6E0Db4081";
    const out = parseTransferLogs(bscLogs, CHAINS["BEP-20"], [
      { address: BSC_US, topic: addressTopic("BEP-20", BSC_US) },
      { address: other, topic: addressTopic("BEP-20", other) },
    ]);
    expect(out.map((t) => t.toAddress)).toEqual([BSC_US, other]);
  });

  it("parses a BSC receipt's logs for a lookup", () => {
    const out = parseTransferLogs(bscReceipt.logs, CHAINS["BEP-20"], [{ address: BSC_US, topic: addressTopic("BEP-20", BSC_US) }]);
    expect(out).toHaveLength(1); // the receipt also has a non-USDT log to the same address
    expect(out[0]).toMatchObject({ txHash: "655954b886856468102fdebff9a46a03764be0f6dedb29fea6670ceac69578b0", logIndex: 0x1d, toAddress: BSC_US });
  });

  it("skips removed logs, other contracts, Approval, and malformed bodies", () => {
    const t = [{ address: BSC_US, topic: addressTopic("BEP-20", BSC_US) }];
    const variants = bscLogs.slice(3);
    expect(variants).toHaveLength(3);
    expect(parseTransferLogs(variants, CHAINS["BEP-20"], t)).toEqual([]);
    expect(parseTransferLogs("x", CHAINS["BEP-20"], t)).toEqual([]);
    expect(parseTransferLogs(null, CHAINS["BEP-20"], t)).toEqual([]);
    expect(parseTransferLogs({ result: [] }, CHAINS["BEP-20"], t)).toEqual([]);
    const good = bscLogs[0]!;
    const broken = [{ ...good, data: undefined }, { ...good, topics: [good.topics[0]] }, { ...good, transactionHash: undefined }, { ...good, blockTimestamp: undefined }, { ...good, logIndex: "zz" }, null, 5];
    expect(parseTransferLogs(broken, CHAINS["BEP-20"], t)).toEqual([]);
    expect(parseTransferLogs([good], CHAINS["BEP-20"], [])).toEqual([]);
  });
});
