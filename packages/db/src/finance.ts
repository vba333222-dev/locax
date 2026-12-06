import { and, desc, eq, gte, inArray, lt, sql, type SQL } from "drizzle-orm";
import { audit } from "./admin";
import type { Db } from "./client";
import { balanceEntries, CASH_CATEGORIES, cashEntries, orders, type CashDirection } from "./schema";

/**
 * Bookkeeping for the whole business (every payout method). Profit per COMPLETED order:
 *   usdt × deposit rate − (payout − balance used), each order rounded to a whole rupiah.
 * The deposit rate is captured automatically (fallback: the quote rate, flagged as an estimate).
 * Rate risk (deposit → completion) is reported apart and never added to profit.
 */
export type Range = { from: Date; to: Date };
const METHODS = ["cash", "bank", "ewallet", "atm"] as const;
type Method = (typeof METHODS)[number];

export class FinanceError extends Error {
  constructor(
    public code: "INVALID_INPUT" | "NOT_FOUND" | "ALREADY_VOIDED" | "IS_REVERSAL",
    message: string,
  ) {
    super(message);
  }
}

export const usdtSql = sql`coalesce(${orders.depositReceivedUsdt}, ${orders.usdtToSend})`;
const dep = sql`coalesce(${orders.depositRateIdr}, ${orders.rateIdr})`;
const cost = sql`(${orders.payoutIdr} - ${orders.balanceUsedIdr})`;
export const profitSql = sql`round(${usdtSql} * ${dep} - ${cost})`;
const profit = profitSql;
const usdt = usdtSql;
const margin = sql`round(${usdt} * ${orders.rateIdr} - ${cost})`;
const risk = sql`case when ${orders.completeRateIdr} is null then null else round(${usdt} * (${orders.completeRateIdr} - ${dep})) end`;
const txt = (e: SQL) => sql<string>`trim_scale(coalesce(sum(${e}), 0))::text`.mapWith(String);
const cnt = (e: SQL = sql`1`) => sql<number>`count(${e})::int`.mapWith(Number);
const inSigned = sql`(case when ${cashEntries.direction} = 'in' then 1 else -1 end) * ${cashEntries.amountIdr}`;
const completedIn = (r: Range) => and(eq(orders.status, "COMPLETED"), gte(orders.completedAt, r.from), lt(orders.completedAt, r.to));

export interface FinanceOrderRow {
  reference: string;
  payoutMethod: string;
  completedAt: Date | null;
  usdt: string;
  rateIdr: string;
  depositRateIdr: string | null;
  completeRateIdr: string | null;
  payoutIdr: string;
  costIdr: string;
  profitIdr: string;
  rateRiskIdr: string | null;
  estimate: boolean;
}

export async function financeOrders(db: Db, r: Range, page: { limit: number; offset: number }): Promise<FinanceOrderRow[]> {
  return db
    .select({
      reference: orders.reference,
      payoutMethod: orders.payoutMethod,
      completedAt: orders.completedAt,
      usdt: sql<string>`trim_scale(${usdt})::text`.mapWith(String),
      rateIdr: orders.rateIdr,
      depositRateIdr: orders.depositRateIdr,
      completeRateIdr: orders.completeRateIdr,
      payoutIdr: orders.payoutIdr,
      costIdr: sql<string>`${cost}::text`.mapWith(String),
      profitIdr: sql<string>`${profit}::text`.mapWith(String),
      rateRiskIdr: sql<string | null>`(${risk})::text`,
      estimate: sql<boolean>`${orders.depositRateIdr} is null`.mapWith(Boolean),
    })
    .from(orders)
    .where(completedIn(r))
    .orderBy(desc(orders.completedAt))
    .limit(page.limit)
    .offset(page.offset);
}

export interface FinanceSummary {
  orders: number;
  closedOther: number;
  usdt: string;
  payoutIdr: string;
  costIdr: string;
  marginIdr: string;
  rateDiffIdr: string;
  profitIdr: string;
  spreadIdr: string;
  serviceIdr: string;
  networkIdr: string;
  promoIdr: string;
  rateRiskIdr: string;
  rateRiskOrders: number;
  estimateOrders: number;
  cashInIdr: string;
  capitalIdr: string;
  cashOutIdr: string;
  /** Order corrections and other adjustments: they change profit. */
  correctionsIdr: string;
  /** Compensation credited by LocaX: a cost. */
  compensationIdr: string;
  /** Balances paid out in cash (negative): money out, not profit. */
  cashPaidIdr: string;
  /** Reports frozen before adjustment types had one total; read only from stored reports. */
  adjustmentsIdr?: string;
  netProfitIdr: string;
  liabilityIdr: string;
  byMethod: Record<Method, { orders: number; usdt: string; payoutIdr: string; profitIdr: string }>;
}

