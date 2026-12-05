import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";
import { Resend } from "resend";
import { updateCustomerEmail } from "@locax/db";
import { getDb } from "@/lib/server/app";
import { allow } from "@/lib/rate-server";
import { accountsEnabled } from "@/lib/server/customer";
import { json } from "@/lib/server/http";
import { handleClerkEvent, type OutgoingEmail } from "@/lib/server/otp-email";

export const dynamic = "force-dynamic";

let resend: Resend | null = null;
async function send(m: OutgoingEmail) {
  resend ??= new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({ from: process.env.EMAIL_FROM ?? "LocaX <login@loca.exchange>", to: m.to, subject: m.subject, html: m.html, text: m.text });
  if (error) throw new Error(`resend: ${error.name}`);
}

/** Clerk -> LocaX: verification codes are sent by us through Resend. Signed by Clerk (Svix); anything unsigned is refused. */
export async function POST(req: NextRequest) {
  if (!accountsEnabled() || !process.env.CLERK_WEBHOOK_SIGNING_SECRET || !process.env.RESEND_API_KEY) return json({ error: "not_found" }, 404);
  // one shared budget: Clerk sends from a few shared IPs, and unsigned requests are refused cheaply below anyway
  if (!allow("clerk-wh", 600)) return json({ error: "rate_limited" }, 429, { "retry-after": "30" });
  let evt;
  try {
    evt = await verifyWebhook(req);
  } catch {
    return json({ error: "invalid_signature" }, 400);
  }
  try {
    return json({ result: await handleClerkEvent(evt as unknown as { type: string; data: Record<string, unknown> }, { send, updateEmail: (id, email) => updateCustomerEmail(getDb()!, id, email) }) });
  } catch (e) {
    console.error("otp email failed", e instanceof Error ? e.message : e);
    return json({ error: "send_failed" }, 500);
  }
}
