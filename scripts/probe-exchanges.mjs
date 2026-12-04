#!/usr/bin/env node
/**
 * Operator probe: records REAL payloads from Indodax and Tokocrypto so the parsers can be checked against
 * live data and the samples can become test fixtures. Run it from a machine with normal internet access
 * (the build sandbox cannot reach the exchanges). It only reads public data and never sends orders.
 *
 *   INDODAX_WS_TOKEN=<public token from the Indodax docs> node scripts/probe-exchanges.mjs [seconds]
 *
 * Output: probe-output/<timestamp>/*.json  +  a PASS/FAIL summary. Send the folder back to the developer.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const WebSocket = require("ws");
const seconds = Number(process.argv[2] ?? 15);
const token = process.env.INDODAX_WS_TOKEN;
const out = `probe-output/${new Date().toISOString().replace(/[:.]/g, "-")}`;
mkdirSync(out, { recursive: true });
const results = [];
const save = (name, data) => writeFileSync(`${out}/${name}.json`, JSON.stringify(data, null, 2));
const check = (name, ok, detail = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + detail : ""}`);
};

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = text.slice(0, 2000); }
  return { status: res.status, body };
}

function capture(url, onOpen, name) {
  return new Promise((resolve) => {
    const messages = [];
    let opened = false;
    const ws = new WebSocket(url, { handshakeTimeout: 10000 });
    const done = () => { try { ws.terminate(); } catch {} save(name, { opened, messages }); resolve({ opened, messages }); };
    ws.on("open", () => { opened = true; onOpen(ws); });
    ws.on("message", (m) => { if (messages.length < 40) messages.push({ at: Date.now(), raw: m.toString() }); });
    ws.on("error", (e) => messages.push({ at: Date.now(), error: String(e.message) }));
    setTimeout(done, seconds * 1000);
  });
}

console.log(`Probing for ${seconds}s per socket. Output in ${out}\n`);

// ---- Indodax ----
try {
  const pairs = await getJson("https://indodax.com/api/pairs");
  save("indodax-pairs", pairs);
  const list = Array.isArray(pairs.body) ? pairs.body : [];
  const p = list.find((x) => x.id === "usdtidr");
  check("indodax: usdtidr listed in /api/pairs", !!p, p ? `is_maintenance=${p.is_maintenance}` : `HTTP ${pairs.status}`);
  const tick = await getJson("https://indodax.com/api/ticker/usdtidr");
  save("indodax-ticker", tick);
  check("indodax: ticker has buy/sell", !!tick.body?.ticker?.buy && !!tick.body?.ticker?.sell, JSON.stringify(tick.body?.ticker ?? tick.body).slice(0, 120));
  save("indodax-depth", await getJson("https://indodax.com/api/depth/usdtidr"));
} catch (e) { check("indodax REST reachable", false, String(e.message)); }

if (!token) check("indodax WS (skipped: set INDODAX_WS_TOKEN)", false);
else {
  let n = 1;
  const r = await capture("wss://ws3.indodax.com/ws/", (ws) => {
    ws.send(JSON.stringify({ params: { token }, id: n++ }));
    setTimeout(() => ws.send(JSON.stringify({ method: 1, params: { channel: "market:order-book-usdtidr" }, id: n++ })), 500);
    setTimeout(() => ws.send(JSON.stringify({ method: 1, params: { channel: "chart:tick-usdtidr" }, id: n++ })), 700);
    setTimeout(() => ws.send(JSON.stringify({ method: 7, id: n++ })), 2000);
  }, "indodax-ws");
  check("indodax WS: connected", r.opened);
  check("indodax WS: order-book message received", r.messages.some((m) => m.raw?.includes("market:order-book-usdtidr") && m.raw.includes('"bid"')));
}

// ---- Tokocrypto ----
try {
  const sym = await getJson("https://www.tokocrypto.com/open/v1/common/symbols");
  const text = JSON.stringify(sym.body);
  const found = text.includes('"USDT_IDR"');
  save("tokocrypto-symbols-summary", { status: sym.status, containsUSDT_IDR: found, usdtIdrSnippet: text.slice(Math.max(0, text.indexOf('"USDT_IDR"') - 80), text.indexOf('"USDT_IDR"') + 300) });
  check("tokocrypto: USDT_IDR listed", found);
  const depth = await getJson("https://www.tokocrypto.site/api/v3/depth?symbol=USDTIDR&limit=5");
  save("tokocrypto-depth", depth);
  check("tokocrypto: REST depth has bids/asks", !!(depth.body?.bids ?? depth.body?.data?.bids)?.length);
} catch (e) { check("tokocrypto REST reachable", false, String(e.message)); }

const t = await capture("wss://stream-cloud.tokocrypto.site/stream", (ws) => ws.send(JSON.stringify({ method: "SUBSCRIBE", params: ["usdtidr@depth5"], id: 1 })), "tokocrypto-ws");
check("tokocrypto WS: connected", t.opened);
check("tokocrypto WS: depth message received", t.messages.some((m) => m.raw?.includes('"bids"')));

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed. Send the folder ${out} back for fixture review.`);
process.exit(failed ? 1 : 0);
