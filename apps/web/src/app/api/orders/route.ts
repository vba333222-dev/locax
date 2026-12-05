import { z } from "zod";
import { createOrder, OrderError } from "@locax/db";
import { allow, clientKey } from "@/lib/rate-server";
import { getDb, orderDeps } from "@/lib/server/app";
import { accountsEnabled, currentCustomer } from "@/lib/server/customer";
import { errorResponse, json, readJson, sameOrigin } from "@/lib/server/http";
import { bankNames } from "@/lib/payout";
import { bankDetails, ewalletDetails, text } from "@/lib/server/payout-schemas";

export const dynamic = "force-dynamic";

const base = z.object({
  usdt: z.string().regex(/^\d{1,9}(\.\d{1,6})?$/),
  networkId: z.string().regex(/^[a-z0-9-]{1,20}$/),
  locationSlug: z.string().regex(/^[a-z0-9-]{1,30}$/).optional(),
  customerName: text(120).min(2),
  customerContact: text(200).min(3),
  promoCode: z.string().trim().max(20).optional(),
  useBalance: z.boolean().optional(),
  expectedBalanceIdr: z.string().regex(/^\d{1,15}$/).optional(),
});
const body = z.discriminatedUnion("payoutMethod", [
  base.extend({ payoutMethod: z.literal("cash"), payoutDetails: z.object({ deliveryAddress: text(300), phone: text(40).optional() }).strict() }),
  base.extend({ payoutMethod: z.literal("bank"), payoutDetails: bankDetails }),
  base.extend({ payoutMethod: z.literal("ewallet"), payoutDetails: ewalletDetails }),
  // cardless ATM: the code goes to this phone; the 1 km / 30 minute conditions must be accepted, not just shown
  base.extend({ payoutMethod: z.literal("atm"), payoutDetails: z.object({ bank: z.enum(bankNames), phoneNumber: z.string().regex(/^\+?\d{8,16}$/), acceptsTerms: z.literal(true) }).strict() }),
]);

export async function POST(req: Request) {
  const db = getDb();
  if (!db) return json({ error: "ORDERS_CLOSED", message: "Ordering is not open." }, 403);
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN", message: "Cross-site request refused." }, 403);
  if (!allow(`ord:${clientKey(req)}`, Number(process.env.ORDERS_RATE_LIMIT_PER_MIN ?? 5), 60_000)) return json({ error: "RATE_LIMITED", message: "Too many requests." }, 429, { "retry-after": "60" });
  try {
    const parsed = body.safeParse(await readJson(req));
    if (!parsed.success) throw new OrderError("INVALID_INPUT", "Please check the form fields.", { fields: parsed.error.issues.map((i) => i.path.join(".")) });
    const customer = await currentCustomer();
    const order = await createOrder(db, { ...orderDeps(), accountsEnabled: accountsEnabled() }, { ...parsed.data, customerId: customer?.id ?? null });
    return json(order, 201);
  } catch (e) {
    return errorResponse(e);
  }
}
