import clsx from "clsx";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { can, getCustomer, listCustomerOrders, listEntries, listWithdrawals, type OrderStatus } from "@locax/db";
import { flagOf } from "@/components/account/profile-view";
import { requireAdmin } from "@/lib/server/admin";
import { adjustBalanceAction } from "../../actions";
import { ago, btnCls, Field, Flash, inputCls, METHOD_LABEL, money, Panel, StatusBadge, when } from "../../_ui";

export const metadata = { title: "Customer" };

// what each ledger row means, for staff
const KIND: Record<string, string> = {
  atm_remainder: "ATM remainder credited",
  order_use: "Used in an order",
  order_use_return: "Returned: order did not go ahead",
  withdrawal: "Withdrawal requested",
  withdrawal_return: "Withdrawal rejected, returned",
  adjustment: "Adjustment",
};
// the four kinds of manual adjustment: what each is for and the sign it takes
const TYPES = [
  { value: "order_correction", label: "Order correction", hint: "An order's amount was wrong. + or −; needs the order reference." },
  { value: "compensation", label: "Compensation", hint: "Goodwill from LocaX. + only; counted as a cost." },
  { value: "cash_payout", label: "Paid in cash", hint: "The balance was paid out by hand. − only; not a cost." },
  { value: "other", label: "Other", hint: "Anything else. + or −; explain it in the reason." },
] as const;
const TYPE_LABEL: Record<string, string> = Object.fromEntries(TYPES.map((t) => [t.value, t.label]));
const REGION = new Intl.DisplayNames(["en"], { type: "region" });
const signed = (n: string) => (n.startsWith("-") ? `−Rp${money(n.slice(1))}` : `+Rp${money(n)}`);

