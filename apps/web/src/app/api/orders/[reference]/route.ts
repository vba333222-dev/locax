import { expireDueOrders, getPublicOrder, OrderError } from "@locax/db";
import { allow, clientKey } from "@/lib/rate-server";
import { getDb } from "@/lib/server/app";
import { errorResponse, json } from "@/lib/server/http";

export const dynamic = "force-dynamic";
const REFERENCE = /^LX-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/;

export async function GET(req: Request, ctx: { params: Promise<{ reference: string }> }) {
  const db = getDb();
  if (!db) return json({ error: "NOT_FOUND", message: "Order not found." }, 404);
  if (!allow(`ordget:${clientKey(req)}`, 60)) return json({ error: "RATE_LIMITED" }, 429, { "retry-after": "30" });
  try {
    const { reference } = await ctx.params;
    if (!REFERENCE.test(reference)) throw new OrderError("NOT_FOUND", "Order not found.");
    // Lazy expiry: correct even if the scheduled job is late.
    await expireDueOrders(db);
    return json(await getPublicOrder(db, reference));
  } catch (e) {
    return errorResponse(e);
  }
}
