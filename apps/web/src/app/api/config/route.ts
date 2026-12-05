import { eq } from "drizzle-orm";
import { getSetting, locations, networks } from "@locax/db";
import { allow, clientKey } from "@/lib/rate-server";
import { getDb } from "@/lib/server/app";
import { accountsEnabled } from "@/lib/server/customer";
import { errorResponse, json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** Public, non-secret configuration for the calculator. Deposit addresses are never included. */
export async function GET(req: Request) {
  const db = getDb();
  if (!db || process.env.RATE_MODE !== "live") return json({ error: "not_found" }, 404);
  if (!allow(`cfg:${clientKey(req)}`, 60)) return json({ error: "rate_limited" }, 429, { "retry-after": "30" });
  try {
    const [pricing, ordersSetting, telegram, atmNoteIdr, payoutMethods, nets, locs] = await Promise.all([
      getSetting(db, "pricing"),
      getSetting(db, "orders_enabled"),
      getSetting(db, "support_telegram"),
      getSetting(db, "atm_note_idr"),
      getSetting(db, "payout_methods"),
      db.select().from(networks).where(eq(networks.enabled, true)),
      db.select().from(locations).where(eq(locations.enabled, true)),
    ]);
    const ordersOpen = ordersSetting && process.env.ORDERS_ENABLED === "true" && nets.some((n) => !!n.depositAddress);
    return json({
      ordersOpen,
      pricing,
      networks: nets.map((n) => ({ id: n.id, label: n.label, standard: n.standard, fee: { amount: n.feeAmount.replace(/\.?0+$/, ""), denomination: n.feeDenomination }, orderable: !!n.depositAddress })),
      locations: locs.map((l) => ({ slug: l.slug, name: l.name, delivery: l.delivery, courierFeeIdr: l.courierFeeIdr })),
      support: { telegram },
      accounts: accountsEnabled(),
      atmNoteIdr,
      payoutMethods,
    });
  } catch (e) {
    return errorResponse(e);
  }
}
