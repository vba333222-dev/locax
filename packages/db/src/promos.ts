import { randomInt } from "node:crypto";
import { and, count, desc, eq, inArray, notInArray, sql } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "./client";
import { auditLog, orders, promoCodes, promos, type ORDER_STATUSES } from "./schema";

type Status = (typeof ORDER_STATUSES)[number];
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

/** Orders in these states did not go ahead: their promo use (quota, single-use code, per contact) is given back. */
export const PROMO_RELEASED: Status[] = ["EXPIRED", "CANCELLED", "REJECTED", "REFUNDED"];

export type PromoReason = "UNKNOWN" | "EXPIRED" | "USED_UP" | "MIN_AMOUNT" | "ALREADY_USED";
export type PromoRule = { id: string; title: string; kind: "percent" | "idr"; value: string; minUsdt: string };
export type PromoCheck = { ok: true; promo: PromoRule; code: string } | { ok: false; reason: PromoReason; minUsdt?: string };

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
/** XXXX-XXXX, 40 bits from the OS CSPRNG: not guessable, and the check endpoint is rate limited on top. */
export function newPromoCode(): string {
  let s = "";
  for (let i = 0; i < 8; i++) s += CROCKFORD[randomInt(32)];
  return `${s.slice(0, 4)}-${s.slice(4)}`;
}

/** One person, however they type it: lower case, phone punctuation dropped, +62 / 62 read as 0. */
export function normalizeContact(raw: string): string {
  const s = raw.trim().toLowerCase();
  if (s.includes("@")) return s;
  const digits = s.replace(/[\s\-.()]/g, "").replace(/^\+/, "");
  return digits.startsWith("62") ? `0${digits.slice(2)}` : digits;
}

const decimal = z.string().trim().regex(/^\d+(\.\d+)?$/);
const promoInput = z
  .object({
    title: z.string().trim().min(3).max(60),
    kind: z.enum(["percent", "idr"]),
    value: decimal,
    minUsdt: decimal,
    expiresAt: z.date().nullable(),
    maxUses: z.number().int().min(1).max(1_000_000).nullable(),
    perContactOnce: z.boolean(),
    codes: z.union([z.object({ shared: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{4,20}$/, "4 to 20 letters, digits or -") }), z.object({ shared: z.literal("RANDOM") }), z.object({ batch: z.number().int().min(1).max(500) })]),
  })
  .refine((p) => Number(p.value) > 0 && (p.kind === "idr" || Number(p.value) <= 100), { message: "value: percent is 1 to 100, IDR is at least 1", path: ["value"] });
export type PromoInput = z.input<typeof promoInput>;

export class PromoError extends Error {}

async function insertCodes(tx: Tx, promoId: string, n: number, singleUse: boolean) {
  const made: string[] = [];
  // a clash on 40 bits is rare; on one, draw again (bounded)
  for (let tries = 0; made.length < n && tries < n * 3 + 10; tries++) {
    const code = newPromoCode();
    const r = await tx.insert(promoCodes).values({ code, promoId, singleUse }).onConflictDoNothing().returning({ code: promoCodes.code });
    if (r.length) made.push(code);
  }
  if (made.length < n) throw new PromoError("Could not generate unique codes, try again.");
  return made;
}

export async function createPromo(db: Db, raw: PromoInput, actor: string): Promise<{ id: string }> {
  const p = promoInput.safeParse(raw);
  if (!p.success) throw new PromoError(`Invalid promo: ${p.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join(", ")}`);
  const v = p.data;
  return db.transaction(async (tx) => {
    const [row] = await tx
      .insert(promos)
      .values({ title: v.title, kind: v.kind, value: v.value, minUsdt: v.minUsdt, expiresAt: v.expiresAt, maxUses: v.maxUses, perContactOnce: v.perContactOnce, createdBy: actor })
      .returning({ id: promos.id });
    const id = row!.id;
    let codes: string[];
    if ("batch" in v.codes) codes = await insertCodes(tx, id, v.codes.batch, true);
    else if (v.codes.shared === "RANDOM") codes = await insertCodes(tx, id, 1, false);
    else {
      const r = await tx.insert(promoCodes).values({ code: v.codes.shared, promoId: id, singleUse: false }).onConflictDoNothing().returning({ code: promoCodes.code });
      if (!r.length) throw new PromoError(`The code ${v.codes.shared} already exists.`);
      codes = [v.codes.shared];
    }
    await tx.insert(auditLog).values({ actor, action: "promo.create", target: id, detail: { title: v.title, kind: v.kind, value: v.value, codes: codes.length } });
    return { id };
  });
}

export async function addPromoCodes(db: Db, promoId: string, n: number, actor: string): Promise<string[]> {
  if (!Number.isInteger(n) || n < 1 || n > 500) throw new PromoError("Generate 1 to 500 codes at a time.");
  return db.transaction(async (tx) => {
    const [p] = await tx.select({ id: promos.id }).from(promos).where(eq(promos.id, promoId));
    if (!p) throw new PromoError("Promo not found.");
    const codes = await insertCodes(tx, promoId, n, true);
    await tx.insert(auditLog).values({ actor, action: "promo.codes", target: promoId, detail: { added: n } });
    return codes;
  });
}

