import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import { LOCK_MS, MAX_FAILED } from "./admin";
import type { Db } from "./client";
import { baliTime, type Mail } from "./mail";
import { auditLog } from "./schema";

const AUDIT_URL = "https://control.loca.exchange/admin/audit";

/** Emails whoever looks after the system about admin sign-ins and lockouts: the admin is reachable from any network, so an unknown one must be noticed. */
export async function notifyOps(db: Db, send: (m: Mail) => Promise<void>, to: string): Promise<number> {
  const rows = await db.select().from(auditLog).where(and(isNull(auditLog.alertedAt), inArray(auditLog.action, ["login.ok", "login.lockout"]))).orderBy(asc(auditLog.id));
  for (const r of rows) {
    const { ip, device } = (r.detail ?? {}) as { ip?: string; device?: string };
    const locked = r.action === "login.lockout";
    await send({
      key: `audit/${r.id}`,
      to,
      subject: `LocaX Admin ${locked ? "LOCKED" : "sign-in"}: ${r.actor}`,
      text: [
        locked ? `This account is locked for ${LOCK_MS / 60_000} minutes after ${MAX_FAILED} wrong tries.` : "Someone signed in to LocaX Admin.",
        "",
        `Account: ${r.actor}`,
        `Time: ${baliTime(r.createdAt)} WITA`,
        `IP address: ${ip ?? "unknown"}`,
        `Device: ${device ?? "unknown"}`,
        "",
        "If this was not you or a colleague, change the password in Admin > Admins right away. That also ends every open session of the account.",
        AUDIT_URL,
      ].join("\n"),
    });
    await db.update(auditLog).set({ alertedAt: new Date() }).where(eq(auditLog.id, r.id));
  }
  return rows.length;
}
