/**
 * Local stand-ins for Indodax and Tokocrypto that speak the documented protocols, for tests and demos.
 * They are NOT live exchanges and prove nothing about real-world payloads; real samples come from
 * scripts/probe-exchanges run on a machine with internet access.
 */
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { WebSocketServer, type WebSocket } from "ws";

export interface MockControl {
  /** Best bid price to publish. Ask is bid + spread. */
  bid: number;
  spread: number;
  /** When false the WebSocket stays open but stops publishing (a "stuck feed"). */
  publish: boolean;
  /** When false REST endpoints answer 503. */
  restUp: boolean;
  /** Respond to REST with this status once (e.g. 429, 418), then clear. */
  restForceStatus: number | null;
  pairListed: boolean;
  pairMaintenance: boolean;
}

export interface MockExchange {
  url: string;
  wsUrl: string;
  control: MockControl;
  /** Number of WebSocket connections accepted so far. */
  connections(): number;
  dropClients(): void;
  close(): Promise<void>;
}

function defaults(bid: number): MockControl {
  return { bid, spread: 5, publish: true, restUp: true, restForceStatus: null, pairListed: true, pairMaintenance: false };
}

function json(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}): void {
  res.writeHead(status, { "content-type": "application/json", ...headers });
  res.end(JSON.stringify(body));
}

function listen(server: Server, port: number): Promise<number> {
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve((server.address() as AddressInfo).port)));
}

export const INDODAX_TEST_TOKEN = "test-public-token";

export async function startMockIndodax(opts: { port?: number; bid?: number; publishEveryMs?: number } = {}): Promise<MockExchange> {
  const control = defaults(opts.bid ?? 16500);
  let connections = 0;
  const clients = new Set<WebSocket>();

  const server = createServer((req: IncomingMessage, res: ServerResponse) => {
    const url = req.url ?? "";
    if (control.restForceStatus) {
      const status = control.restForceStatus;
      control.restForceStatus = null;
      return json(res, status, { error: "forced" }, status === 429 || status === 418 ? { "retry-after": "1" } : {});
    }
    if (!control.restUp) return json(res, 503, { error: "down" });
    if (url.startsWith("/api/pairs")) {
      return json(res, 200, control.pairListed ? [{ id: "usdtidr", ticker_id: "usdt_idr", is_maintenance: control.pairMaintenance ? 1 : 0 }, { id: "btcidr", is_maintenance: 0 }] : [{ id: "btcidr", is_maintenance: 0 }]);
    }
    if (url.startsWith("/api/ticker/usdtidr")) {
      return json(res, 200, { ticker: { high: "16600", low: "16400", last: String(control.bid), buy: String(control.bid), sell: String(control.bid + control.spread), server_time: Math.floor(Date.now() / 1000) } });
    }
    json(res, 404, { error: "not found" });
  });

  const wss = new WebSocketServer({ server, path: "/ws/" });
  wss.on("connection", (ws) => {
    connections += 1;
    clients.add(ws);
    ws.on("close", () => clients.delete(ws));
    let offset = 100;
    let timer: NodeJS.Timeout | null = null;
    ws.on("message", (raw) => {
      const msg = JSON.parse(raw.toString()) as { id?: number; method?: number; params?: { token?: string; channel?: string } };
      if (msg.params?.token) {
        if (msg.params.token !== INDODAX_TEST_TOKEN) return ws.send(JSON.stringify({ id: msg.id, error: { code: 101, message: "bad token" } }));
        return ws.send(JSON.stringify({ id: msg.id, result: { client: "mock-client", version: "2.8.6", expires: true, ttl: 1000 } }));
      }
      if (msg.method === 1) {
        ws.send(JSON.stringify({ id: msg.id, result: { recoverable: true, epoch: "1", offset } }));
        if (msg.params?.channel === "market:order-book-usdtidr" && !timer) {
          timer = setInterval(() => {
            if (!control.publish || ws.readyState !== ws.OPEN) return;
            offset += 1;
            ws.send(
              JSON.stringify({
                result: {
                  channel: "market:order-book-usdtidr",
                  data: {
                    data: {
                      pair: "usdtidr",
                      ask: [
                        { btc_volume: "1000.0", idr_volume: "16505000", price: String(control.bid + control.spread + 1) },
                        { btc_volume: "500.0", idr_volume: "8252500", price: String(control.bid + control.spread) },
                      ],
                      bid: [
                        { btc_volume: "900.0", idr_volume: "14850000", price: String(control.bid) },
                        { btc_volume: "700.0", idr_volume: "11540000", price: String(control.bid - 1) },
                      ],
                    },
                    offset,
                  },
                },
              }),
            );
          }, opts.publishEveryMs ?? 200);
          ws.on("close", () => timer && clearInterval(timer));
        }
        return;
      }
      if (msg.method === 7) return ws.send(JSON.stringify({ id: msg.id }));
    });
  });

  const port = await listen(server, opts.port ?? 0);
  return {
    url: `http://127.0.0.1:${port}`,
    wsUrl: `ws://127.0.0.1:${port}/ws/`,
    control,
    connections: () => connections,
    dropClients: () => clients.forEach((c) => c.terminate()),
    close: async () => {
      clients.forEach((c) => c.terminate());
      wss.close();
      await new Promise<void>((r) => server.close(() => r()));
    },
  };
}

