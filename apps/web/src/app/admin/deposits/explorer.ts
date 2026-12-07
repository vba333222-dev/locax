/** Block-explorer page for a stored (canonical: lowercase, no 0x) transaction hash; null when the standard has no known explorer. */
export function explorerTxUrl(standard: string, txHash: string): string | null {
  if (standard === "TRC-20") return `https://tronscan.org/#/transaction/${txHash}`;
  if (standard === "BEP-20") return `https://bscscan.com/tx/0x${txHash}`;
  return null;
}
