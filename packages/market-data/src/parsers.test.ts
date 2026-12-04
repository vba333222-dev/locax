import { describe, expect, it } from "vitest";
import { parseIndodaxMessage, parseIndodaxPairs, parseIndodaxTicker } from "./adapters/indodax.js";
import { parseTokocryptoDepth, parseTokocryptoSymbols } from "./adapters/tokocrypto.js";
import { bestAsk, bestBid, toPrice } from "./decimal.js";

/**
 * Fixtures below follow the examples printed in the official docs (Indodax Marketdata-websocket.md / Public-RestAPI.md,
 * Tokocrypto apidocs). They are doc-derived, not captured live.
 */
describe("Indodax WebSocket messages", () => {
  it("parses the documented order-book envelope and picks best bid (highest) and best ask (lowest)", () => {
    const raw = JSON.stringify({
      result: {
        channel: "market:order-book-usdtidr",
        data: {
          data: {
            pair: "usdtidr",
            ask: [
              { btc_volume: "0.11", idr_volume: "35251984", price: "16507" },
              { btc_volume: "0.20", idr_volume: "1", price: "16505" },
            ],
            bid: [
              { btc_volume: "0.61", idr_volume: "196220798", price: "16499" },
              { btc_volume: "0.30", idr_volume: "1", price: "16500" },
            ],
          },
          offset: 67409,
        },
      },
    });
    expect(parseIndodaxMessage(raw)).toEqual({ kind: "orderbook", bid: "16500", ask: "16505", pair: "usdtidr", offset: 67409 });
  });

  it("returns null for a side that is empty instead of inventing a price", () => {
    const raw = JSON.stringify({ result: { channel: "market:order-book-usdtidr", data: { data: { pair: "usdtidr", ask: [], bid: [{ price: "16500" }] }, offset: 1 } } });
    expect(parseIndodaxMessage(raw)).toMatchObject({ kind: "orderbook", bid: "16500", ask: null });
  });

  it("parses the documented chart tick row [timestamp, id, price, volume] as the last price", () => {
    const raw = JSON.stringify({ result: { channel: "chart:tick-usdtidr", data: { data: [[1632717721, 4087327, 14340, "1063.73019525"]], offset: 266983 } } });
    expect(parseIndodaxMessage(raw)).toEqual({ kind: "tick", last: "14340" });
  });

  it("recognises request responses (auth, subscribe, pong) by id", () => {
    expect(parseIndodaxMessage('{"id":1,"result":{"client":"c","version":"2.8.6","expires":true,"ttl":1}}')).toMatchObject({ kind: "response", id: 1, ok: true });
    expect(parseIndodaxMessage('{"id":2,"result":{"recoverable":true,"epoch":"1","offset":5}}')).toMatchObject({ kind: "response", id: 2, ok: true });
    expect(parseIndodaxMessage('{"id":3}')).toMatchObject({ kind: "response", id: 3, ok: true });
    expect(parseIndodaxMessage('{"id":1,"error":{"code":100,"message":"x"}}')).toMatchObject({ kind: "response", id: 1, ok: false });
  });

  it.each(["not json", "[]", "null", '{"result":{"channel":"market:trade-activity-usdtidr","data":{"data":[],"offset":1}}}', '{"foo":1}'])("ignores %s", (raw) => {
    expect(parseIndodaxMessage(raw).kind).toBe("other");
  });

  it("rejects garbage prices (zero, negative, exponent, text)", () => {
    const mk = (price: unknown) => JSON.stringify({ result: { channel: "market:order-book-usdtidr", data: { data: { pair: "usdtidr", ask: [{ price }], bid: [{ price }] }, offset: 1 } } });
    for (const bad of ["0", "-5", "1e3", "abc", "", null]) expect(parseIndodaxMessage(mk(bad))).toMatchObject({ bid: null, ask: null });
  });
});

