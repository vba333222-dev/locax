/** Pure helpers for the dashboard charts: scales, paths, axis numbers, period maths. */
export const scale = ([d0, d1]: [number, number], [r0, r1]: [number, number]) => (v: number) => (d1 === d0 ? r0 : r0 + ((v - d0) / (d1 - d0)) * (r1 - r0));

/** The smallest of 1, 1.5, 2, 2.5, 5, 10 × 10^n that is at least v (an axis top people can read). */
export function niceMax(v: number): number {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return ([1, 1.5, 2, 2.5, 5, 10].find((m) => m * p >= v) ?? 10) * p;
}

export const linePath = (pts: Array<[number, number]>) => pts.map(([x, y], i) => `${i ? "L" : "M"}${+x.toFixed(2)},${+y.toFixed(2)}`).join("");

export function change(cur: number, prev: number): { pct: number | null; dir: "up" | "down" | "flat" | "new" } {
  if (prev === 0) return cur === 0 ? { pct: 0, dir: "flat" } : { pct: null, dir: "new" };
  const pct = Math.round(((cur - prev) / Math.abs(prev)) * 100);
  return { pct, dir: pct > 0 ? "up" : pct < 0 ? "down" : "flat" };
}

export function compactIdr(n: number): string {
  const a = Math.abs(n);
  const s = a >= 1e9 ? `${+(a / 1e9).toFixed(1)}B` : a >= 1e6 ? `${+(a / 1e6).toFixed(1)}M` : a >= 1e3 ? `${+(a / 1e3).toFixed(0)}K` : String(a);
  return `${n < 0 ? "-" : ""}Rp${s}`;
}

export const PERIODS = [
  { key: "30d", label: "30 days", days: 30, bucket: "day" },
  { key: "90d", label: "90 days", days: 90, bucket: "day" },
  { key: "12m", label: "12 months", days: 365, bucket: "week" },
] as const;
export type PeriodKey = (typeof PERIODS)[number]["key"];

const wita = (d: Date) => new Date(d.getTime() + 8 * 3600_000).toISOString().slice(0, 10);
const add = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** The chosen period ending today (WITA), the one before it, and the heatmap window (at most 90 days). */
export function periodDays(key: string | undefined, now: Date = new Date()) {
  const p = PERIODS.find((x) => x.key === key) ?? PERIODS[0];
  const toDay = wita(now);
  const fromDay = add(toDay, -(p.days - 1));
  return {
    key: p.key as PeriodKey,
    bucket: p.bucket as "day" | "week",
    cur: { fromDay, toDay },
    prev: { fromDay: add(fromDay, -p.days), toDay: add(fromDay, -1) },
    heat: { fromDay: p.days > 90 ? add(toDay, -89) : fromDay, toDay },
  };
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** The busiest slot, and the quietest daytime hour (08:00-22:00) across the week, in words. */
export function busyWords(grid: number[][]): { busiest: string | null; quietest: string | null } {
  let best = { n: 0, d: 0, h: 0 };
  grid.forEach((r, d) => r.forEach((n, h) => { if (n > best.n) best = { n, d, h }; }));
  const byHour = Array.from({ length: 24 }, (_, h) => grid.reduce((s, r) => s + r[h]!, 0));
  let q = 8;
  for (let h = 8; h < 22; h++) if (byHour[h]! < byHour[q]!) q = h;
  const total = byHour.reduce((a, b) => a + b, 0);
  return {
    busiest: best.n ? `${DAYS[best.d]} ${hh(best.h)}–${hh((best.h + 1) % 24)} (${best.n} order${best.n === 1 ? "" : "s"})` : null,
    quietest: total ? `${hh(q)}–${hh(q + 1)} across the week` : null,
  };
}
