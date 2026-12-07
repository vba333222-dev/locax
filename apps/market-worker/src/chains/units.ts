/** Chain integer -> USDT string with exactly 8 decimals, floored (never rounded up), by BigInt string arithmetic. */
export function unitsToUsdt(raw: string, decimals: number): string {
  const v = BigInt(raw);
  const scaled = decimals >= 8 ? v / 10n ** BigInt(decimals - 8) : v * 10n ** BigInt(8 - decimals);
  const s = scaled.toString().padStart(9, "0");
  return `${s.slice(0, -8)}.${s.slice(-8)}`;
}
