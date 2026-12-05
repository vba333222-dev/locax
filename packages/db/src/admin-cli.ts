import { createAdmin, disableAdmin } from "./admin";
import { createDb } from "./client";
import { parseKey } from "./crypto";
import { otpauthUri } from "./totp";

/**
 *   ADMIN_PASSWORD='...' DATABASE_URL=... DATA_ENCRYPTION_KEY=... npm run admin -w packages/db -- create owner@example.com owner --totp
 *   DATABASE_URL=... npm run admin -w packages/db -- disable owner@example.com
 * The password comes from the environment, not argv, so it does not land in shell history or process lists.
 */
const [cmd, email, role, flag] = process.argv.slice(2);
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");
const { db, close } = createDb(url);
try {
  if (cmd === "create" && email && role) {
    const password = process.env.ADMIN_PASSWORD;
    if (!password) throw new Error("Set ADMIN_PASSWORD in the environment (min 12 characters)");
    const withTotp = flag === "--totp";
    const r = await createAdmin(db, { email, password, role: role as "owner", withTotp, key: withTotp ? parseKey(process.env.DATA_ENCRYPTION_KEY) : undefined });
    console.log(`created ${email} (${role})`);
    if (r.totpSecret) console.log(`Scan in an authenticator app (shown once):\n${otpauthUri(r.totpSecret, email)}\nSecret: ${r.totpSecret}`);
  } else if (cmd === "disable" && email) {
    await disableAdmin(db, email, "cli");
    console.log(`disabled ${email}`);
  } else {
    console.log("usage: create <email> <owner|operator|viewer|finance> [--totp] | disable <email>");
    process.exitCode = 1;
  }
} finally {
  await close();
}
