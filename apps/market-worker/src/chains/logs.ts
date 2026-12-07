import { canonicalTxHash, tronHexToBase58, tronToHex, type ChainTransfer } from "@locax/db";
import { unitsToUsdt } from "./units";

export type Standard = "TRC-20" | "BEP-20";
export type ChainSpec = { standard: Standard; contract: string; decimals: number; blockMs: number };

export const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

export const CHAINS: Record<Standard, ChainSpec> = {
  "TRC-20": { standard: "TRC-20", contract: "0xa614f803b6fd780986a42c78ec9c7f77e6ded13c", decimals: 6, blockMs: 3000 }, // TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t
  "BEP-20": { standard: "BEP-20", contract: "0x55d398326f99059ff775485246999027b3197955", decimals: 18, blockMs: 750 },
};

/** 32-byte indexed-address topic: TRON via its 20-byte hex, BSC lowercased, left-padded. */
export function addressTopic(standard: Standard, address: string): string {
  const hex = standard === "TRC-20" ? tronToHex(address) : address.toLowerCase();
  return `0x${hex.slice(2).padStart(64, "0")}`;
}

const str = (v: unknown): v is string => typeof v === "string";
const int = (v: unknown) => (str(v) && /^(0x[0-9a-fA-F]+|\d+)$/.test(v) ? Number(v) : NaN);

/** Reads `eth_getLogs` results or a receipt's `logs`: keeps live USDT Transfers whose recipient is one of `targets`. Anything malformed is skipped. */
export function parseTransferLogs(logs: unknown, spec: ChainSpec, targets: Array<{ address: string; topic: string }>): ChainTransfer[] {
  if (!Array.isArray(logs)) return [];
  const out: ChainTransfer[] = [];
  for (const l of logs) {
    if (!l || typeof l !== "object" || l.removed === true) continue;
    const { address, topics, data, transactionHash, logIndex, blockNumber, blockTimestamp } = l as Record<string, unknown>;
    if (!str(address) || address.toLowerCase() !== spec.contract) continue;
    if (!Array.isArray(topics) || topics.length < 3 || !topics.slice(0, 3).every(str)) continue;
    const [t0, from, to] = topics as string[];
    if (t0!.toLowerCase() !== TRANSFER_TOPIC) continue;
    const target = targets.find((t) => t.topic === to!.toLowerCase());
    if (!target || !str(transactionHash) || !str(data) || !/^0x[0-9a-fA-F]+$/.test(data)) continue;
    const idx = int(logIndex);
    const ts = int(blockTimestamp);
    if (!Number.isInteger(idx) || !Number.isInteger(ts) || !/^0x[0-9a-fA-F]{64}$/.test(from!)) continue;
    const bn = int(blockNumber);
    const raw = BigInt(data).toString();
    const fromHex = `0x${from!.slice(-40).toLowerCase()}`;
    out.push({
      txHash: canonicalTxHash(transactionHash),
      logIndex: idx,
      fromAddress: spec.standard === "TRC-20" ? tronHexToBase58(fromHex) : fromHex,
      toAddress: target.address,
      amountUsdt: unitsToUsdt(raw, spec.decimals),
      rawValue: raw,
      decimals: spec.decimals,
      blockTime: new Date(ts * 1000),
      blockNumber: Number.isInteger(bn) ? bn : null,
    });
  }
  return out;
}
