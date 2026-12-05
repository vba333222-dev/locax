import clsx from "clsx";
import Link from "next/link";
import { can, listWithdrawals } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { markWithdrawalPaidAction, rejectWithdrawalAction } from "../actions";
import { ConfirmSubmit } from "../orders/[reference]/Client";
import { ago, btnCls, btnDangerCls, Field, Flash, inputCls, METHOD_LABEL, money, PageTitle, Panel, when } from "../_ui";
import { RevealWithdrawal } from "./RevealWithdrawal";

export const metadata = { title: "Withdrawals" };

const TABS = [
  { status: "REQUESTED", label: "Requested" },
  { status: "PAID", label: "Paid" },
  { status: "REJECTED", label: "Rejected" },
] as const;

export default async function WithdrawalsPage({ searchParams }: { searchParams: Promise<{ status?: string; msg?: string; err?: string }> }) {
  const { user, db } = await requireAdmin("orders.read");
  const sp = await searchParams;
  const status = TABS.find((t) => t.status === sp.status)?.status ?? "REQUESTED";
  const rows = await listWithdrawals(db, { status });
  const canWrite = can(user.role, "orders.write");
  const canReveal = can(user.role, "payout.read");
  const back = `/admin/withdrawals${status === "REQUESTED" ? "" : `?status=${status}`}`;

  return (
    <>
      <Flash msg={sp.msg} err={sp.err} />
      <PageTitle title="Withdrawals" sub="Customers asking for their balance. The amount is already held; send it by hand, then mark it paid with the transfer reference. Rejecting gives it back." />
      <nav aria-label="Filter by status" className="mb-4 flex gap-1.5">
        {TABS.map((t) => (
          <Link key={t.status} href={t.status === "REQUESTED" ? "/admin/withdrawals" : `/admin/withdrawals?status=${t.status}`} aria-current={t.status === status ? "page" : undefined} className={clsx("inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium ring-1 ring-inset transition-colors", t.status === status ? "bg-mist-50 text-night-950 ring-mist-50" : "text-mist-200 ring-mist-50/15 hover:text-mist-50 hover:ring-mist-50/30")}>
            {t.label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <Panel>
          <p className="py-8 text-center text-mist-300">{status === "REQUESTED" ? "Nothing waiting." : `No ${status.toLowerCase()} withdrawals.`}</p>
        </Panel>
      ) : (
        <ul className="grid gap-4">
          {rows.map((w) => (
            <li key={w.id} data-testid={`withdrawal-${w.id}`}>
              <Panel>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-dusk-display text-2xl font-semibold tabular-nums text-mist-50">Rp{money(w.amountIdr)}</p>
                    <p className="mt-1 text-sm text-mist-200">
                      <Link href={`/admin/customers/${w.customerId}`} className="break-all font-medium text-ember-300 hover:underline">{w.email}</Link> · {METHOD_LABEL[w.method] ?? w.method} · <span title={when(w.createdAt)}>{ago(w.createdAt)}</span>
                    </p>
                    {w.status !== "REQUESTED" && (
                      <p className="mt-1 text-sm text-mist-300">
                        {w.status === "PAID" ? `Paid · ref ${w.paidRef}` : `Rejected · ${w.adminNote}`} · {w.decidedBy} · {w.decidedAt ? ago(w.decidedAt) : ""}
                      </p>
                    )}
                  </div>
                  {canReveal && <RevealWithdrawal id={w.id} />}
                </div>
                {canWrite && w.status === "REQUESTED" && (
                  <div className="mt-5 grid gap-4 border-t border-mist-50/[0.07] pt-5 md:grid-cols-2">
                    <form action={markWithdrawalPaidAction} className="grid gap-3">
                      <input type="hidden" name="id" value={w.id} />
                      <input type="hidden" name="back" value={back} />
                      <Field label="Transfer reference"><input name="paidRef" required maxLength={100} autoComplete="off" spellCheck={false} className={inputCls} /></Field>
                      <button className={btnCls}>Mark paid</button>
                    </form>
                    <form action={rejectWithdrawalAction} className="grid gap-3">
                      <input type="hidden" name="id" value={w.id} />
                      <input type="hidden" name="back" value={back} />
                      <Field label="Reason (the customer sees it)"><input name="reason" required minLength={3} maxLength={200} autoComplete="off" className={inputCls} /></Field>
                      <ConfirmSubmit name="do" value="reject" className={btnDangerCls} confirm="Click again to reject">
                        Reject
                      </ConfirmSubmit>
                    </form>
                  </div>
                )}
              </Panel>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
