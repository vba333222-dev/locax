import clsx from "clsx";
import Link from "next/link";
import { can, CASH_CATEGORIES, financeOrders, financeSummary, listCashEntries, witaDay } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { addCashEntryAction, createReportAction, voidCashEntryAction } from "../actions";
import { ConfirmSubmit } from "../orders/[reference]/Client";
import { btnCls, btnDangerCls, btnGhostCls, Field, Flash, inputCls, METHOD_LABEL, money, PageTitle, Panel, selectCls, when } from "../_ui";
import { witaRange } from "./period";

export const metadata = { title: "Finance" };

const CATEGORY_LABEL: Record<string, string> = {
  operational: "Operational",
  courier: "Courier",
  bank_atm_fees: "Bank / ATM fees",
  salary: "Salary",
  marketing: "Marketing",
  other: "Other expense",
  capital: "Capital (not profit)",
  other_income: "Other income",
};
const PER_PAGE = 50;
const rp = (n: string) => (n.startsWith("-") ? `−Rp${money(n.slice(1))}` : `Rp${money(n)}`);
const usdt = (n: string) => Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
const rate = (n: string | null) => (n ? money(String(Math.round(Number(n)))) : "—");
const tone = (n: string) => (n.startsWith("-") ? "text-[#FF9A8F]" : n === "0" ? "text-mist-50" : "text-[#8FE3B0]");
const PERIODS = [
  { p: "today", label: "Today" },
  { p: "7d", label: "7 days" },
  { p: "month", label: "This month" },
] as const;

function Tile({ label, value, hint, big, className }: { label: string; value: string; hint?: string; big?: boolean; className?: string }) {
  return (
    <div className={clsx("rounded-2xl bg-night-950/60 p-4 ring-1 ring-inset ring-mist-50/10", className)}>
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-mist-300">{label}</p>
      <p className={clsx("mt-1 font-dusk-display font-semibold tabular-nums text-mist-50", big ? "text-3xl" : "text-xl")}>{value}</p>
      {hint && <p className="mt-1 text-xs text-mist-300">{hint}</p>}
    </div>
  );
}

