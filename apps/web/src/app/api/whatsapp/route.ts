import { getSetting } from "@locax/db";
import { allow, clientKey } from "@/lib/rate-server";
import { getDb } from "@/lib/server/app";
import { errorResponse, json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** Sends the visitor to the WhatsApp chat set in Admin. A redirect, so the number is never in the page, the config or the status bar. */
export async function GET(req: Request) {
  const db = getDb();
  if (!db || process.env.RATE_MODE !== "live") return json({ error: "not_found" }, 404);
  if (!allow(`wa:${clientKey(req)}`, 60)) return json({ error: "rate_limited" }, 429, { "retry-after": "30" });
  try {
    const number = await getSetting(db, "support_whatsapp");
    if (!number) return json({ error: "not_found" }, 404);
    return new Response(null, { status: 302, headers: { location: `https://wa.me/${number.slice(1)}`, "cache-control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
