import { purgeExpiredSessions } from "./admin";
import { createDb } from "./client";
import { notifyCustomers } from "./customer-notify";
import { markMaintenanceRun } from "./health";
import { OWNER_EMAIL, resendSender } from "./mail";
import { notifyOps } from "./ops-notify";
import { expireDueOrders } from "./orders";
import { notifyOwner } from "./owner-notify";

/** Run every minute from cron/systemd: expires overdue quotes, purges old admin sessions and emails the owner and customers about what is new. Idempotent and safe to overlap. */
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");
const { db, close } = createDb(url);
try {
  const n = await expireDueOrders(db);
  await purgeExpiredSessions(db);
  console.log(JSON.stringify({ level: "info", msg: "maintenance done", expiredOrders: n }));
  // last, so an email failure (which fails this run visibly) never holds up the rest
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const send = resendSender(key, process.env.EMAIL_FROM ?? "LocaX <login@loca.exchange>");
    const opsEmail = process.env.OPS_EMAIL;
    // whoever looks after the system gets the owner's emails too, as a copy nobody using the admin can change
    const owner = await notifyOwner(db, (m) => send({ ...m, bcc: opsEmail || undefined }));
    const customer = await notifyCustomers(db, send);
    const ops = await notifyOps(db, send, opsEmail || OWNER_EMAIL);
    if (owner || customer || ops) console.log(JSON.stringify({ level: "info", msg: "emails sent", owner, customer, ops }));
  }
  await markMaintenanceRun(db);
} finally {
  await close();
}