export async function setPromoActive(db: Db, promoId: string, active: boolean, actor: string): Promise<void> {
  await db.transaction(async (tx) => {
    const r = await tx.update(promos).set({ active }).where(eq(promos.id, promoId)).returning({ id: promos.id });
    if (!r.length) throw new PromoError("Promo not found.");
    await tx.insert(auditLog).values({ actor, action: "promo.update", target: promoId, detail: { active } });
  });
}

const live = notInArray(orders.status, PROMO_RELEASED);

/**
 * Can this code be used for this amount (and contact)? Pass a transaction with `lock` at order time so two orders
 * cannot take the last use. An inactive promo reads as UNKNOWN, so codes cannot be probed for being real.
 */
export async function checkPromo(db: Db | Tx, rawCode: string, usdt: string, contact?: string, now: Date = new Date(), lock = false): Promise<PromoCheck> {
  const code = rawCode.trim().toUpperCase();
  if (!/^[A-Z0-9-]{4,20}$/.test(code)) return { ok: false, reason: "UNKNOWN" };
  const [c] = await db.select().from(promoCodes).where(eq(promoCodes.code, code));
  if (!c) return { ok: false, reason: "UNKNOWN" };
  const q = db.select().from(promos).where(eq(promos.id, c.promoId));
  const [p] = lock ? await q.for("update") : await q;
  if (!p || !p.active) return { ok: false, reason: "UNKNOWN" };
  if (p.expiresAt && p.expiresAt.getTime() <= now.getTime()) return { ok: false, reason: "EXPIRED" };
  if (Number(usdt) < Number(p.minUsdt)) return { ok: false, reason: "MIN_AMOUNT", minUsdt: p.minUsdt.replace(/\.?0+$/, "") };
  if (c.singleUse) {
    const [u] = await db.select({ n: count() }).from(orders).where(and(eq(orders.promoCode, code), live));
    if (u!.n > 0) return { ok: false, reason: "USED_UP" };
  }
  if (p.maxUses !== null) {
    const [u] = await db.select({ n: count() }).from(orders).where(and(eq(orders.promoId, p.id), live));
    if (u!.n >= p.maxUses) return { ok: false, reason: "USED_UP" };
  }
  if (contact && p.perContactOnce) {
    const used = await db.select({ contact: orders.customerContact }).from(orders).where(and(eq(orders.promoId, p.id), live));
    const me = normalizeContact(contact);
    if (used.some((u) => normalizeContact(u.contact) === me)) return { ok: false, reason: "ALREADY_USED" };
  }
  return { ok: true, code, promo: { id: p.id, title: p.title, kind: p.kind as "percent" | "idr", value: p.value.replace(/\.?0+$/, ""), minUsdt: p.minUsdt.replace(/\.?0+$/, "") } };
}

/** Admin list: every promo with its live use count and how many codes it has. */
export async function listPromos(db: Db) {
  const rows = await db.select().from(promos).orderBy(desc(promos.createdAt));
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const uses = await db.select({ id: orders.promoId, n: count() }).from(orders).where(and(inArray(orders.promoId, ids), live)).groupBy(orders.promoId);
  const codes = await db.select({ id: promoCodes.promoId, n: count(), first: sql<string>`min(${promoCodes.code})` }).from(promoCodes).where(inArray(promoCodes.promoId, ids)).groupBy(promoCodes.promoId);
  const u = new Map(uses.map((x) => [x.id, x.n]));
  const c = new Map(codes.map((x) => [x.id, x]));
  return rows.map((r) => ({ ...r, uses: u.get(r.id) ?? 0, codeCount: c.get(r.id)?.n ?? 0, firstCode: c.get(r.id)?.first ?? null }));
}

/** Admin detail: the rules, each code with whether it is taken, and the orders that used the promo. */
export async function getPromo(db: Db, promoId: string) {
  const [p] = await db.select().from(promos).where(eq(promos.id, promoId));
  if (!p) return null;
  const codes = await db.select().from(promoCodes).where(eq(promoCodes.promoId, promoId)).orderBy(promoCodes.createdAt, promoCodes.code);
  const used = await db
    .select({ reference: orders.reference, status: orders.status, code: orders.promoCode, promoIdr: orders.promoIdr, contact: orders.customerContact, createdAt: orders.createdAt })
    .from(orders)
    .where(eq(orders.promoId, promoId))
    .orderBy(desc(orders.createdAt));
  const taken = new Set(used.filter((o) => !PROMO_RELEASED.includes(o.status)).map((o) => o.code));
  return { ...p, codes: codes.map((c) => ({ ...c, used: c.singleUse && taken.has(c.code) })), orders: used, uses: used.filter((o) => !PROMO_RELEASED.includes(o.status)).length };
}
