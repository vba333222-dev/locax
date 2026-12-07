import { createDb } from "@locax/db";
import { Aggregator, IndodaxAdapter, TokocryptoAdapter, type Logger } from "@locax/market-data";
import { CHAINS } from "./chains/logs";
import { rpcLogClient } from "./chains/rpc-client";
import { startDepositWatch } from "./deposit-watch";
import { loadConfig } from "./config";
import { startConfigSync } from "./config-sync";
import { createWorkerServer } from "./server";

const log: Logger = {
  info: (m, meta) => console.log(JSON.stringify({ level: "info", msg: m, ...meta })),
  warn: (m, meta) => console.warn(JSON.stringify({ level: "warn", msg: m, ...meta })),
  error: (m, meta) => console.error(JSON.stringify({ level: "error", msg: m, ...meta })),
};

async function main(): Promise<void> {
  const cfg = loadConfig();
  const common = { logger: log, restPollMs: cfg.restPollMs, restFallback: cfg.restFallback };
  const aggregator = new Aggregator(
    [new IndodaxAdapter({ ...cfg.indodax, ...common }), new TokocryptoAdapter({ ...cfg.tokocrypto, ...common })],
    cfg.aggregator,
  );
  // Optional: follow the admin-managed rate settings stored in the database.
  const dbUrl = process.env.DATABASE_URL;
  const database = dbUrl ? createDb(dbUrl) : null;

  // Deposit watch shares the process but never touches the aggregator: its errors stay in its own loop.
  const dw = cfg.depositWatch;
  const watch = database
    ? startDepositWatch({
        db: database.db,
        log,
        clients: { "TRC-20": rpcLogClient({ spec: CHAINS["TRC-20"], urls: dw.tronUrls }), "BEP-20": rpcLogClient({ spec: CHAINS["BEP-20"], urls: dw.bscUrls }) },
        intervalMs: dw.intervalMs,
        lookbackMs: dw.lookbackMs,
      })
    : null;

  const { server, close } = createWorkerServer({ aggregator, statusToken: cfg.statusToken, ssePushMs: cfg.ssePushMs, depositLookup: watch?.lookup });
  await new Promise<void>((r) => server.listen(cfg.port, cfg.host, r));
  log.info("market-worker listening", { host: cfg.host, port: cfg.port, statusEndpoint: !!cfg.statusToken });
  void aggregator.start();

  const hosts = (urls: string[]) => urls.map((u) => new URL(u).host);
  if (watch) {
    void watch.tickOnce();
    log.info("deposit watch started", { tron: hosts(dw.tronUrls), bsc: hosts(dw.bscUrls), intervalMs: dw.intervalMs });
  }
  const sync = database ? startConfigSync({ aggregator, db: database.db, envDefaults: cfg.aggregator, log, intervalMs: cfg.configSyncMs }) : null;
  if (!database) log.info("no DATABASE_URL: using environment rate settings only");

  let stopping = false;
  const shutdown = async (sig: string) => {
    if (stopping) return;
    stopping = true;
    log.info("shutting down", { sig });
    sync?.stop();
    watch?.stop();
    await close();
    await aggregator.stop();
    await database?.close();
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
