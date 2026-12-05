import { can, financeOrders, listCashEntries } from "@locax/db";
import { currentAdmin } from "@/lib/server/admin";
import { witaRange } from "../period";

export const dynamic = "force-dynamic";

/** A cell for a spreadsheet: quoted, and never read as a formula. */
const cell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v);
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};
const line = (vs: unknown[]) => vs.map(cell).join(",");

export async function GET(req: Request): Promise<Response> {
  const a = await currentAdmin();
  if (!a || !can(a.user.role, "finance.read")) return new Response("Forbidden", { status: 403 });
  const q = Object.fromEntries(new URL(req.url).searchParams);
  const period = witaRange(q);
  const [rows, cash] = await Promise.all([financeOrders(a.db, period.range, { limit: 100_000, offset: 0 }), listCashEntries(a.db, { fromDay: period.fromDay, toDay: period.toDay })]);
  const out = [
    line(["Completed orders", `${period.fromDay} to ${period.toDay} (WITA)`]),
    line(["reference", "completed_at_utc", "method", "usdt", "quote_rate", "deposit_rate", "complete_rate", "payout_idr", "cost_idr", "profit_idr", "rate_risk_idr", "estimate"]),
    ...rows.map((r) => line([r.reference, r.completedAt, r.payoutMethod, r.usdt, r.rateIdr, r.depositRateIdr, r.completeRateIdr, r.payoutIdr, r.costIdr, r.profitIdr, r.rateRiskIdr, r.estimate ? "yes" : "no"])),
    "",
    line(["Cash book"]),
    line(["date", "direction", "category", "amount_idr", "note", "reverses", "voided", "created_by", "created_at_utc"]),
    ...cash.map((e) => line([e.occurredOn, e.direction, e.category, e.amountIdr, e.note, e.reversesId, e.reversed ? "yes" : "no", e.createdBy, e.createdAt])),
  ];
  return new Response(`﻿${out.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="locax-finance-${period.fromDay}-${period.toDay}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
