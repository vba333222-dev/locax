import { createHash } from "node:crypto";
import { desc, eq, like, sql } from "drizzle-orm";
import { audit } from "./admin";
import type { Db } from "./client";
import { financeOrders, financeSummary, listCashEntries, witaDay, type CashEntry, type FinanceOrderRow, type FinanceSummary, type Range } from "./finance";
import { financeReports } from "./schema";

/** The frozen content of one finance report. Dates are ISO strings so the JSON is stable. */
export type ReportPayload = {
  version: 1;
  number: string;
  fromDay: string;
  toDay: string;
  generatedAt: string;
  generatedBy: string;
  summary: FinanceSummary;
  orders: Array<Omit<FinanceOrderRow, "completedAt"> & { completedAt: string | null }>;
  cash: Array<Omit<CashEntry, "createdAt"> & { createdAt: string }>;
};
export type StoredReport = { number: string; fromDay: string; toDay: string; payload: ReportPayload; sha256: string; intact: boolean; createdBy: string; createdAt: Date };

export class ReportError extends Error {
  constructor(
    public code: "TOO_LARGE" | "NOT_FOUND",
    message: string,
  ) {
    super(message);
  }
}

/** JSON with object keys sorted at every depth: the same data always gives the same text, so the same fingerprint. */
export function canonicalJson(v: unknown): string {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (v instanceof Date) return JSON.stringify(v.toISOString());
  if (Array.isArray(v)) return `[${v.map(canonicalJson).join(",")}]`;
  const o = v as Record<string, unknown>;
  return `{${Object.keys(o)
    .filter((k) => o[k] !== undefined)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonicalJson(o[k])}`)
    .join(",")}}`;
}
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const MAX_ROWS = 20_000;

/** Freezes the period's figures into a numbered report (LXF-YYYY-MM-NNNN, WITA month of creation). */
export async function createFinanceReport(
  db: Db,
  p: { fromDay: string; toDay: string; range: Range },
  actor: string,
  now: Date = new Date(),
  opts: { maxRows?: number } = {},
): Promise<{ number: string; sha256: string }> {
  const max = opts.maxRows ?? MAX_ROWS;
  const [summary, rows, cash] = await Promise.all([
    financeSummary(db, p.range),
    financeOrders(db, p.range, { limit: max + 1, offset: 0 }),
    listCashEntries(db, { fromDay: p.fromDay, toDay: p.toDay }),
  ]);
  if (rows.length > max) throw new ReportError("TOO_LARGE", `More than ${max.toLocaleString("en-US")} orders in this period. Choose a shorter period.`);
  const prefix = `LXF-${witaDay(now).slice(0, 7)}-`;
  return db.transaction(async (tx) => {
    // one number at a time: two reports created together still get consecutive, distinct numbers
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('finance_reports_number'))`);
    const [{ n }] = (await tx.select({ n: sql<number>`count(*)::int`.mapWith(Number) }).from(financeReports).where(like(financeReports.number, `${prefix}%`))) as [{ n: number }];
    const number = `${prefix}${String(n + 1).padStart(4, "0")}`;
    const payload: ReportPayload = {
      version: 1,
      number,
      fromDay: p.fromDay,
      toDay: p.toDay,
      generatedAt: now.toISOString(),
      generatedBy: actor,
      summary,
      orders: rows.map((r) => ({ ...r, completedAt: r.completedAt ? r.completedAt.toISOString() : null })),
      cash: cash.map((c) => ({ ...c, createdAt: c.createdAt.toISOString() })),
    };
    const text = canonicalJson(payload);
    const sha256 = sha(text);
    await tx.insert(financeReports).values({ number, fromDay: p.fromDay, toDay: p.toDay, payload: text, sha256, createdBy: actor, createdAt: now });
    await audit(tx as unknown as Db, actor, "report.create", number, { fromDay: p.fromDay, toDay: p.toDay, sha256 });
    return { number, sha256 };
  });
}

/** The archived report; `intact` says whether the stored text still hashes to the stored fingerprint. */
export async function getFinanceReport(db: Db, number: string): Promise<StoredReport | null> {
  const [r] = await db.select().from(financeReports).where(eq(financeReports.number, number));
  if (!r) return null;
  return { number: r.number, fromDay: r.fromDay, toDay: r.toDay, payload: JSON.parse(r.payload) as ReportPayload, sha256: r.sha256, intact: sha(r.payload) === r.sha256, createdBy: r.createdBy, createdAt: r.createdAt };
}

export async function listFinanceReports(db: Db, q: { limit: number }) {
  return db
    .select({ number: financeReports.number, fromDay: financeReports.fromDay, toDay: financeReports.toDay, sha256: financeReports.sha256, createdBy: financeReports.createdBy, createdAt: financeReports.createdAt })
    .from(financeReports)
    .orderBy(desc(financeReports.createdAt), desc(financeReports.number))
    .limit(q.limit);
}
