import { NextResponse } from "next/server";
import { BalanceError, OrderError, type BalanceErrorCode, type OrderErrorCode } from "@locax/db";

const NO_STORE = { "cache-control": "no-store" } as const;

export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => NextResponse.json(body, { status, headers: { ...NO_STORE, ...headers } });

/** CSRF guard for state-changing routes: browsers always send Origin on cross-site POSTs. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

export async function readJson(req: Request, maxBytes = 8192): Promise<unknown> {
  const len = Number(req.headers.get("content-length") ?? "0");
  if (len > maxBytes) throw new BodyError("too_large");
  const text = await req.text();
  if (text.length > maxBytes) throw new BodyError("too_large");
  try {
    return JSON.parse(text);
  } catch {
    throw new BodyError("invalid_json");
  }
}
export class BodyError extends Error {}

const STATUS: Record<OrderErrorCode, number> = {
  ORDERS_CLOSED: 403,
  RATE_UNAVAILABLE: 503,
  QUOTE_INVALID: 422,
  NETWORK_UNAVAILABLE: 409,
  LOCATION_UNAVAILABLE: 409,
  INVALID_INPUT: 400,
  NOT_FOUND: 404,
  INVALID_TRANSITION: 409,
  CONFLICT: 409,
  PROMO_INVALID: 400,
  ACCOUNT_REQUIRED: 401,
  ATM_TOO_SMALL: 400,
  BALANCE_CHANGED: 409,
  METHOD_UNAVAILABLE: 409,
  TOO_MANY_ORDERS: 429,
};

const BALANCE_STATUS: Record<BalanceErrorCode, number> = { INSUFFICIENT_BALANCE: 409, OPEN_WITHDRAWAL: 409, BELOW_MINIMUM: 400, INVALID_INPUT: 400, NOT_FOUND: 404 };

export function errorResponse(e: unknown) {
  if (e instanceof BalanceError) return json({ error: e.code, message: e.message, ...(e.detail ? { detail: e.detail } : {}) }, BALANCE_STATUS[e.code]);
  if (e instanceof OrderError) return json({ error: e.code, message: e.message, ...(e.detail ? { detail: e.detail } : {}) }, STATUS[e.code]);
  if (e instanceof BodyError) return json({ error: "INVALID_INPUT", message: e.message === "too_large" ? "Request too large." : "Invalid JSON." }, e.message === "too_large" ? 413 : 400);
  // Never leak internals (SQL, stack traces, hostnames) to the browser.
  console.error("api error", e instanceof Error ? e.message : e);
  return json({ error: "INTERNAL", message: "Something went wrong." }, 500);
}
