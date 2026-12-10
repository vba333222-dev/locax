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
  // rows saved before the spread existed read with the default instead of failing (and falling back to all defaults)
  spreadPercent: decimal.default("0.7"),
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

/** A Telegram username as Telegram allows it: 5 to 32 letters, digits or underscores. */
const telegramName = z.string().regex(/^[A-Za-z0-9_]{5,32}$/, "Telegram username: 5 to 32 letters, digits or _");

/** The bare username from "@name", "name", "t.me/name" or "https://t.me/name"; null when it is not one. */
export function parseTelegramHandle(input: string): string | null {
  const m = input.trim().match(/^(?:https?:\/\/)?(?:t\.me\/|@)?([A-Za-z0-9_]+)\/?$/);
  return m && telegramName.safeParse(m[1]).success ? m[1]! : null;
}

/** A phone number in international form. The "+" also keeps jsonb from reading it back as a number. */
const whatsappNumber = z.string().regex(/^\+[1-9]\d{7,14}$/, "WhatsApp number: + and the country code, 8 to 15 digits");

/** "+40 771-891-854" → "+40771891854"; null without a country code, so a local number never reaches a stranger abroad. */
export function parseWhatsAppNumber(input: string): string | null {
  const s = input.replace(/[\s\-().]/g, "");
  return whatsappNumber.safeParse(s).success ? s : null;
}

/** Whole rupiah from Rp1,000 to Rp10,000,000, as a string (money is never a float). */
// a numeric string can come back from jsonb as a number (PGlite), so read either and keep the string
const wholeIdr = z.preprocess((v) => (typeof v === "number" ? String(v) : v), z.string().regex(/^\d+$/, "whole IDR").refine((v) => Number(v) >= 1000 && Number(v) <= 10_000_000, "Rp1,000 to Rp10,000,000"));

/** Which payout methods customers can choose. At least one stays on, or nobody could order. */
const payoutMethodsSchema = z
  .object({ cash: z.boolean(), bank: z.boolean(), ewallet: z.boolean(), atm: z.boolean() })
  .refine((m) => m.cash || m.bank || m.ewallet || m.atm, "keep at least one payout method on");
export type PayoutMethods = z.infer<typeof payoutMethodsSchema>;

const schemas = {
  pricing: pricingSchema,
  quote_validity_seconds: z.number().int().min(60).max(3600),
  orders_enabled: z.boolean(),
  rate_config: rateConfigSchema.nullable(),
  support_telegram: telegramName.nullable(),
  support_whatsapp: z.union([whatsappNumber, z.literal("")]),
  atm_note_idr: wholeIdr,
  withdraw_min_idr: wholeIdr,
  payout_methods: payoutMethodsSchema,
} as const;
export type SettingKey = keyof typeof schemas;

export interface SettingValues {
  pricing: PricingConfig;
  quote_validity_seconds: number;
  orders_enabled: boolean;
  /** null = use the worker's environment defaults. */
  rate_config: RateConfigSetting | null;
  /** Public support contact shown on the site; null = no contact shown. */
  support_telegram: string | null;
  /** Number behind the floating WhatsApp button; "" = no button (null would bring the default back). */
  support_whatsapp: string;
  /** Banknote multiple a cardless ATM pays; the rest of an ATM payout goes to the customer's balance. */
  atm_note_idr: string;
  /** Smallest balance withdrawal a customer can request. */
  withdraw_min_idr: string;
  /** Payout methods offered to customers; a switched-off one is hidden and refused for new orders. */
  payout_methods: PayoutMethods;
}

/** Defaults are conservative: orders closed, 5-minute quotes (owner decision still open in RISKS.md). */
export const settingDefaults: SettingValues = {
  pricing: { feeMode: "DEDUCT_PERCENT", servicePercent: "2", fixedServiceFeeIdr: "25000", minUsdt: "20", maxUsdt: "5000", minPayoutIdr: "100000", spreadPercent: "0.7" },
  quote_validity_seconds: 300,
  orders_enabled: false,
  rate_config: null,
  support_telegram: null,
  support_whatsapp: "+40771891854",
  atm_note_idr: "100000",
  withdraw_min_idr: "10000",
  payout_methods: { cash: true, bank: true, ewallet: true, atm: true },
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
