import { NextResponse } from "next/server";
import { allow, clientKey, getRateMode, WORKER_DOWN, WORKER_URL } from "@/lib/rate-server";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

export async function GET(req: Request) {
  if (getRateMode() !== "live") return NextResponse.json({ error: "not_found" }, { status: 404, headers: NO_STORE });
  if (!allow(clientKey(req))) return NextResponse.json({ error: "rate_limited" }, { status: 429, headers: { ...NO_STORE, "retry-after": "30" } });
  try {
    const res = await fetch(`${WORKER_URL}/v1/rate`, { signal: AbortSignal.timeout(2000), cache: "no-store" });
    if (!res.ok) throw new Error(`worker ${res.status}`);
    return NextResponse.json(await res.json(), { headers: NO_STORE });
  } catch {
    // Worker down: say "unavailable", never a stale or invented price.
    return NextResponse.json({ ...WORKER_DOWN, generatedAt: Date.now() }, { headers: NO_STORE });
  }
}
