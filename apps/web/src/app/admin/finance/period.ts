import { witaDay, type Range } from "@locax/db";

export type Period = { range: Range; fromDay: string; toDay: string; p: "today" | "7d" | "month" | "range" };

const H8 = 8 * 3600_000;
const DAY = 86_400_000;
/** Start of a WITA day (UTC+8, no DST) as a UTC instant. */
const start = (day: string) => new Date(Date.parse(`${day}T00:00:00Z`) - H8);
const valid = (s?: string): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);
const shift = (day: string, days: number) => new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
const make = (fromDay: string, toDay: string, p: Period["p"]): Period => ({ range: { from: start(fromDay), to: start(shift(toDay, 1)) }, fromDay, toDay, p });

/** The finance period from the query string, in WITA days. Bad or reversed input falls back to this month; at most 366 days. */
export function witaRange(q: { p?: string; from?: string; to?: string }, now: Date = new Date()): Period {
  const today = witaDay(now);
  if (valid(q.from) && valid(q.to) && q.from <= q.to && Date.parse(q.to) - Date.parse(q.from) < 366 * DAY) return make(q.from, q.to, "range");
  if (q.p === "today") return make(today, today, "today");
  if (q.p === "7d") return make(shift(today, -6), today, "7d");
  const first = `${today.slice(0, 8)}01`;
  const [y, m] = [Number(today.slice(0, 4)), Number(today.slice(5, 7))];
  const last = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  return make(first, last, "month");
}
