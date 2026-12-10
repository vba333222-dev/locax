import { eq } from "drizzle-orm";
import { getSetting, locations, networks, type Db } from "@locax/db";
import type { PublicConfig } from "@/hooks/useConfig";
import type { PublicRate } from "@/hooks/useRate";
import { getRateMode, WORKER_URL } from "@/lib/rate-server";
import { getDb } from "@/lib/server/app";
import { accountsEnabled } from "@/lib/server/customer";

/** Public, non-secret configuration for the calculator. Deposit addresses are never included. */
export async function loadPublicConfig(db: Db): Promise<PublicConfig> {
  const [pricing, ordersSetting, telegram, whatsapp, atmNoteIdr, payoutMethods, nets, locs] = await Promise.all([
    getSetting(db, "pricing"),
    getSetting(db, "orders_enabled"),
    getSetting(db, "support_telegram"),
    getSetting(db, "support_whatsapp"),
    getSetting(db, "atm_note_idr"),
    getSetting(db, "payout_methods"),
    db.select().from(networks).where(eq(networks.enabled, true)),
    db.select().from(locations).where(eq(locations.enabled, true)),
  ]);
  return {
    ordersOpen: ordersSetting && process.env.ORDERS_ENABLED === "true" && nets.some((n) => !!n.depositAddress),
    pricing,
    networks: nets.map((n) => ({ id: n.id, label: n.label, standard: n.standard, fee: { amount: n.feeAmount.replace(/\.?0+$/, ""), denomination: n.feeDenomination as "USDT" | "IDR" }, orderable: !!n.depositAddress })),
    locations: locs.map((l) => ({ slug: l.slug, name: l.name, delivery: l.delivery, courierFeeIdr: l.courierFeeIdr })),
    support: { telegram, whatsapp: whatsapp !== "" },
    accounts: accountsEnabled(),
    atmNoteIdr,
    payoutMethods,
  };
}

/**
 * What the live site looks like right now, for the server-rendered HTML (search engines and AI answers read that, not
 * the hydrated page). Null parts in demo mode or when the database or worker cannot answer: the page then shows the
 * same "not known yet" state as before, and the browser fills it in.
 */
export async function liveSeed(): Promise<{ config: PublicConfig | null; rate: PublicRate | null }> {
  const db = getDb();
  if (!db || getRateMode() !== "live") return { config: null, rate: null };
  const [config, rate] = await Promise.all([
    loadPublicConfig(db).catch(() => null),
    // ISR-friendly fetch (a no-store fetch would make every page dynamic)
    fetch(`${WORKER_URL}/v1/rate`, { signal: AbortSignal.timeout(2000), next: { revalidate: 60 } })
      .then((r) => (r.ok ? (r.json() as Promise<PublicRate>) : null))
      .catch(() => null),
  ]);
  return { config, rate };
}
