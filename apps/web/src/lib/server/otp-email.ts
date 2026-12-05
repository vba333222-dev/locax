export type OutgoingEmail = { to: string; subject: string; html: string; text: string };
type ClerkEvent = { type: string; data: Record<string, unknown> };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The sign-in code email: one job, the code large and selectable. Inline styles only (email clients drop <style>). */
export function renderOtpEmail(code: string): Omit<OutgoingEmail, "to"> {
  const c = esc(code);
  const html = `<!doctype html><html><body style="margin:0;background:#07090C;padding:32px 16px;font-family:Helvetica,Arial,sans-serif;color:#F4F1EA">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:440px;background:#0C1117;border-radius:20px;padding:32px" cellpadding="0" cellspacing="0">
<tr><td style="font-size:20px;font-weight:700;letter-spacing:-0.01em">Loca<span style="color:#FF8A3D">X</span></td></tr>
<tr><td style="padding-top:24px;font-size:16px;line-height:1.5;color:#C9C4B8">Your sign-in code:</td></tr>
<tr><td style="padding:12px 0 8px;font-size:40px;font-weight:700;letter-spacing:0.18em;color:#F4F1EA;font-family:Menlo,Consolas,monospace">${c}</td></tr>
<tr><td style="font-size:14px;line-height:1.5;color:#9E9A90">It is valid for 10 minutes. Never share it: LocaX staff will never ask for it.</td></tr>
<tr><td style="padding-top:24px;font-size:13px;line-height:1.5;color:#6F6C66">If you didn't ask for this, ignore this email.</td></tr>
</table></td></tr></table></body></html>`;
  const text = `Your LocaX sign-in code: ${code}\n\nIt is valid for 10 minutes. Never share it: LocaX staff will never ask for it.\nIf you didn't ask for this, ignore this email.`;
  return { subject: `Your LocaX code: ${code}`, html, text };
}

type Handlers = { send: (m: OutgoingEmail) => Promise<void>; updateEmail?: (clerkUserId: string, email: string) => Promise<void> };

/**
 * Clerk events: `email.created` -> our code email (only for codes Clerk does not deliver itself);
 * `user.updated` -> the customer's stored email follows their primary address. Failures throw so Clerk retries.
 */
export async function handleClerkEvent(evt: ClerkEvent, { send, updateEmail }: Handlers): Promise<"sent" | "updated" | "ignored"> {
  if (evt.type === "user.updated" && updateEmail) {
    const u = evt.data as { id?: string; primary_email_address_id?: string; email_addresses?: { id: string; email_address: string }[] };
    const email = u.email_addresses?.find((e) => e.id === u.primary_email_address_id)?.email_address;
    if (!u.id || !email) return "ignored";
    await updateEmail(u.id, email);
    return "updated";
  }
  if (evt.type !== "email.created") return "ignored";
  const d = evt.data as { to_email_address?: string; delivered_by_clerk?: boolean; data?: { otp_code?: unknown } | null };
  const code = d.data?.otp_code;
  if (d.delivered_by_clerk || !d.to_email_address || typeof code !== "string" || !/^\d{4,10}$/.test(code)) return "ignored";
  await send({ to: d.to_email_address, ...renderOtpEmail(code) });
  return "sent";
}
