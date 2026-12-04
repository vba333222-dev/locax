import { createHash } from "node:crypto";

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

function base58Decode(s: string): Buffer | null {
  let n = 0n;
  for (const ch of s) {
    const i = B58.indexOf(ch);
    if (i < 0) return null;
    n = n * 58n + BigInt(i);
  }
  let hex = n.toString(16);
  if (hex.length % 2) hex = `0${hex}`;
  const lead = s.length - s.replace(/^1+/, "").length;
  return Buffer.concat([Buffer.alloc(lead), Buffer.from(hex === "00" ? "" : hex, "hex")]);
}

const sha = (b: Buffer) => createHash("sha256").update(b).digest();

/** TRON address: base58check, 25 bytes, version byte 0x41, so it always starts with "T". Checksum verified. */
export function isValidTronAddress(a: string): boolean {
  if (!/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(a)) return false;
  const raw = base58Decode(a);
  if (!raw || raw.length !== 25 || raw[0] !== 0x41) return false;
  return sha(sha(raw.subarray(0, 21))).subarray(0, 4).equals(raw.subarray(21));
}

/** EVM address format only (0x + 40 hex). EIP-55 checksum is not verified here: always paste from the wallet and double-check. */
export const isValidEvmAddress = (a: string) => /^0x[0-9a-fA-F]{40}$/.test(a);

const BY_STANDARD: Record<string, (a: string) => boolean> = { "TRC-20": isValidTronAddress, "BEP-20": isValidEvmAddress, "ERC-20": isValidEvmAddress };

/** Unknown standards are refused rather than accepted blindly. */
export function validateDepositAddress(standard: string, address: string): boolean {
  const fn = BY_STANDARD[standard];
  return !!fn && fn(address);
}