/** WITA calendar day of an instant (UTC+8, no DST). */
export const witaDay = (d: Date) => new Date(d.getTime() + 8 * 3600_000).toISOString().slice(0, 10);

export async function financeSummary(db: Db, r: Range): Promise<FinanceSummary> {
  const fromDay = witaDay(r.from);
  const toDayExcl = witaDay(r.to);
  const [[o], methods, [closed], [cash], [adj], [liab]] = await Promise.all([
    db
      .select({
        orders: cnt(),
        usdt: txt(usdt),
        payoutIdr: txt(sql`${orders.payoutIdr}`),
        costIdr: txt(cost),
        marginIdr: txt(margin),
        profitIdr: txt(profit),
        spreadIdr: txt(sql`${orders.spreadIdr}`),
        serviceIdr: txt(sql`${orders.serviceFeeIdr}`),
        networkIdr: txt(sql`${orders.networkFeeIdr}`),
        promoIdr: txt(sql`${orders.promoIdr}`),
        rateRiskIdr: txt(risk),
        rateRiskOrders: cnt(sql`${orders.completeRateIdr}`),
        estimateOrders: sql<number>`count(*) filter (where ${orders.depositRateIdr} is null)::int`.mapWith(Number),
      })
      .from(orders)
      .where(completedIn(r)),
    db
      .select({ method: orders.payoutMethod, orders: cnt(), usdt: txt(usdt), payoutIdr: txt(sql`${orders.payoutIdr}`), profitIdr: txt(profit) })
      .from(orders)
      .where(completedIn(r))
      .groupBy(orders.payoutMethod),
    db
      .select({ n: cnt() })
      .from(orders)
      .where(and(inArray(orders.status, ["REFUNDED", "REJECTED", "CANCELLED", "EXPIRED"]), gte(orders.updatedAt, r.from), lt(orders.updatedAt, r.to))),
    db
      .select({
        // by category group; a reversal keeps the category and flips the direction, so it nets its original to zero
        cashIn: txt(sql`case when ${cashEntries.category} = 'other_income' then ${inSigned} else 0 end`),
        capital: txt(sql`case when ${cashEntries.category} = 'capital' then ${inSigned} else 0 end`),
        cashOut: txt(sql`case when ${cashEntries.category} in ('capital','other_income') then 0 else -${inSigned} end`),
      })
      .from(cashEntries)
      .where(and(gte(cashEntries.occurredOn, fromDay), lt(cashEntries.occurredOn, toDayExcl))),
    db
      .select({
        corrections: txt(sql`case when ${balanceEntries.adjustmentType} in ('order_correction','other') then ${balanceEntries.amountIdr} else 0 end`),
        compensation: txt(sql`case when ${balanceEntries.adjustmentType} = 'compensation' then ${balanceEntries.amountIdr} else 0 end`),
        cashPaid: txt(sql`case when ${balanceEntries.adjustmentType} = 'cash_payout' then ${balanceEntries.amountIdr} else 0 end`),
      })
      .from(balanceEntries)
      .where(and(eq(balanceEntries.kind, "adjustment"), gte(balanceEntries.createdAt, r.from), lt(balanceEntries.createdAt, r.to))),
    db.select({ s: txt(sql`${balanceEntries.amountIdr}`) }).from(balanceEntries),
  ]);
  const byMethod = Object.fromEntries(METHODS.map((m) => [m, { orders: 0, usdt: "0", payoutIdr: "0", profitIdr: "0" }])) as FinanceSummary["byMethod"];
  for (const m of methods) if ((METHODS as readonly string[]).includes(m.method)) byMethod[m.method as Method] = { orders: m.orders, usdt: m.usdt, payoutIdr: m.payoutIdr, profitIdr: m.profitIdr };
  // a cash payout from a balance settles what LocaX owed: it is not a cost
  const net = BigInt(o!.profitIdr) + BigInt(cash!.cashIn) - BigInt(cash!.cashOut) - BigInt(adj!.corrections) - BigInt(adj!.compensation);
  return {
    ...o!,
    rateDiffIdr: String(BigInt(o!.profitIdr) - BigInt(o!.marginIdr)),
    closedOther: closed!.n,
    cashInIdr: cash!.cashIn,
    capitalIdr: cash!.capital,
    cashOutIdr: cash!.cashOut,
    correctionsIdr: adj!.corrections,
    compensationIdr: adj!.compensation,
    cashPaidIdr: adj!.cashPaid,
    netProfitIdr: String(net),
    liabilityIdr: liab!.s,
    byMethod,
  };
}

