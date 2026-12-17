import { purgeExpiredSessions } from "./admin";
import { createDb } from "./client";
import { expireDueOrders } from "./orders";
import { notifyOwner, resendSender } from "./owner-notify";

/** Run every minute from cron/systemd: expires overdue quotes, purges old admin sessions and emails the owner about new orders and deposits. Idempotent and safe to overlap. */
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
    const sent = await notifyOwner(db, resendSender(key, process.env.EMAIL_FROM ?? "LocaX <login@loca.exchange>"));
    if (sent) console.log(JSON.stringify({ level: "info", msg: "owner notified", emails: sent }));
  }
} finally {
  await close();
}
