import Decimal from "decimal.js";

/** The client's inbox: owner notifications go there, and customers' replies too. */
export const OWNER_EMAIL = "sales@loca.exchange";

/** `key` is stable per thing announced, so a retry can never deliver the same email twice. */
export type Mail = { key: string; to: string; subject: string; text: string; html?: string; replyTo?: string; bcc?: string };

/** Resend will never take this message (a mistyped address): sending it again cannot help. */
export class MailRefused extends Error {}

const baliFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
export const baliTime = (d: Date) => baliFmt.format(d);
export const usdt = (n: string) => `${new Decimal(n).toFixed()} USDT`;
export const idr = (n: string) => `Rp ${BigInt(n).toLocaleString("en-US")}`;

export const resendSender = (apiKey: string, from: string, fetchFn: typeof fetch = fetch) => async (m: Mail): Promise<void> => {
  const res = await fetchFn("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json", "idempotency-key": m.key },
    body: JSON.stringify({ from, to: [m.to], subject: m.subject, text: m.text, html: m.html, reply_to: m.replyTo, bcc: m.bcc ? [m.bcc] : undefined }),
    signal: AbortSignal.timeout(10_000),
  });
  if (res.ok) return;
  const { name } = (await res.json().catch(() => ({}))) as { name?: string };
  // the key was accepted before with another text (e.g. a match appeared since): that email is already out
  if (name === "invalid_idempotent_request") return;
  const message = `resend: ${res.status} ${name ?? ""}`.trim();
  // the same name with 401 or 403 is about our key or domain, which would fail for everyone
  if (name === "validation_error" && (res.status === 400 || res.status === 422)) throw new MailRefused(message);
  throw new Error(message);
};
