import { updateCustomerProfile } from "@locax/db";
import { allow } from "@/lib/rate-server";
import { getDb } from "@/lib/server/app";
import { accountsEnabled, currentCustomer } from "@/lib/server/customer";
import { errorResponse, json, readJson, sameOrigin } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** Saves the signed-in customer's own profile fields (any of fullName, contactChannel + contact, country; empty clears). */
export async function PATCH(req: Request) {
  const db = getDb();
  if (!db || !accountsEnabled()) return json({ error: "not_found" }, 404);
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN", message: "Cross-site request refused." }, 403);
  try {
    const me = await currentCustomer();
    if (!me) return json({ error: "UNAUTHENTICATED", message: "Sign in first." }, 401);
    // autosave sends a request per pause in typing: generous, but not unlimited
    if (!allow(`profile:${me.id}`, 60)) return json({ error: "RATE_LIMITED", message: "Too many requests." }, 429, { "retry-after": "60" });
    return json(await updateCustomerProfile(db, me.id, await readJson(req, 2048)));
  } catch (e) {
    return errorResponse(e);
  }
}
