# Exchange API Verification (Phase 1)

Date checked: 2026-11-30. Method: official docs fetched via web tools. The build sandbox
cannot reach exchange hosts (proxy returns 403), so **no live connection has been tested**.
Every item marked "VERIFY LIVE" must be confirmed from a machine with network access
before the adapter is called complete.

## Indodax

Source: https://github.com/btcid/indodax-official-api-docs (`Public-RestAPI.md`, `Marketdata-websocket.md`)

| Question | Finding | Status |
|---|---|---|
| USDT/IDR market exists? | Pair id format is lowercase concatenated (`btcidr`), ticker_id uses underscore (`btc_idr`). The WS doc lists `chart:tick-usdtidr` as an example and says the `market:summary-24h` feed includes a `usdtidr` row. `Public-RestAPI.md` does not list it explicitly. | Likely yes. VERIFY LIVE via `GET https://indodax.com/api/pairs` (look for id `usdtidr`, check `is_maintenance`). |
| Public WebSocket? | Yes: `wss://ws3.indodax.com/ws/` (docs also show `wss://indodax.com/ws/`). | Documented |
| Auth required? | A static public token is sent in the first message `{"params":{"token":"<static token from docs>"},"id":1}`. It is a published shared token, not a private credential. No API key and no trading permission needed. Keep it in env config, not hard-coded. | Documented |
| Order book channel? | `market:order-book-<pair>` -> `market:order-book-usdtidr` (derived from the pattern; the docs do not spell out the USDT example). Payload has `pair`, `ask[]`, `bid[]` (each with `price`, volume fields) and an `offset`. | VERIFY LIVE (exact payload shape) |
| Last trade / ticker | `chart:tick-usdtidr`, `market:trade-activity-usdtidr`, `market:summary-24h`. No dedicated ticker channel. | Documented / VERIFY LIVE |
| Heartbeat | Client-initiated ping: `method: 7`. No automatic interval documented, so the adapter must run its own ping timer and treat silence as stale. | Documented |
| Recovery | Resubscribe with `recover: true` and last `offset`. Disconnects during internal rebalancing are expected. | Documented |
| REST fallback | `GET /api/ticker/usdtidr` (`buy`, `sell`, `last`), `GET /api/depth/usdtidr` (`buy`/`sell` arrays of `[price, amount]`). No key needed. | Documented |
| Rate limit | Public REST: 180 requests/minute. | Documented |

Note on field naming: in the Indodax ticker, `buy` is the best **bid** and `sell` is the best **ask**
(exchange-side naming). The adapter must map these explicitly and have a unit test for it.

## Tokocrypto

Source: https://www.tokocrypto.com/apidocs/ and `GET https://www.tokocrypto.com/open/v1/common/symbols`

| Question | Finding | Status |
|---|---|---|
| USDT/IDR market exists? | **Yes.** Symbol `USDT_IDR`, symbol type 1, spot trading enabled, base USDT, quote IDR. PRICE_FILTER min 13531 / max 20297, tick 1 IDR. | Verified in symbols listing (2026-11-30) |
| Public WebSocket? | Yes. Type 1: `wss://stream-cloud.tokocrypto.site/stream` (raw `/ws/<stream>`, combined `/stream?streams=`). Docs say the underscore is removed and the symbol is lowercase for type 1 streams, i.e. `usdtidr`. | Documented. VERIFY LIVE exact stream name. |
| Order book data? | REST `GET https://www.tokocrypto.site/api/v3/depth` (type 1). Partial/diff depth streams exist (`<symbol>@depth...`). No book-ticker stream documented. | Documented |
| Auth for market data? | None for public market data. | Documented |
| Rate limits | Per IP, weight-based. 429 = back off, 418 = IP ban (2 min to 3 days). `Retry-After` header. WebSocket does not count against request limit. Depth weight not stated. | Documented. Adapter must honour 429/418. |

Design implication: best bid/ask is derived from the top of the depth stream/snapshot,
since no book-ticker stream is documented.

## Decisions

1. Both exchanges appear to support the pair. Adapters are built per the docs, and each performs a startup
   "market exists" check (Indodax `/api/pairs`, Tokocrypto `/open/v1/common/symbols`) and refuses to run
   if the pair is missing or in maintenance.
2. Symbols, hosts and the Indodax static token live in config, not code, so a doc change does not need a deploy.
3. Phase 4 includes a `scripts/probe-exchanges` tool the operator runs from a networked machine to
   record live payload samples, which become the test fixtures. Until that is done, adapter status is "implemented, not verified live".

---

## Phase 4 update: payload shapes implemented

Status: **implemented from official docs, tested against local mock servers, NOT verified against the live exchanges.**
The build sandbox cannot reach either exchange (proxy returns 403). Run `npm run probe` (see `scripts/probe-exchanges.mjs`)
from a normally networked machine with `INDODAX_WS_TOKEN` set; it writes real payload samples to `probe-output/` and prints PASS/FAIL.
Until that passes, treat both adapters as "implemented, unverified live".

### Indodax
- WS `wss://ws3.indodax.com/ws/`. Auth message `{"params":{"token":"<public token>"},"id":1}`; the token comes from env (`INDODAX_WS_TOKEN`), not code.
- Subscribe `{"method":1,"params":{"channel":"market:order-book-usdtidr"},"id":n}` and `chart:tick-usdtidr`.
- Order book: `result.channel` + `result.data.data = {pair, ask[], bid[]}` with rows `{price, btc_volume, idr_volume}`. Best bid = highest price, best ask = lowest (we do not assume the array order).
- Chart tick rows `[timestamp, id, price, volume]` give the last price.
- Ping `{"method":7,"id":n}`.
- REST: `/api/pairs` (check `usdtidr` listed and `is_maintenance`), `/api/ticker/usdtidr` (`buy`=bid, `sell`=ask), `/api/depth/usdtidr`. 180 req/min.
- Open: the `usdtidr` pair id is assumed from the docs naming pattern and is confirmed only by the probe.

### Tokocrypto
- Symbol `USDT_IDR` (type 1) was seen in the official symbols listing; REST/stream symbol is `USDTIDR` / `usdtidr`.
- WS `wss://stream-cloud.tokocrypto.site/stream`, `{"method":"SUBSCRIBE","params":["usdtidr@depth5"],"id":1}`. No best-bid/ask ticker stream is documented, so best prices come from the top of a 5-level depth.
- Parser accepts raw, `{data}`-wrapped and combined-stream payloads (`{stream,data}`) because the docs examples differ; the probe shows which one is real.
- REST `/api/v3/depth?symbol=USDTIDR&limit=5`; symbols check at `/open/v1/common/symbols` (`spotTradingEnable`).
- Connections are dropped by the server after 24 h, so the adapter reconnects proactively at 23 h. HTTP 429 pauses polling; 418 (IP ban) pauses long.
