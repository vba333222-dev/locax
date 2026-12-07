import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { toPublicRate, type Aggregator, type PublicRate } from "@locax/market-data";

export interface WorkerServerOptions {
  aggregator: Aggregator;
  statusToken?: string;
  /** SSE re-push interval; also bounds how late a stale transition reaches clients. */
  ssePushMs?: number;
  keepaliveMs?: number;
  maxStreams?: number;
  /** Reads one transaction from the chains and stores any USDT transfer to a watched address. Absent: the lookup endpoint is off. */
  depositLookup?: (txHash: string) => Promise<{ stored: number; found: number }>;
}

const MAX_BODY = 4096;

/** The JSON body, or null when it is too large or not JSON. */
async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > MAX_BODY) return null;
    chunks.push(c as Buffer);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return null;
  }
}

const NO_STORE = { "cache-control": "no-store" } as const;

function json(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", ...NO_STORE });
  res.end(JSON.stringify(body));
}

function tokenOk(req: IncomingMessage, token: string): boolean {
  const h = req.headers.authorization ?? "";
  const given = Buffer.from(h.startsWith("Bearer ") ? h.slice(7) : "");
  const want = Buffer.from(token);
  return given.length === want.length && timingSafeEqual(given, want);
}

/** Fields whose change should be pushed immediately (ageMs changes continuously and is excluded). */
function changeKey(p: PublicRate): string {
  return JSON.stringify([p.status, p.rate, p.source, p.transport, p.degradedReason, p.unavailableReason]);
}

export function createWorkerServer(opts: WorkerServerOptions): { server: Server; close: () => Promise<void> } {
  const { aggregator } = opts;
  const pushMs = opts.ssePushMs ?? 5000;
  const keepMs = opts.keepaliveMs ?? 15_000;
  const maxStreams = opts.maxStreams ?? 200;
  const streams = new Set<ServerResponse>();
  let lastKey = "";

  const frame = (p: PublicRate) => `event: rate\ndata: ${JSON.stringify(p)}\n\n`;
  const broadcast = () => {
    const p = toPublicRate(aggregator.snapshot());
    lastKey = changeKey(p);
    for (const r of streams) r.write(frame(p));
  };

  const onTick = () => {
    if (streams.size === 0) return;
    const p = toPublicRate(aggregator.snapshot());
    if (changeKey(p) !== lastKey) broadcast();
  };
  aggregator.on("tick", onTick);
  aggregator.on("config", broadcast);
  const pushTimer = setInterval(() => streams.size && broadcast(), pushMs);
  const keepTimer = setInterval(() => {
    for (const r of streams) r.write(": keepalive\n\n");
  }, keepMs);

  const lookup = async (req: IncomingMessage, res: ServerResponse) => {
    if (!opts.depositLookup || !opts.statusToken) return json(res, 404, { error: "not_found" });
    if (!tokenOk(req, opts.statusToken)) return json(res, 401, { error: "unauthorized" });
    let body: { txHash?: unknown } | null;
    try {
      body = (await readJson(req)) as { txHash?: unknown } | null;
    } catch {
      return; // the client went away mid-body: nobody to answer
    }
    const txHash = typeof body?.txHash === "string" ? body.txHash.trim() : "";
    if (txHash.length < 16 || txHash.length > 130) return json(res, 400, { error: "bad_request" });
    try {
      return json(res, 200, await opts.depositLookup(txHash));
    } catch (e) {
      return json(res, 502, { error: "LOOKUP_FAILED", message: e instanceof Error ? e.message : "failed" });
    }
  };

  const server = createServer((req, res) => {
    const path = (req.url ?? "").split("?")[0];
    if (req.method === "POST" && path === "/v1/deposits/lookup") return void lookup(req, res).catch(() => {
        if (!res.headersSent) json(res, 500, { error: "internal" });
        else res.destroy();
      });
    if (req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { error: "method_not_allowed" });

    if (path === "/healthz") return json(res, 200, { ok: true });

    if (path === "/v1/rate") return json(res, 200, toPublicRate(aggregator.snapshot()));

    if (path === "/v1/rate/stream") {
      if (streams.size >= maxStreams) return json(res, 503, { error: "too_many_streams" });
      res.writeHead(200, { "content-type": "text/event-stream; charset=utf-8", connection: "keep-alive", "x-accel-buffering": "no", ...NO_STORE });
      res.write(frame(toPublicRate(aggregator.snapshot())));
      streams.add(res);
      req.on("close", () => streams.delete(res));
      return;
    }

    if (path === "/v1/status") {
      if (!opts.statusToken) return json(res, 404, { error: "not_found" });
      if (!tokenOk(req, opts.statusToken)) return json(res, 401, { error: "unauthorized" });
      const snap = aggregator.snapshot();
      return json(res, 200, { snapshot: snap, config: aggregator.config() });
    }

    return json(res, 404, { error: "not_found" });
  });

  return {
    server,
    close: async () => {
      clearInterval(pushTimer);
      clearInterval(keepTimer);
      aggregator.off("tick", onTick);
      aggregator.off("config", broadcast);
      for (const r of streams) r.end();
      streams.clear();
      server.closeAllConnections?.();
      await new Promise<void>((r) => server.close(() => r()));
    },
  };
}