export default async function FinancePage({ searchParams }: { searchParams: Promise<{ p?: string; from?: string; to?: string; page?: string; msg?: string; err?: string }> }) {
  const { user, db } = await requireAdmin("finance.read");
  const sp = await searchParams;
  const period = witaRange(sp);
  const page = Math.max(1, Math.min(1000, Number.parseInt(sp.page ?? "1", 10) || 1));
  const [s, rows, cash] = await Promise.all([
    financeSummary(db, period.range),
    financeOrders(db, period.range, { limit: PER_PAGE + 1, offset: (page - 1) * PER_PAGE }),
    listCashEntries(db, { fromDay: period.fromDay, toDay: period.toDay }),
  ]);
  const canWrite = can(user.role, "finance.write");
  const qs = period.p === "range" ? `from=${period.fromDay}&to=${period.toDay}` : `p=${period.p}`;
  const back = `/admin/finance?${qs}`;
  const more = rows.length > PER_PAGE;

  return (
    <>
      <Flash msg={sp.msg} err={sp.err} />
      <PageTitle
        title="Finance"
        sub={`Books for every payout method, ${period.fromDay === period.toDay ? period.fromDay : `${period.fromDay} to ${period.toDay}`} (WITA). Profit uses the market rate locked automatically when each deposit was recorded.`}
      >
        <div className="flex flex-wrap items-center gap-2">
          {can(user.role, "reports.create") && (
            <form action={createReportAction}>
              <input type="hidden" name="from" value={period.fromDay} />
              <input type="hidden" name="to" value={period.toDay} />
              <input type="hidden" name="back" value={back} />
              <button className={btnCls}>Create report</button>
            </form>
          )}
          <Link href="/admin/finance/reports" className={btnGhostCls}>Reports</Link>
          {can(user.role, "reports.verify") && <Link href="/admin/finance/verify" className={btnGhostCls}>Verify</Link>}
          <a href={`/admin/finance/export?${qs}`} className={btnGhostCls} download>
            Raw CSV
          </a>
        </div>
      </PageTitle>

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <nav aria-label="Period" className="flex gap-1.5">
          {PERIODS.map((t) => (
            <Link key={t.p} href={`/admin/finance?p=${t.p}`} aria-current={t.p === period.p ? "page" : undefined} className={clsx("inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium ring-1 ring-inset transition-colors", t.p === period.p ? "bg-mist-50 text-night-950 ring-mist-50" : "text-mist-200 ring-mist-50/15 hover:text-mist-50 hover:ring-mist-50/30")}>
              {t.label}
            </Link>
          ))}
        </nav>
        <form method="get" action="/admin/finance" aria-label="Date range" className="flex flex-wrap items-end gap-2">
          <Field label="From"><input type="date" name="from" required defaultValue={period.fromDay} className={inputCls} /></Field>
          <Field label="To"><input type="date" name="to" required defaultValue={period.toDay} className={inputCls} /></Field>
          <button className={btnGhostCls}>Show</button>
        </form>
      </div>

      <section aria-label="Summary" className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile big label="Net profit" value={rp(s.netProfitIdr)} hint="Order profit + other income − expenses − corrections − compensation" className="sm:col-span-2" />
        <Tile label="Order profit" value={rp(s.profitIdr)} hint={`${s.orders} completed order${s.orders === 1 ? "" : "s"}`} />
        <Tile label="Rate risk" value={rp(s.rateRiskIdr)} hint={`Deposit → payout, ${s.rateRiskOrders} order${s.rateRiskOrders === 1 ? "" : "s"}. Not counted in profit.`} />
        <Tile label="USDT received" value={usdt(s.usdt)} />
        <Tile label="Paid out" value={rp(s.payoutIdr)} />
        <Tile label="Expenses" value={rp(s.cashOutIdr)} />
        <Tile label="Other income" value={rp(s.cashInIdr)} hint={s.capitalIdr !== "0" ? `Capital in: ${rp(s.capitalIdr)} (not profit)` : undefined} />
        <Tile label="Balance corrections" value={rp(s.correctionsIdr)} hint="Order corrections and other adjustments by the owner" />
        <Tile label="Compensation" value={rp(s.compensationIdr)} hint="Credited to customers as goodwill: a cost" />
        <Tile label="Paid in cash from balances" value={rp(s.cashPaidIdr)} hint="Balances paid out by hand: money out, not a cost" />
        <Tile label="Customer balances owed" value={rp(s.liabilityIdr)} hint="Now, all customers" />
        <Tile label="Not completed" value={String(s.closedOther)} hint="Refunded, rejected, cancelled or expired" />
        {s.estimateOrders > 0 && <Tile label="Estimates" value={String(s.estimateOrders)} hint="Orders without a locked deposit rate; the quote rate is used" />}
      </section>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Where order profit comes from">
          <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 text-sm tabular-nums">
            <dt className="text-mist-300">Rate spread</dt><dd className="text-right text-mist-50">{rp(s.spreadIdr)}</dd>
            <dt className="text-mist-300">Service fee</dt><dd className="text-right text-mist-50">{rp(s.serviceIdr)}</dd>
            <dt className="text-mist-300">Network fee</dt><dd className="text-right text-mist-50">{rp(s.networkIdr)}</dd>
            <dt className="text-mist-300">Promo given</dt><dd className="text-right text-mist-50">{rp(s.promoIdr === "0" ? "0" : `-${s.promoIdr}`)}</dd>
            <dt className="border-t border-mist-50/10 pt-2 text-mist-200">Margin at the quote rate</dt><dd className="border-t border-mist-50/10 pt-2 text-right text-mist-50">{rp(s.marginIdr)}</dd>
            <dt className="text-mist-300">Rate change, quote → deposit</dt><dd className={clsx("text-right", tone(s.rateDiffIdr))}>{rp(s.rateDiffIdr)}</dd>
            <dt className="border-t border-mist-50/10 pt-2 font-medium text-mist-50">Order profit</dt><dd className="border-t border-mist-50/10 pt-2 text-right font-medium text-mist-50">{rp(s.profitIdr)}</dd>
          </dl>
        </Panel>
        <Panel title="By payout method">
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead className="text-left text-xs uppercase tracking-[0.08em] text-mist-300">
                <tr><th className="py-2 font-medium">Method</th><th className="py-2 text-right font-medium">Orders</th><th className="py-2 text-right font-medium">USDT</th><th className="py-2 text-right font-medium">Paid out</th><th className="py-2 text-right font-medium">Profit</th></tr>
              </thead>
              <tbody>
                {(["cash", "bank", "ewallet", "atm"] as const).map((m) => (
                  <tr key={m} className="border-t border-mist-50/[0.07]">
                    <th scope="row" className="py-2 text-left font-medium text-mist-50">{METHOD_LABEL[m]}</th>
                    <td className="py-2 text-right text-mist-200">{s.byMethod[m].orders}</td>
                    <td className="py-2 text-right text-mist-200">{usdt(s.byMethod[m].usdt)}</td>
                    <td className="py-2 text-right text-mist-200">{rp(s.byMethod[m].payoutIdr)}</td>
                    <td className="py-2 text-right text-mist-50">{rp(s.byMethod[m].profitIdr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <Panel title="Cash book" description="Expenses and income the system cannot see. Entries cannot be edited or deleted; a mistake is voided by a correcting entry." className="mb-6">
        {canWrite && (
          <form action={addCashEntryAction} aria-label="Add cash entry" className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[auto_auto_1fr_auto_2fr_auto] lg:items-end">
            <input type="hidden" name="back" value={back} />
            <Field label="Date"><input type="date" name="occurredOn" required defaultValue={witaDay(new Date())} className={inputCls} /></Field>
            <Field label="Type">
              <select name="direction" required className={selectCls} defaultValue="out">
                <option value="out">Expense</option>
                <option value="in">Income</option>
              </select>
            </Field>
            <Field label="Category">
              <select name="category" required className={selectCls} defaultValue="operational">
                <optgroup label="Expense">{CASH_CATEGORIES.out.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}</optgroup>
                <optgroup label="Income">{CASH_CATEGORIES.in.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}</optgroup>
              </select>
            </Field>
            <Field label="Amount (Rp)"><input name="amount" required inputMode="numeric" autoComplete="off" placeholder="250.000" className={inputCls} /></Field>
            <Field label="Note"><input name="note" required maxLength={200} autoComplete="off" className={inputCls} /></Field>
            <button className={btnCls}>Add entry</button>
          </form>
        )}
        {cash.length === 0 ? (
          <p className="py-6 text-center text-mist-300">No entries in this period.</p>
        ) : (
          <ul className="grid gap-2" aria-label="Cash entries">
            {cash.map((e) => (
              <li key={e.id} data-testid="cash-entry" className={clsx("flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl px-4 py-3 ring-1 ring-inset ring-mist-50/[0.07]", (e.reversed || e.reversesId) && "opacity-60")}>
                <span className="w-24 shrink-0 text-sm tabular-nums text-mist-300">{e.occurredOn}</span>
                <span className="w-36 shrink-0 text-sm text-mist-200">{CATEGORY_LABEL[e.category] ?? e.category}</span>
                <span className="min-w-0 flex-1 break-words text-sm text-mist-50">{e.note}{e.reversed && <span className="ml-2 text-xs text-mist-300">(voided)</span>}</span>
                <span className={clsx("font-medium tabular-nums", e.direction === "in" ? "text-[#8FE3B0]" : "text-mist-50")}>{e.direction === "in" ? "+" : "−"}Rp{money(e.amountIdr)}</span>
                <span className="w-full text-xs text-mist-300 sm:w-auto" title={when(e.createdAt)}>{e.createdBy}</span>
                {canWrite && !e.reversed && !e.reversesId && (
                  <form action={voidCashEntryAction}>
                    <input type="hidden" name="id" value={e.id} />
                    <input type="hidden" name="back" value={back} />
                    <ConfirmSubmit name="do" value="void" className={btnDangerCls} confirm="Click again to void">
                      Void
                    </ConfirmSubmit>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Completed orders" description="Profit per order = USDT received × deposit rate − (payout − customer balance used). Rate risk = change from deposit to payout, shown apart.">
        {rows.length === 0 ? (
          <p className="py-6 text-center text-mist-300">No completed orders in this period.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[56rem] text-sm tabular-nums">
              <thead className="text-left text-xs uppercase tracking-[0.08em] text-mist-300">
                <tr>
                  <th className="py-2 font-medium">Order</th><th className="py-2 font-medium">Completed</th><th className="py-2 font-medium">Method</th>
                  <th className="py-2 text-right font-medium">USDT</th><th className="py-2 text-right font-medium">Quote rate</th><th className="py-2 text-right font-medium">Deposit rate</th>
                  <th className="py-2 text-right font-medium">Cost</th><th className="py-2 text-right font-medium">Profit</th><th className="py-2 text-right font-medium">Rate risk</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, PER_PAGE).map((r) => (
                  <tr key={r.reference} className="border-t border-mist-50/[0.07]">
                    <td className="py-2"><Link href={`/admin/orders/${r.reference}`} className="font-mono text-ember-300 hover:underline">{r.reference}</Link></td>
                    <td className="py-2 text-mist-300">{r.completedAt ? when(r.completedAt) : "—"}</td>
                    <td className="py-2 text-mist-200">{METHOD_LABEL[r.payoutMethod] ?? r.payoutMethod}</td>
                    <td className="py-2 text-right text-mist-200">{usdt(r.usdt)}</td>
                    <td className="py-2 text-right text-mist-300">{rate(r.rateIdr)}</td>
                    <td className="py-2 text-right text-mist-200">{r.estimate ? <span title="No locked deposit rate: quote rate used">estimate</span> : rate(r.depositRateIdr)}</td>
                    <td className="py-2 text-right text-mist-200">{rp(r.costIdr)}</td>
                    <td className={clsx("py-2 text-right font-medium", tone(r.profitIdr))}>{rp(r.profitIdr)}</td>
                    <td className="py-2 text-right text-mist-300">{r.rateRiskIdr === null ? "—" : rp(r.rateRiskIdr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {(page > 1 || more) && (
          <nav aria-label="Pages" className="mt-4 flex gap-2">
            {page > 1 && <Link className={btnGhostCls} href={`${back}&page=${page - 1}`}>Newer</Link>}
            {more && <Link className={btnGhostCls} href={`${back}&page=${page + 1}`}>Older</Link>}
          </nav>
        )}
      </Panel>
    </>
  );
}