export default async function CustomerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { user, db } = await requireAdmin("orders.read");
  const { id } = await params;
  const c = await getCustomer(db, id);
  if (!c) notFound();
  const sp = await searchParams;
  const [entries, orders, withdrawals] = await Promise.all([listEntries(db, c.id, 200), listCustomerOrders(db, c.id), listWithdrawals(db, { customerId: c.id })]);
  const owner = can(user.role, "settings.write");

  return (
    <>
      <Link href="/admin/customers" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-mist-300 transition-colors hover:text-mist-50">
        <ArrowLeft aria-hidden className="size-4" /> Customers
      </Link>
      <Flash msg={sp.msg} err={sp.err} />
      <header className="mb-6">
        <h1 className="break-all font-dusk-display text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-tight text-mist-50">{c.email}</h1>
        <p className="mt-1 text-sm text-mist-300" title={when(c.createdAt)}>Customer since {ago(c.createdAt)}</p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="grid gap-5 self-start">
          <Panel title="Profile" description="What the customer filled in on their account page. Read only.">
            {c.fullName || c.contact || c.country ? (
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[8rem_1fr]">
                <dt className="text-mist-300">Name</dt>
                <dd className="text-mist-50">{c.fullName ?? "—"}</dd>
                <dt className="text-mist-300">{c.contactChannel === "telegram" ? "Telegram" : "WhatsApp"}</dt>
                <dd className="break-all font-mono text-mist-50">{c.contact ?? "—"}</dd>
                <dt className="text-mist-300">Country</dt>
                <dd className="text-mist-50">{c.country ? `${flagOf(c.country)} ${REGION.of(c.country) ?? c.country}` : "—"}</dd>
                {c.profileUpdatedAt && (
                  <>
                    <dt className="text-mist-300">Updated</dt>
                    <dd className="text-mist-200" title={when(c.profileUpdatedAt)}>{ago(c.profileUpdatedAt)}</dd>
                  </>
                )}
              </dl>
            ) : (
              <p className="text-mist-300">Not filled in yet.</p>
            )}
          </Panel>
          <Panel title="Balance">
            <p className="font-dusk-display text-4xl font-semibold tabular-nums text-mist-50" data-testid="customer-balance">Rp{money(c.balanceIdr)}</p>
          </Panel>
          <Panel title="Ledger" description="Every change to the balance. Rows are never edited.">
            {entries.length === 0 ? (
              <p className="text-mist-300">No movements yet.</p>
            ) : (
              <ul className="divide-y divide-mist-50/[0.07]" data-testid="customer-ledger">
                {entries.map((e) => (
                  <li key={e.id} className="flex items-baseline justify-between gap-4 py-3 text-sm">
                    <span className="min-w-0">
                      <span className="block text-mist-100">
                        {e.kind === "adjustment" && e.adjustmentType ? `Adjustment: ${TYPE_LABEL[e.adjustmentType]}` : (KIND[e.kind] ?? e.kind)}
                        {e.reference && (
                          <>
                            {" · "}
                            <Link href={`/admin/orders/${e.reference}`} className="font-mono text-ember-300 hover:underline">{e.reference}</Link>
                          </>
                        )}
                      </span>
                      {e.note && <span className="block text-pretty text-mist-300">{e.note}</span>}
                      <span className="text-xs text-mist-300" title={when(e.createdAt)}>{e.actor} · {ago(e.createdAt)}</span>
                    </span>
                    <span className={clsx("shrink-0 font-semibold tabular-nums", e.amountIdr.startsWith("-") ? "text-mist-200" : "text-ember-300")}>{signed(e.amountIdr)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Orders">
            {orders.length === 0 ? (
              <p className="text-mist-300">No orders.</p>
            ) : (
              <ul className="divide-y divide-mist-50/[0.07]">
                {orders.map((o) => (
                  <li key={o.reference} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                    <Link href={`/admin/orders/${o.reference}`} className="font-mono font-semibold text-mist-50 hover:text-ember-300">{o.reference}</Link>
                    <span className="text-mist-300">{METHOD_LABEL[o.payoutMethod] ?? o.payoutMethod}</span>
                    <StatusBadge status={o.status as OrderStatus} />
                    <span className="tabular-nums text-mist-50">Rp{money(o.totalPayoutIdr)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="grid gap-5 self-start">
          {owner && (
            <Panel title="Adjust balance" description="Owner only, for what the system cannot record by itself. Logged with your reason; the customer sees the type and the reason in their history.">
              <form action={adjustBalanceAction} className="grid gap-4">
                <input type="hidden" name="id" value={c.id} />
                <fieldset className="grid gap-2">
                  <legend className="mb-1 text-sm font-medium text-mist-200">What is it for?</legend>
                  {TYPES.map((t) => (
                    <label key={t.value} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl p-2.5 ring-1 ring-inset ring-mist-50/10 has-[:checked]:bg-ember-500/[0.07] has-[:checked]:ring-ember-500/40 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ember-500">
                      <input type="radio" name="type" value={t.value} required className="mt-1 accent-[var(--color-ember-500)]" />
                      <span className="text-sm">
                        <span className="block font-semibold text-mist-50">{t.label}</span>
                        <span className="block text-mist-300">{t.hint}</span>
                      </span>
                    </label>
                  ))}
                </fieldset>
                <Field label="Order reference (required for order corrections)"><input name="reference" autoComplete="off" spellCheck={false} placeholder="LX-…" className={`${inputCls} font-mono uppercase`} /></Field>
                <Field label="Amount (IDR, use - to take away)"><input name="amount" required inputMode="numeric" autoComplete="off" placeholder="12050 or -5000…" className={`${inputCls} tabular-nums`} /></Field>
                <Field label="Reason"><input name="reason" required minLength={3} maxLength={200} autoComplete="off" className={inputCls} /></Field>
                <button className={btnCls}>Save adjustment</button>
              </form>
            </Panel>
          )}
          <Panel title="Withdrawals">
            {withdrawals.length === 0 ? (
              <p className="text-mist-300">None.</p>
            ) : (
              <ul className="divide-y divide-mist-50/[0.07] text-sm">
                {withdrawals.map((w) => (
                  <li key={w.id} className="py-3">
                    <span className="flex justify-between gap-3">
                      <span className="tabular-nums text-mist-50">Rp{money(w.amountIdr)}</span>
                      <span className="text-mist-200">{w.status.toLowerCase()}</span>
                    </span>
                    <span className="text-xs text-mist-300">{METHOD_LABEL[w.method] ?? w.method} · {ago(w.createdAt)}{w.paidRef ? ` · ref ${w.paidRef}` : ""}{w.adminNote ? ` · ${w.adminNote}` : ""}</span>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/admin/withdrawals" className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-ember-300 hover:underline">All withdrawals</Link>
          </Panel>
        </div>
      </div>
    </>
  );
}
