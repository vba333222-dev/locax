/**
 * Test harness for the full-stack live-rate e2e: two protocol-faithful mock exchanges, the REAL built market-worker
 * pointed at them, and a tiny control API so tests can break and heal the "markets".
 * Run with: npx tsx e2e/live/stack.mts   (requires `npm run build -w @locax/market-worker` first)
 */
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { INDODAX_TEST_TOKEN, startMockIndodax, startMockTokocrypto } from "@locax/market-data/mock";
import { adjustBalance, createAdmin, createDb, ensureCustomer, parseKey, requestWithdrawal, saveIncomingTransfers, seed, setSetting } from "@locax/db";
import { randomBytes } from "node:crypto";
import { networks } from "@locax/db";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const workerPort = Number(process.env.E2E_WORKER_PORT ?? 4101);
const controlPort = Number(process.env.E2E_CONTROL_PORT ?? 4300);

// --- database: wipe, migrate, seed, and open ordering with a TEST deposit address (never a real one) ---
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl || !/_e2e\b|test/i.test(databaseUrl)) throw new Error("Refusing to run: DATABASE_URL must point at a throwaway database whose name contains _e2e or test");
const pool = new pg.Pool({ connectionString: databaseUrl });
await pool.query("drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;");
await migrate(drizzle(pool), { migrationsFolder: fileURLToPath(new URL("../../../../packages/db/drizzle", import.meta.url)) });
await pool.end();
const { db } = createDb(databaseUrl);
await seed(db, "e2e");
// a valid TRON address (tronHexToBase58("0x" + "11".repeat(20))) so the watcher can read it; a test address that holds no funds
const E2E_DEPOSIT_ADDRESS = "TBXSw8fM4jpQkGc6zZjsVABFpVN7UvXPdV";
await db.update(networks).set({ enabled: true, depositAddress: E2E_DEPOSIT_ADDRESS }).where(eq(networks.id, "trc20"));
await setSetting(db, "orders_enabled", true, "e2e");
// Test staff accounts. Passwords/secrets exist only in this throwaway database and the test control API.
const ENC_KEY = parseKey(process.env.DATA_ENCRYPTION_KEY);
const PASSWORD = "e2e-password-1234";
const owner = await createAdmin(db, { email: "owner@locax.test", password: PASSWORD, role: "owner", withTotp: true, key: ENC_KEY });
const ops = await createAdmin(db, { email: "ops@locax.test", password: PASSWORD, role: "operator", withTotp: true, key: ENC_KEY });
const fin = await createAdmin(db, { email: "finance@locax.test", password: PASSWORD, role: "finance", withTotp: true, key: ENC_KEY });
await createAdmin(db, { email: "viewer@locax.test", password: PASSWORD, role: "viewer" });
await createAdmin(db, { email: "viewer2@locax.test", password: PASSWORD, role: "viewer" });
await createAdmin(db, { email: "lock@locax.test", password: PASSWORD, role: "viewer" });
const totpSecrets = { owner: owner.totpSecret, ops: ops.totpSecret, finance: fin.totpSecret };

const ix = await startMockIndodax({ bid: 16500 });
const tk = await startMockTokocrypto({ bid: 16498 });
const mocks = { indodax: ix, tokocrypto: tk } as const;

// Hermetic chain RPC for the deposit watch: a fixed height and no transfers, so the live tests never call public endpoints and the watch state reads "watching".
const rpcUrl = `http://127.0.0.1:${controlPort}/rpc`;

const worker = spawn("node", [fileURLToPath(new URL("../../../market-worker/dist/main.mjs", import.meta.url))], {
  stdio: ["ignore", "inherit", "inherit"],
  env: {
    ...process.env,
    HOST: "127.0.0.1",
    PORT: String(workerPort),
    INDODAX_WS_TOKEN: INDODAX_TEST_TOKEN,
    INDODAX_WS_URL: ix.wsUrl,
    INDODAX_REST_BASE: ix.url,
    TOKOCRYPTO_WS_URL: tk.wsUrl,
    TOKOCRYPTO_REST_BASE: tk.url,
    TOKOCRYPTO_META_BASE: tk.url,
    TRON_RPC_URLS: rpcUrl,
    BSC_RPC_URLS: rpcUrl,
    RATE_STALE_MS: "4000",
    REST_POLL_MS: "1000",
    SSE_PUSH_MS: "1000",
    CONFIG_SYNC_MS: "1000",
    MARKET_WORKER_TOKEN: "e2e-worker-token-0123456789",
  },
});

