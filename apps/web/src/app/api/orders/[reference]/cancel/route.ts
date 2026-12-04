import { getPublicOrder, OrderError, transitionOrder } from "@locax/db";
import { allow, clientKey } from "@/lib/rate-server";
import { getDb } from "@/lib/server/app";
import { errorResponse, json, sameOrigin } from "@/lib/server/http";

export const dynamic = "force-dynamic";
const REFERENCE = /^LX-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/;

/** Customers can cancel only before any deposit exists. Later changes go through an operator. */
export async function POST(req: Request, ctx: { params: Promise<{ reference: string }> }) {
  const db = getDb();
  if (!db) return json({ error: "NOT_FOUND", message: "Order not found." }, 404);
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN" }, 403);
  if (!allow(`ordcancel:${clientKey(req)}`, 10)) return json({ error: "RATE_LIMITED" }, 429, { "retry-after": "60" });
  try {
    const { reference } = await ctx.params;
    if (!REFERENCE.test(reference)) throw new OrderError("NOT_FOUND", "Order not found.");
    await transitionOrder(db, reference, "CANCELLED", "customer", "cancelled by customer");
    return json(await getPublicOrder(db, reference));
  } catch (e) {
    return errorResponse(e);
  }
}
