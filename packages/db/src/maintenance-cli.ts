import { purgeExpiredSessions } from "./admin";
import { createDb } from "./client";
import { expireDueOrders } from "./orders";

/** Run every minute from cron/systemd: expires overdue quotes and purges old admin sessions. Idempotent and safe to overlap. */
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");
const { db, close } = createDb(url);
try {
  const n = await expireDueOrders(db);
  await purgeExpiredSessions(db);
  console.log(JSON.stringify({ level: "info", msg: "maintenance done", expiredOrders: n }));
} finally {
  await close();
}
