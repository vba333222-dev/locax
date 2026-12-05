import { z } from "zod";
import { requestWithdrawal } from "@locax/db";
import { allow } from "@/lib/rate-server";
import { getDb } from "@/lib/server/app";
import { adminKey } from "@/lib/server/admin";
import { accountsEnabled, currentCustomer } from "@/lib/server/customer";
import { errorResponse, json, readJson, sameOrigin } from "@/lib/server/http";
import { bankDetails, ewalletDetails } from "@/lib/server/payout-schemas";

export const dynamic = "force-dynamic";

const body = z.discriminatedUnion("method", [
  z.object({ amountIdr: z.string().regex(/^\d{1,12}$/), method: z.literal("bank"), details: bankDetails }),
  z.object({ amountIdr: z.string().regex(/^\d{1,12}$/), method: z.literal("ewallet"), details: ewalletDetails }),
]);

export async function POST(req: Request) {
  const db = getDb();
  if (!db || !accountsEnabled()) return json({ error: "not_found" }, 404);
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN", message: "Cross-site request refused." }, 403);
  try {
    const me = await currentCustomer();
    if (!me) return json({ error: "UNAUTHENTICATED", message: "Sign in first." }, 401);
    if (!allow(`wd:${me.id}`, 5)) return json({ error: "RATE_LIMITED", message: "Too many requests." }, 429, { "retry-after": "60" });
    const parsed = body.safeParse(await readJson(req));
    if (!parsed.success) return json({ error: "INVALID_INPUT", message: "Please check the form fields.", detail: { fields: parsed.error.issues.map((i) => i.path.join(".")) } }, 400);
    const w = await requestWithdrawal(db, me.id, parsed.data, adminKey());
    return json(w, 201);
  } catch (e) {
    return errorResponse(e);
  }
}
