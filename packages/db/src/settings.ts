import { calculateQuote, type PricingConfig } from "@locax/pricing";
import { eq } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "./client";
import { auditLog, settings } from "./schema";

const decimal = z.string().regex(/^\d+(\.\d+)?$/, "plain decimal");

export const pricingSchema = z.object({
  feeMode: z.enum(["DEDUCT_PERCENT", "ADD_PERCENT", "FIXED"]),
  servicePercent: decimal,
  fixedServiceFeeIdr: decimal,
  minUsdt: decimal,
  maxUsdt: decimal,
  minPayoutIdr: decimal,
});

export const rateConfigSchema = z.object({
  priority: z.array(z.enum(["indodax", "tokocrypto"])).min(1).max(2),
  mode: z.union([z.object({ type: z.literal("auto") }), z.object({ type: z.literal("manual"), source: z.enum(["indodax", "tokocrypto"]) })]),
  basis: z.enum(["bid", "ask", "last", "mid"]),
  staleMs: z.number().int().min(1000).max(600_000),
  sanityBandPct: decimal,
  discrepancyAction: z.enum(["warn", "block"]),
});
export type RateConfigSetting = z.infer<typeof rateConfigSchema>;

const schemas = {
  pricing: pricingSchema,
  quote_validity_seconds: z.number().int().min(60).max(3600),
  orders_enabled: z.boolean(),
  rate_config: rateConfigSchema.nullable(),
} as const;
export type SettingKey = keyof typeof schemas;

export interface SettingValues {
  pricing: PricingConfig;
  quote_validity_seconds: number;
  orders_enabled: boolean;
  /** null = use the worker's environment defaults. */
  rate_config: RateConfigSetting | null;
}

/** Defaults are conservative: orders closed, 5-minute quotes (owner decision still open in RISKS.md). */
export const settingDefaults: SettingValues = {
  pricing: { feeMode: "DEDUCT_PERCENT", servicePercent: "2", fixedServiceFeeIdr: "25000", minUsdt: "20", maxUsdt: "5000", minPayoutIdr: "100000" },
  quote_validity_seconds: 300,
  orders_enabled: false,
  rate_config: null,
};

export async function getSetting<K extends SettingKey>(db: Db, key: K): Promise<SettingValues[K]> {
  const [row] = await db.select().from(settings).where(eq(settings.key, key));
  if (!row) return settingDefaults[key];
  const parsed = schemas[key].safeParse(row.value);
  // A corrupt row must never silently become "open for business": fall back to the safe default.
  return (parsed.success ? parsed.data : settingDefaults[key]) as SettingValues[K];
}

export class SettingError extends Error {}

export async function setSetting<K extends SettingKey>(db: Db, key: K, value: SettingValues[K], actor: string): Promise<void> {
  const parsed = schemas[key].safeParse(value);
  if (!parsed.success) throw new SettingError(`invalid ${key}: ${parsed.error.issues.map((i) => i.message).join(", ")}`);
  if (key === "pricing") {
    // A config that cannot produce a single valid quote would silently disable the product, reject it.
    const p = parsed.data as PricingConfig;
    const probe = calculateQuote({ usdt: p.minUsdt === "0" ? "1" : p.minUsdt, rate: "16500", config: p, networkFee: { amount: "0", denomination: "USDT" } });
    if (!probe.ok && probe.code === "INVALID_CONFIG") throw new SettingError("invalid pricing: configuration is inconsistent (min > max, percent >= 100, ...)");
  }
  await db.transaction(async (tx) => {
    const [prev] = await tx.select().from(settings).where(eq(settings.key, key));
    if (parsed.data === null) await tx.delete(settings).where(eq(settings.key, key));
    else
      await tx
        .insert(settings)
        .values({ key, value: parsed.data, updatedBy: actor })
        .onConflictDoUpdate({ target: settings.key, set: { value: parsed.data, updatedAt: new Date(), updatedBy: actor } });
    await tx.insert(auditLog).values({ actor, action: "setting.update", target: key, detail: { from: prev?.value ?? null, to: parsed.data } });
  });
}