describe("Indodax REST", () => {
  it("maps ticker buy to bid and sell to ask", () => {
    expect(parseIndodaxTicker({ ticker: { high: "523", low: "505", last: "511", buy: "511", sell: "512", server_time: 1571207668 } })).toEqual({ bid: "511", ask: "512", last: "511" });
  });
  it("returns null for an unusable ticker", () => {
    expect(parseIndodaxTicker({})).toBeNull();
    expect(parseIndodaxTicker({ ticker: { buy: "0", sell: "x", last: "" } })).toBeNull();
  });
  it("checks the pair list: ok, missing, maintenance, unknown shape", () => {
    expect(parseIndodaxPairs([{ id: "usdtidr", is_maintenance: 0 }], "usdtidr")).toEqual({ kind: "ok" });
    expect(parseIndodaxPairs([{ id: "usdtidr", is_maintenance: 1 }], "usdtidr")).toEqual({ kind: "maintenance" });
    expect(parseIndodaxPairs([{ id: "btcidr", is_maintenance: 0 }], "usdtidr")).toEqual({ kind: "missing" });
    expect(parseIndodaxPairs({ error: 1 }, "usdtidr").kind).toBe("unknown");
  });
});

describe("Tokocrypto depth", () => {
  const book = { lastUpdateId: 160, bids: [["16498", "10"], ["16499", "5"]], asks: [["16503", "100"], ["16502", "1"]] };
  it("parses a raw partial-depth stream payload", () => {
    expect(parseTokocryptoDepth(book)).toEqual({ bid: "16499", ask: "16502" });
  });
  it("parses the REST envelope {code,msg,data}", () => {
    expect(parseTokocryptoDepth({ code: 0, msg: "success", data: book, timestamp: 1 })).toEqual({ bid: "16499", ask: "16502" });
  });
  it("parses a combined-stream wrapper {stream,data}", () => {
    expect(parseTokocryptoDepth({ stream: "usdtidr@depth5", data: book })).toEqual({ bid: "16499", ask: "16502" });
  });
  it("ignores subscribe acks and junk", () => {
    expect(parseTokocryptoDepth({ result: null, id: 1 })).toBeNull();
    expect(parseTokocryptoDepth("x")).toBeNull();
    expect(parseTokocryptoDepth({ bids: [], asks: [] })).toBeNull();
  });
});

describe("Tokocrypto symbols", () => {
  const listed = { code: 0, data: { list: [{ symbol: "ADA_IDR", spotTradingEnable: 1 }, { symbol: "USDT_IDR", type: 1, spotTradingEnable: 1 }] } };
  it("finds USDT_IDR and checks spot trading", () => {
    expect(parseTokocryptoSymbols(listed, "USDT_IDR")).toEqual({ kind: "ok" });
    expect(parseTokocryptoSymbols({ list: [{ symbol: "USDT_IDR", spotTradingEnable: 0 }] }, "USDT_IDR")).toEqual({ kind: "maintenance" });
    expect(parseTokocryptoSymbols({ list: [{ symbol: "ADA_IDR", spotTradingEnable: 1 }] }, "USDT_IDR")).toEqual({ kind: "missing" });
    expect(parseTokocryptoSymbols({ nothing: true }, "USDT_IDR").kind).toBe("unknown");
  });
});

describe("decimal helpers", () => {
  it("toPrice accepts only plain positive decimals", () => {
    expect(toPrice("16500.50")).toBe("16500.5");
    expect(toPrice(16500)).toBe("16500");
    for (const bad of ["1e3", "-1", "0", "NaN", "", " ", "1,000", null, undefined, Infinity, {}]) expect(toPrice(bad)).toBeNull();
  });
  it("best bid/ask handle ties, mixed types and empty lists", () => {
    expect(bestBid([["1"], [2], ["3"]], (l) => (l as unknown[])[0])).toBe("3");
    expect(bestAsk([["1"], [2], ["3"]], (l) => (l as unknown[])[0])).toBe("1");
    expect(bestBid([], () => 1)).toBeNull();
  });
});
