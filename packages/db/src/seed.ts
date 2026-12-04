import type { Db } from "./client";
import { locations, networks } from "./schema";
import { setSetting, settingDefaults } from "./settings";

/**
 * Seeds the same ILLUSTRATIVE values as apps/web/src/lib/demo-config.ts so the calculator preview and server pricing agree
 * until an operator edits them. Networks are seeded DISABLED and WITHOUT deposit addresses: an address is a business
 * decision and is never invented here. Idempotent.
 */
export async function seed(db: Db, actor = "seed"): Promise<void> {
  await db
    .insert(networks)
    .values([
      { id: "trc20", label: "TRON", standard: "TRC-20", feeAmount: "2", feeDenomination: "USDT", enabled: false, minConfirmations: 20 },
      { id: "bep20", label: "BNB Smart Chain", standard: "BEP-20", feeAmount: "0.5", feeDenomination: "USDT", enabled: false, minConfirmations: 15 },
    ])
    .onConflictDoNothing();
  await db
    .insert(locations)
    .values([
      { slug: "kuta", name: "Kuta", delivery: true, courierFeeIdr: "50000" },
      { slug: "denpasar", name: "Denpasar", delivery: true, courierFeeIdr: "60000" },
    ])
    .onConflictDoNothing();
  await setSetting(db, "pricing", settingDefaults.pricing, actor);
  await setSetting(db, "quote_validity_seconds", settingDefaults.quote_validity_seconds, actor);
  await setSetting(db, "orders_enabled", false, actor);
}
