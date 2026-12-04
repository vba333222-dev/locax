import { z } from "zod";
import { checkPromo } from "@locax/db";
import { allow, clientKey } from "@/lib/rate-server";
import { getDb } from "@/lib/server/app";
import { errorResponse, json, readJson, sameOrigin } from "@/lib/server/http";

export const dynamic = "force-dynamic";

const body = z.object({ code: z.string().trim().min(1).max(20), usdt: z.string().regex(/^\d{1,9}(\.\d{1,6})?$/) });

/** Does a promo code apply to this amount? The calculator's preview; the order checks it again (and per contact). */
export async function POST(req: Request) {
  const db = getDb();
  if (!db) return json({ error: "UNKNOWN" }, 404);
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN" }, 403);
  // against guessing: 20 tries a minute per address on top of 40-bit random codes
  if (!allow(`promo:${clientKey(req)}`, 20, 60_000)) return json({ error: "RATE_LIMITED" }, 429, { "retry-after": "60" });
  try {
    const p = body.safeParse(await readJson(req));
    if (!p.success) return json({ error: "UNKNOWN" }, 400);
    const r = await checkPromo(db, p.data.code, p.data.usdt);
    if (!r.ok) return json({ error: r.reason, ...(r.minUsdt ? { minUsdt: r.minUsdt } : {}) }, 400);
    const { id: _id, ...promo } = r.promo;
    return json({ code: r.code, ...promo });
  } catch (e) {
    return errorResponse(e);
  }
}