export async function startMockTokocrypto(opts: { port?: number; bid?: number; publishEveryMs?: number } = {}): Promise<MockExchange> {
  const control = defaults(opts.bid ?? 16498);
  let connections = 0;
  const clients = new Set<WebSocket>();

  const server = createServer((req, res) => {
    const url = req.url ?? "";
    if (control.restForceStatus) {
      const status = control.restForceStatus;
      control.restForceStatus = null;
      return json(res, status, { code: -1, msg: "forced" }, { "retry-after": "1" });
    }
    if (!control.restUp) return json(res, 503, { code: -1 });
    if (url.startsWith("/open/v1/common/symbols")) {
      return json(res, 200, {
        code: 0,
        msg: "success",
        data: { list: control.pairListed ? [{ symbol: "BTC_USDT", type: 1, spotTradingEnable: 1 }, { symbol: "USDT_IDR", type: 1, spotTradingEnable: control.pairMaintenance ? 0 : 1 }] : [{ symbol: "BTC_USDT", type: 1, spotTradingEnable: 1 }] },
      });
    }
    if (url.startsWith("/api/v3/depth")) {
      const bid = control.bid;
      return json(res, 200, { code: 0, msg: "success", data: { lastUpdateId: 1, bids: [[String(bid), "431.0"], [String(bid - 1), "10.0"]], asks: [[String(bid + control.spread), "12.0"], [String(bid + control.spread + 1), "9.0"]] }, timestamp: Date.now() });
    }
    json(res, 404, { error: "not found" });
  });

  const wss = new WebSocketServer({ server, path: "/stream" });
  wss.on("connection", (ws) => {
    connections += 1;
    clients.add(ws);
    ws.on("close", () => clients.delete(ws));
    let timer: NodeJS.Timeout | null = null;
    ws.on("message", (raw) => {
      const msg = JSON.parse(raw.toString()) as { method?: string; params?: string[]; id?: number };
      if (msg.method === "SUBSCRIBE") {
        ws.send(JSON.stringify({ result: null, id: msg.id }));
        if (!timer) {
          let id = 160;
          timer = setInterval(() => {
            if (!control.publish || ws.readyState !== ws.OPEN) return;
            id += 1;
            const bid = control.bid;
            ws.send(JSON.stringify({ lastUpdateId: id, bids: [[String(bid), "10"], [String(bid - 1), "20"]], asks: [[String(bid + control.spread), "100"], [String(bid + control.spread + 1), "50"]] }));
          }, opts.publishEveryMs ?? 200);
          ws.on("close", () => timer && clearInterval(timer));
        }
      }
    });
  });

  const port = await listen(server, opts.port ?? 0);
  return {
    url: `http://127.0.0.1:${port}`,
    wsUrl: `ws://127.0.0.1:${port}/stream`,
    control,
    connections: () => connections,
    dropClients: () => clients.forEach((c) => c.terminate()),
    close: async () => {
      clients.forEach((c) => c.terminate());
      wss.close();
      await new Promise<void>((r) => server.close(() => r()));
    },
  };
}