const control = createServer((req, res) => {
  const send = (code: number, body: unknown) => {
    res.writeHead(code, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (req.method === "POST" && req.url === "/orders-enabled") {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", async () => {
      await setSetting(db, "orders_enabled", Boolean(JSON.parse(raw).enabled), "e2e");
      send(200, { ok: true });
    });
    return;
  }
  // a customer (as if signed in with Clerk), optionally with a balance and an open withdrawal
  if (req.method === "POST" && req.url === "/seed-customer") {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", async () => {
      const b = JSON.parse(raw) as { email: string; balanceIdr?: string; withdrawIdr?: string };
      const c = await ensureCustomer(db, `e2e_${b.email}`, b.email);
      if (b.balanceIdr) await adjustBalance(db, c.id, b.balanceIdr, "e2e seed", "e2e");
      const w = b.withdrawIdr ? await requestWithdrawal(db, c.id, { amountIdr: b.withdrawIdr, method: "ewallet", details: { provider: "GoPay", phoneNumber: "08123456789", accountHolder: "E2E Customer" } }, ENC_KEY) : null;
      send(200, { id: c.id, withdrawalId: w?.id ?? null });
    });
    return;
  }
  if (req.method === "POST" && req.url === "/rpc") {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      const { id, method } = JSON.parse(raw) as { id: unknown; method: string };
      const result = method === "eth_blockNumber" ? "0x3e8" : method === "eth_getLogs" ? [] : method === "eth_getBlockByNumber" ? { timestamp: `0x${Math.floor(Date.now() / 1000).toString(16)}` } : null;
      send(200, { jsonrpc: "2.0", id, result });
    });
    return;
  }
  // a USDT transfer "seen on the chain", as the worker would store it
  if (req.method === "POST" && req.url === "/incoming-transfer") {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", async () => {
      let b: { networkId?: unknown; toAddress?: unknown; amountUsdt?: unknown };
      try {
        b = JSON.parse(raw);
      } catch {
        return send(400, { error: "bad_json" });
      }
      const { networkId, toAddress, amountUsdt } = b ?? {};
      if (typeof networkId !== "string" || !/^[a-z0-9-]{1,20}$/.test(networkId) || typeof toAddress !== "string" || !toAddress || typeof amountUsdt !== "string" || !/^\d{1,12}(\.\d{1,6})?$/.test(amountUsdt)) {
        return send(400, { error: "bad_body", expected: "{ networkId, toAddress, amountUsdt: up to 6 decimals }" });
      }
      try {
        const [int, frac = ""] = amountUsdt.split(".");
        const txHash = randomBytes(32).toString("hex");
        const stored = await saveIncomingTransfers(db, networkId, [{ txHash, logIndex: 0, fromAddress: "TE2ESenderNotRealFunds00000000000000", toAddress, amountUsdt, rawValue: BigInt(int + frac.padEnd(6, "0")).toString(), decimals: 6, blockTime: new Date(), blockNumber: null }]);
        send(200, { stored, txHash });
      } catch (e) {
        send(500, { error: e instanceof Error ? e.message : "insert failed" });
      }
    });
    return;
  }
  if (req.url === "/admin-secrets") return send(200, { password: PASSWORD, totp: totpSecrets });
  if (req.url === "/state") return send(200, { indodax: ix.control, tokocrypto: tk.control });
  if (req.method === "POST" && req.url === "/set") {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      const { which, patch } = JSON.parse(raw) as { which: "indodax" | "tokocrypto"; patch: Record<string, unknown> };
      Object.assign(mocks[which].control, patch);
      if (patch.dropClients) mocks[which].dropClients();
      send(200, { ok: true });
    });
    return;
  }
  send(404, { error: "not_found" });
});
control.listen(controlPort, "127.0.0.1", () => console.log(`e2e stack ready: control :${controlPort}, worker :${workerPort}`));

const stop = async () => {
  worker.kill("SIGTERM");
  control.close();
  await ix.close();
  await tk.close();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
worker.on("exit", () => void stop());
