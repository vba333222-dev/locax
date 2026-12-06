import { getBalance, getCustomerProfile, getSetting, listCustomerOrders, listEntries, listWithdrawals } from "@locax/db";
import { getDb } from "@/lib/server/app";
import { accountsEnabled, currentCustomer } from "@/lib/server/customer";
import { errorResponse, json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** The signed-in customer's profile, balance, ledger, orders and latest withdrawal. Only ever their own rows. */
export async function GET(_req: Request) {
  const db = getDb();
  if (!db || !accountsEnabled()) return json({ error: "not_found" }, 404);
  try {
    const me = await currentCustomer();
    if (!me) return json({ error: "UNAUTHENTICATED", message: "Sign in first." }, 401);
    const [balanceIdr, entries, orders, [withdrawal], withdrawMinIdr, { createdAt, ...profile }] = await Promise.all([
      getBalance(db, me.id),
      listEntries(db, me.id),
      listCustomerOrders(db, me.id),
      listWithdrawals(db, { customerId: me.id, limit: 1 }),
      getSetting(db, "withdraw_min_idr"),
      getCustomerProfile(db, me.id),
    ]);
    return json({
      email: me.email,
      profile,
      memberSince: createdAt.toISOString(),
      balanceIdr,
      withdrawMinIdr,
      entries: entries.map((e) => ({ id: e.id, kind: e.kind, adjustmentType: e.adjustmentType, amountIdr: e.amountIdr, reference: e.reference, note: e.kind === "withdrawal_return" || e.kind === "adjustment" ? e.note : null, createdAt: e.createdAt.toISOString() })),
      orders: orders.map((o) => ({ ...o, createdAt: o.createdAt.toISOString() })),
      withdrawal: withdrawal ? { id: withdrawal.id, amountIdr: withdrawal.amountIdr, method: withdrawal.method, status: withdrawal.status, adminNote: withdrawal.status === "REJECTED" ? withdrawal.adminNote : null, createdAt: withdrawal.createdAt.toISOString() } : null,
    });
  } catch (e) {
    return errorResponse(e);
  }
}