export interface CashEntry {
  id: string;
  occurredOn: string;
  direction: string;
  category: string;
  amountIdr: string;
  note: string;
  reversesId: string | null;
  reversed: boolean;
  createdBy: string;
  createdAt: Date;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const validDay = (s: string) => DAY.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);

export async function addCashEntry(
  db: Db,
  e: { occurredOn: string; direction: CashDirection; category: string; amountIdr: string; note: string },
  actor: string,
): Promise<{ id: string }> {
  const note = e.note.trim();
  const cats = CASH_CATEGORIES[e.direction] as readonly string[] | undefined;
  if (!validDay(e.occurredOn) || !cats?.includes(e.category) || !/^[1-9]\d{0,17}$/.test(e.amountIdr) || note.length < 1 || note.length > 200)
    throw new FinanceError("INVALID_INPUT", "A valid date, a category for that direction, a whole rupiah amount above 0 and a note (1 to 200 characters) are needed.");
  return db.transaction(async (tx) => {
    const [row] = await tx.insert(cashEntries).values({ occurredOn: e.occurredOn, direction: e.direction, category: e.category, amountIdr: e.amountIdr, note, createdBy: actor }).returning({ id: cashEntries.id });
    await audit(tx as unknown as Db, actor, "cash.add", row!.id, { ...e, note });
    return row!;
  });
}

/** Voids an entry by a reversing one (opposite direction, same amount, same day and category). Once per entry. */
export async function voidCashEntry(db: Db, id: string, actor: string): Promise<{ id: string }> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new FinanceError("NOT_FOUND", "Entry not found.");
  return db.transaction(async (tx) => {
    const [row] = await tx.select().from(cashEntries).where(eq(cashEntries.id, id)).for("update");
    if (!row) throw new FinanceError("NOT_FOUND", "Entry not found.");
    if (row.reversesId) throw new FinanceError("IS_REVERSAL", "A correction cannot be voided.");
    const [done] = await tx.select({ id: cashEntries.id }).from(cashEntries).where(eq(cashEntries.reversesId, id));
    if (done) throw new FinanceError("ALREADY_VOIDED", "This entry was already voided.");
    const [rev] = await tx
      .insert(cashEntries)
      .values({
        occurredOn: row.occurredOn,
        direction: row.direction === "in" ? "out" : "in",
        category: row.category,
        amountIdr: row.amountIdr,
        note: `Correction: ${row.note}`.slice(0, 200),
        reversesId: id,
        createdBy: actor,
      })
      .returning({ id: cashEntries.id });
    await audit(tx as unknown as Db, actor, "cash.void", id, { reversal: rev!.id });
    return rev!;
  });
}

/** Entries whose day is within [fromDay, toDay] (inclusive, WITA dates), newest day first. */
export async function listCashEntries(db: Db, q: { fromDay: string; toDay: string }): Promise<CashEntry[]> {
  return db
    .select({
      id: cashEntries.id,
      occurredOn: cashEntries.occurredOn,
      direction: cashEntries.direction,
      category: cashEntries.category,
      amountIdr: cashEntries.amountIdr,
      note: cashEntries.note,
      reversesId: cashEntries.reversesId,
      reversed: sql<boolean>`exists (select 1 from cash_entries r where r.reverses_id = "cash_entries"."id")`.mapWith(Boolean),
      createdBy: cashEntries.createdBy,
      createdAt: cashEntries.createdAt,
    })
    .from(cashEntries)
    .where(and(gte(cashEntries.occurredOn, q.fromDay), sql`${cashEntries.occurredOn} <= ${q.toDay}`))
    .orderBy(desc(cashEntries.occurredOn), desc(cashEntries.createdAt));
}
