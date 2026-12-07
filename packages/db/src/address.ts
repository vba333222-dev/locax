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

/** `T…` base58 -> `0x` + 40 lowercase hex (the 20-byte EVM form that JSON-RPC logs use). Throws on an invalid address. */
export function tronToHex(base58: string): string {
  if (!isValidTronAddress(base58)) throw new Error(`invalid TRON address: ${base58}`);
  return `0x${base58Decode(base58)!.subarray(1, 21).toString("hex")}`;
}

/** `0x` + 40 hex, or `41` + 40 hex -> base58check TRON address. Throws on anything else. */
export function tronHexToBase58(hex: string): string {
  const m = /^(?:0x|41)([0-9a-fA-F]{40})$/.exec(hex);
  if (!m) throw new Error(`invalid TRON hex address: ${hex}`);
  const body = Buffer.concat([Buffer.from([0x41]), Buffer.from(m[1]!, "hex")]);
  const raw = Buffer.concat([body, sha(sha(body)).subarray(0, 4)]);
  let n = BigInt(`0x${raw.toString("hex")}`);
  let out = "";
  for (; n > 0n; n /= 58n) out = B58[Number(n % 58n)] + out;
  return out; // the 0x41 version byte is non-zero, so there are no leading "1"s to add back
}

/** EVM address format only (0x + 40 hex). EIP-55 checksum is not verified here: always paste from the wallet and double-check. */
export const isValidEvmAddress = (a: string) => /^0x[0-9a-fA-F]{40}$/.test(a);

const BY_STANDARD: Record<string, (a: string) => boolean> = { "TRC-20": isValidTronAddress, "BEP-20": isValidEvmAddress, "ERC-20": isValidEvmAddress };

/** Unknown standards are refused rather than accepted blindly. */
export function validateDepositAddress(standard: string, address: string): boolean {
  const fn = BY_STANDARD[standard];
  return !!fn && fn(address);
}
