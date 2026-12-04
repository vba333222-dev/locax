/** Display-only split of the converted value. Money itself is computed in @locax/pricing. */
export function shares(parts: string[]): number[] {
  const n = parts.map(Number);
  const total = n.reduce((a, b) => a + b, 0);
  return n.map((v) => (total > 0 ? (v / total) * 100 : 0));
}

/** A real fee must never read as "0.0%". */
export function shareLabel(pct: number, format: (v: string) => string): string {
  return pct > 0 && pct < 0.1 ? `<${format("0.1")}%` : `${format(pct.toFixed(1))}%`;
}
