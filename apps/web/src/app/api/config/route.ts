import { allow, clientKey } from "@/lib/rate-server";
import { getDb } from "@/lib/server/app";
import { loadPublicConfig } from "@/lib/server/public-config";
import { errorResponse, json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** Public, non-secret configuration for the calculator (see loadPublicConfig). */
export async function GET(req: Request) {
  const db = getDb();
  if (!db || process.env.RATE_MODE !== "live") return json({ error: "not_found" }, 404);
  if (!allow(`cfg:${clientKey(req)}`, 60)) return json({ error: "rate_limited" }, 429, { "retry-after": "30" });
  try {
    return json(await loadPublicConfig(db));
  } catch (e) {
    return errorResponse(e);
  }
}
