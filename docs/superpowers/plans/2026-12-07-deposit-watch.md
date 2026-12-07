# Deposit Watch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every incoming USDT transfer to a LocaX deposit address is recorded automatically from the chain and shown in the admin as a notification; an operator only confirms which order it belongs to (or dismisses it). No deposit data is ever typed by hand.

**Architecture:** The market-worker gains a deposit watcher that polls TronGrid (TRC-20) and a BSC JSON-RPC node (BEP-20) every 30 s and stores transfers in a new `incoming_transfers` table (`@locax/db`). All chain access lives in the worker; the web admin reads the table, confirms through `recordTransferDeposit` (which calls the existing `recordDeposit` with the chain's tx hash, amount and block time), and asks the worker (`POST /v1/deposits/lookup`, bearer `MARKET_WORKER_TOKEN`) to fetch a transaction a person points at. The manual typed deposit form is removed.

**Tech Stack:** TypeScript, Drizzle + PostgreSQL (tests on PGlite via `createTestDb`), Node 20 `fetch`, Next.js App Router (server components, server actions, one route handler, one client component), Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-07-deposit-watch-design.md` (the "Safety" section already shipped in `c2edb72`: `canonicalTxHash`, `recordDeposit(... receivedAt)`, `EXPIRY_GRACE_MS`, `cancelByCustomer`).

## Global Constraints

- Owner's rule: **no deposit data is typed by hand.** Tx hash, amount, sender, receiving address and time come from the chain. People confirm, pick from lists, dismiss with a reason, or paste a tx hash for a chain lookup (the hash is only a pointer; the stored data comes from the chain).
- Money is strings / `numeric`; never JS floats. On-chain integers are converted with BigInt string arithmetic.
- `amount_usdt` is the chain value **floored** to 8 decimals (the `recordDeposit` / orders precision); the exact chain value is kept in `raw_value` + `decimals`.
- Tx hashes are stored through `canonicalTxHash` (lowercase, no `0x`). Explorer links re-add `0x` for BEP-20.
- USDT contracts: TRC-20 `TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t` (6 decimals); BEP-20 `0x55d398326f99059fF775485246999027B3197955` (18 decimals). ERC-20 `Transfer` topic0 `0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef`.
- Watched standards: `TRC-20`, `BEP-20` (by `networks.standard`). Anything else is "not supported" and cannot be enabled for orders.
- Watcher: interval `DEPOSIT_WATCH_MS` default `30000`; first-run lookback `DEPOSIT_WATCH_LOOKBACK_H` default `24`; TronGrid key `TRONGRID_API_KEY`; BSC RPC `BSC_RPC_URL` default `https://bsc-rpc.publicnode.com` (*planner's call*, not verified to allow `eth_getLogs`: the ship task checks it on the server); BEP-20 scan window 1 000 blocks, at most 20 windows per tick.
- Confirmations: TRC-20 uses TronGrid `only_confirmed=true` (solidified blocks) as meeting `minConfirmations`; BEP-20 keeps a log when `head - block + 1 >= networks.min_confirmations`.
- Watch set = the distinct `(network, deposit address)` of enabled networks' current address **plus** every order still `PENDING_DEPOSIT` or `EXPIRED` created in the last 7 days (orders keep the address they were created with).
- Monitoring is "down" for a network when its last successful check is older than 5 minutes, or it is in state `no_key` / `error`.
- Admin permissions: view with `orders.read`, act with `orders.write`.
- Expiry: an order does not expire while a `NEW` transfer to its network and deposit address has `block_time` between the order's `created_at` and its `quote_expires_at` (spec "Safety", deferred from the safety plan).

## Review Focus

1. A BEP-20 transfer with more than 8 decimals (e.g. `100.000000000000000001` USDT): stored floored to `100.00000000`, raw kept, recorded without crashing (Task 2 test `floors 18-decimal values to 8 places`).
2. The operator picks an order on another network or another deposit address than the transfer: refused, nothing recorded (Task 1 test `refuses an order on another address`).
3. Two operators confirm the same transfer for two different orders at once: one wins; the transfer ends RECORDED to exactly one order (Task 1 test `a transfer is recorded once`).
4. A watcher tick where TronGrid answers 429/500 or malformed JSON: nothing stored, state `error` with the message, next tick retries; the rate aggregator is untouched (Task 4 test `an API failure marks the network error and stores nothing`).
5. The deposit address was changed in Networks while orders on the old address are still open: the old address is still watched (Task 1 test `watch set keeps the old address of open orders`).

---

### Task 1: `incoming_transfers` data and its rules (`@locax/db`)

**Files:**
- Modify: `packages/db/src/schema.ts` (new tables after `orders`), `packages/db/src/index.ts` (export `./deposits`), `packages/db/src/orders.ts` (`expireDueOrders` hold)
- Create: `packages/db/src/deposits.ts`, `packages/db/src/deposits.test.ts`, migration `packages/db/drizzle/0012_*.sql` via `npm run generate -w packages/db`

**Interfaces:**
- Consumes: `canonicalTxHash`, `recordDeposit(db, ref, { txHash, amountUsdt, actor, rateIdr, receivedAt })`, `OrderError`, `audit(db, actor, action, target, detail)`.
- Produces (all exported from `@locax/db`):
  - table `incomingTransfers`: `id uuid pk default random`, `networkId text fk networks`, `txHash text`, `logIndex integer not null default 0`, `fromAddress text`, `toAddress text`, `amountUsdt numeric(28,8)`, `rawValue text`, `decimals integer`, `blockTime timestamptz`, `blockNumber bigint null`, `status text default 'NEW'` check in (`NEW`,`RECORDED`,`DISMISSED`), `orderId uuid null fk orders`, `handledBy text null`, `handledAt timestamptz null`, `note text null`, `createdAt timestamptz default now`; unique `incoming_tx_unique (network_id, tx_hash, log_index)`; check `incoming_tx_canonical` (same rule as `orders_tx_canonical`); index on `(status, block_time)`.
  - table `depositWatchState`: pk `(network_id, address)`, `state text` check in (`watching`,`no_key`,`error`), `lastOkAt timestamptz null`, `lastError text null`, `scannedToBlock bigint null`, `updatedAt timestamptz`.
  - `type ChainTransfer = { txHash: string; logIndex: number; fromAddress: string; toAddress: string; amountUsdt: string; rawValue: string; decimals: number; blockTime: Date; blockNumber: number | null }`
  - `saveIncomingTransfers(db, networkId: string, items: ChainTransfer[]): Promise<number>` — canonicalises hashes, `on conflict do nothing`, returns rows inserted.
  - `type WatchTarget = { networkId: string; standard: string; address: string; minConfirmations: number }`; `watchTargets(db, now?: Date): Promise<WatchTarget[]>`.
  - `getWatchState(db, networkId, address)`, `setWatchState(db, networkId, address, patch: { state: "watching" | "no_key" | "error"; lastOkAt?: Date; lastError?: string | null; scannedToBlock?: number }): Promise<void>` (upsert), `listWatchStates(db): Promise<Array<{ networkId; address; state; lastOkAt; lastError; updatedAt }>>`, `latestBlockTime(db, networkId, address): Promise<Date | null>`.
  - `listIncomingTransfers(db, opts: { status?: "NEW" | "RECORDED" | "DISMISSED"; limit?: number }): Promise<IncomingTransfer[]>` (newest `block_time` first), `countNewTransfers(db): Promise<number>`, `getIncomingTransfer(db, id)`.
  - `suggestOrders(db, transfer): Promise<{ matches: OrderPick[]; others: OrderPick[] }>` where `OrderPick = { reference: string; status: OrderStatus; usdtToSend: string; createdAt: Date; customerName: string }`. Candidates: same `network_id` and `deposit_address = transfer.toAddress`, status `PENDING_DEPOSIT` or `EXPIRED`, `created_at <= block_time + 60 s` and `created_at >= block_time - 24 h`, newest first, max 20. `matches` = equal amount (same decimal value), `others` = the rest.
  - `recordTransferDeposit(db, transferId: string, reference: string, actor: string, opts?: { rateIdr?: string | null; now?: Date }): Promise<OrderStatus>`.
  - `dismissTransfer(db, transferId: string, actor: string, note: string, now?: Date): Promise<void>`.
  - Errors: `OrderError` codes — `NOT_FOUND`, `CONFLICT` ("already handled"), `INVALID_INPUT` (wrong network/address, empty note).

- [ ] **Step 1: Write the failing tests** in `deposits.test.ts` (reuse the setup pattern of `orders.test.ts`: `createTestDb`, `seed`, enable `trc20` with a valid test address, `createOrder` with `t0 = 2026-12-01T10:00:00Z`, quote to 10:05):

```ts
it("stores a transfer once, however often the chain is re-read", ...)            // save same item twice -> 1 then 0; hash "0xAB.." stored "ab.."
it("suggests the order with the same amount, and lists the rest", ...)           // two orders 1000 and 500 on ADDR; transfer 1000.00000000 at 10:03 -> matches [o1], others [o2]
it("does not suggest orders on another address or network", ...)                 // order on bep20 or created with an older address -> absent
it("records a transfer with the chain time, so a late click keeps the rate", ...)// transfer block 10:03, now 10:10 (order still PENDING thanks to the hold) -> "DEPOSIT_RECEIVED"; transfer RECORDED, orderId set, handledBy "op"; order.depositTxHash === canonical hash
it("refuses an order on another address", ...)                                   // transfer to ADDR, order on bep20 -> INVALID_INPUT; transfer still NEW
it("a transfer is recorded once", ...)                                           // Promise.allSettled record to o1 and o2 -> exactly one fulfilled, the other OrderError CONFLICT; transfer.orderId is the winner's
it("dismiss needs a reason and only works on NEW", ...)                          // note "" -> INVALID_INPUT; note "test deposit by owner" ok -> DISMISSED; dismiss again -> CONFLICT; record after dismiss -> CONFLICT
it("an order does not expire while a NEW transfer in its window waits", ...)     // transfer to ADDR at 10:03; expireDueOrders(10:30) -> 0; dismiss it; expireDueOrders(10:31) -> 1
it("watch set keeps the old address of open orders", ...)                        // order on ADDR, then network address changed to ADDR2 -> targets contain both for trc20; an order older than 7 days or COMPLETED adds nothing
it("watch state upserts and lists", ...)                                         // setWatchState twice -> one row with the latest values
it("the database refuses a non-canonical transfer hash", ...)                    // direct insert "0xAB.." -> error cause matches /incoming_tx_canonical/
```

- [ ] **Step 2: Run, expect FAIL** — `cd packages/db && npx vitest run src/deposits.test.ts` → import errors / missing exports.
- [ ] **Step 3: Implement** the schema, migration (`npm run generate -w packages/db`; no hand edits expected), `deposits.ts`, and the hold in `expireDueOrders` (a `not exists` subquery on `incoming_transfers` with `status = 'NEW'`, same `network_id`, `to_address = orders.deposit_address`, `block_time between orders.created_at and orders.quote_expires_at`). `recordTransferDeposit` runs in `db.transaction`: lock the transfer `for update`, require `NEW` (else `CONFLICT`), load the order and require same `networkId` and `depositAddress === toAddress` (else `INVALID_INPUT`, before any write), call `recordDeposit(tx as Db, reference, { txHash, amountUsdt, actor, rateIdr, receivedAt: blockTime }, now)`, then set `status RECORDED, orderId, handledBy, handledAt`, then `audit(tx, actor, "deposit.record", reference, { transferId, txHash })`. `dismissTransfer` locks, requires `NEW`, requires `note.trim().length >= 3`, sets `DISMISSED`, audits `deposit.dismiss`.
- [ ] **Step 4: Run, expect PASS**, then the whole package: `cd packages/db && npx vitest run` → all green (the existing expiry tests still pass: they have no transfers).
- [ ] **Step 5: Commit** — `feat(db): incoming transfers recorded from the chain, confirmed in one step (migration 0012)`

### Task 2: Chain readers (pure parsing + amounts)

**Files:**
- Create: `apps/market-worker/src/chains/units.ts`, `apps/market-worker/src/chains/tron.ts`, `apps/market-worker/src/chains/bsc.ts`, fixtures `apps/market-worker/src/chains/fixtures/{tron-trc20.json,tron-events.json,bsc-logs.json,bsc-receipt.json}`, test `apps/market-worker/src/chains/chains.test.ts`

**Interfaces:**
- Consumes: `ChainTransfer`, `canonicalTxHash` from `@locax/db`.
- Produces:
  - `unitsToUsdt(raw: string, decimals: number): string` — floor to 8 places, no trailing-zero trimming beyond what `numeric` accepts (`"1000000"`,6 → `"1.00000000"`).
  - `parseTronTransfers(body: unknown, address: string): { items: ChainTransfer[]; next: string | null }` — TronGrid `/v1/accounts/{a}/transactions/trc20` body: uses `data[].transaction_id, from, to, value, block_timestamp, token_info.address, token_info.decimals, type`; keeps only `type === "Transfer"`, `to === address`, `token_info.address === TR7NHq…`; `next` = `meta.fingerprint ?? null`; `logIndex` 0.
  - `parseTronEvents(body: unknown, txid: string, addresses: string[]): ChainTransfer[]` — TronGrid `/v1/transactions/{id}/events` body (`data[].event_name === "Transfer"`, `contract_address`, `result.from/to/value`, `block_timestamp`, `block_number`, `event_index`), only USDT to one of `addresses`. TRON hex addresses in `result` (`41…`/`0x…`) are converted to base58 before comparing (*planner's call*: reuse the base58 logic in `packages/db/src/address.ts` by exporting `tronHexToBase58(hex: string): string` from there, with its own test).
  - `parseBscLogs(logs: unknown, addresses: string[]): Array<Omit<ChainTransfer, "blockTime"> & { blockNumber: number }>` — `eth_getLogs`/receipt log objects: `address` (contract, compare lowercase), `topics[0]` Transfer, `topics[1]`/`topics[2]` = from/to padded to 32 bytes, `data` = value hex, `transactionHash`, `logIndex` hex, `blockNumber` hex; only USDT to one of `addresses` (compare lowercase); `fromAddress`/`toAddress` returned as `0x` + 40 lowercase hex; decimals 18.

- [ ] **Step 1: Write the failing tests** (fixtures hand-written to the documented shapes above; include one USDT transfer to our address, one to another address, one non-USDT token, one `Approval`):

```ts
it("unitsToUsdt converts and floors", () => {
  expect(unitsToUsdt("1000000", 6)).toBe("1.00000000");
  expect(unitsToUsdt("100000000000000000001", 18)).toBe("100.00000000");   // floors 18-decimal values to 8 places
  expect(unitsToUsdt("123456789", 18)).toBe("0.00000000");
  expect(unitsToUsdt("0", 6)).toBe("0.00000000");
});
it("parses TronGrid TRC-20 history: only USDT transfers to us", ...)        // 1 item, amount "12.50000000", txHash canonical, blockTime from ms, next = fingerprint
it("parses TronGrid tx events for a lookup", ...)                          // hex 41… to-address converted, matches our base58 address
it("parses BSC logs: only USDT Transfer to our address", ...)              // 1 item, from/to lowercase 0x…, logIndex number, blockNumber number, amount floored
it("ignores a malformed body instead of throwing", ...)                    // parseTronTransfers({}) -> { items: [], next: null }; parseBscLogs("x") -> []
```

- [ ] **Step 2: Run, expect FAIL** — `cd apps/market-worker && npx vitest run src/chains` → modules missing.
- [ ] **Step 3: Implement** the three files (and `tronHexToBase58` in `packages/db/src/address.ts` with a test in `address.test.ts`: a known pair, e.g. `41a614f803b6fd780986a42c78ec9c7f77e6ded13c` ↔ `TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t`).
- [ ] **Step 4: Run, expect PASS**; `npx vitest run` in `apps/market-worker` and `packages/db` green.
- [ ] **Step 5: Commit** — `feat(worker): read USDT transfers from TronGrid and BSC logs (parsing and exact amounts)`

### Task 3: Chain clients (HTTP) with a fake server in tests

**Files:**
- Modify: `apps/market-worker/src/chains/tron.ts`, `apps/market-worker/src/chains/bsc.ts`
- Test: `apps/market-worker/src/chains/clients.test.ts` (a local `node:http` server returning the Task 2 fixtures)

**Interfaces:**
- Consumes: Task 2 parsers.
- Produces:
  - `type ChainClient = { fetchSince(target: WatchTarget, state: { since: Date; scannedToBlock: number | null }): Promise<{ items: ChainTransfer[]; scannedToBlock: number | null }>; lookup(txHash: string, addresses: string[]): Promise<ChainTransfer[]> }`
  - `tronClient(opts: { apiKey: string; base?: string /* default https://api.trongrid.io */; fetch?: typeof fetch }): ChainClient` — `fetchSince`: `GET /v1/accounts/{address}/transactions/trc20?only_to=true&only_confirmed=true&limit=200&order_by=block_timestamp,asc&contract_address=TR7NHq…&min_timestamp=<since ms>` with header `TRON-PRO-API-KEY`, follows `fingerprint` up to 10 pages; `lookup`: `GET /v1/transactions/{txid}/events?only_confirmed=true`.
  - `bscClient(opts: { rpcUrl: string; fetch?: typeof fetch; windowBlocks?: number /* 1000 */; maxWindows?: number /* 20 */ }): ChainClient` — `eth_blockNumber`; scan `[from, min(from + window - 1, head - minConfirmations + 1)]` with `eth_getLogs` `{ address: USDT, topics: [TRANSFER, null, paddedAddress] }` until caught up or `maxWindows`; `from = scannedToBlock + 1`, or on first run the block ~`lookback` ago estimated as `head - ceil(lookbackMs / 750)`; block time per distinct block via `eth_getBlockByNumber(n, false).timestamp`; returns the new `scannedToBlock`. `lookup`: `eth_getTransactionReceipt` → logs → keep only confirmed (`head - block + 1 >= 15`).
  - Any non-2xx, JSON-RPC `error`, or timeout (10 s, `AbortSignal.timeout`) throws `Error("<chain> <status or rpc message>")`.

- [ ] **Step 1: Write the failing tests**: `tron fetchSince sends the key and follows the fingerprint` (fake server asserts header and returns 2 pages), `bsc fetchSince scans windows only up to confirmed head` (head 1 000 100, minConfirmations 15 → last scanned 1 000 086; returns `scannedToBlock`), `bsc stops after maxWindows and resumes from scannedToBlock`, `a 429 throws with the status`, `rpc error throws with the message`, `lookup returns only confirmed transfers to our addresses`.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run, expect PASS**; worker package green.
- [ ] **Step 5: Commit** — `feat(worker): TronGrid and BSC RPC clients for USDT deposits`

### Task 4: The watcher loop and the lookup endpoint

**Files:**
- Create: `apps/market-worker/src/deposit-watch.ts`, test `apps/market-worker/src/deposit-watch.test.ts`
- Modify: `apps/market-worker/src/config.ts` (env), `apps/market-worker/src/main.ts` (start/stop), `apps/market-worker/src/server.ts` (`POST /v1/deposits/lookup`), `.env.example` (document the three keys)

**Interfaces:**
- Consumes: `watchTargets`, `getWatchState`, `setWatchState`, `latestBlockTime`, `saveIncomingTransfers` (Task 1); `ChainClient` (Task 3).
- Produces:
  - `startDepositWatch(opts: { db: Db; log: Logger; clients: Partial<Record<"TRC-20" | "BEP-20", ChainClient>>; intervalMs: number; lookbackMs: number; now?: () => Date }): { stop(): void; tickOnce(): Promise<void>; lookup(txHash: string): Promise<{ stored: number; found: number }> }`
  - Tick: for each `watchTargets` entry — standard without a client → `setWatchState(no_key)` (once-per-change warning in the log); otherwise `since = max(latestBlockTime - 10 min, now - lookback)`, call `fetchSince`, `saveIncomingTransfers`, `setWatchState({ state: "watching", lastOkAt: now, lastError: null, scannedToBlock })`; on error `setWatchState({ state: "error", lastError: message })` and continue with the next target. Ticks never overlap (skip if the previous is running).
  - `lookup(txHash)`: canonicalise; try each client with all watched addresses of its standard; save what it finds.
  - HTTP: `POST /v1/deposits/lookup` with `Authorization: Bearer <MARKET_WORKER_TOKEN>` and JSON `{ "txHash": string }` → `200 { stored, found }`; `400` bad body; `401` bad token; `404` when the watcher is not running.
  - Config: `TRONGRID_API_KEY` optional, `BSC_RPC_URL` default `https://bsc-rpc.publicnode.com`, `DEPOSIT_WATCH_MS` int default 30000 (min 5000), `DEPOSIT_WATCH_LOOKBACK_H` int default 24 (1–168). The TRC-20 client exists only with a key.

- [ ] **Step 1: Write the failing tests** (PGlite db + fake `ChainClient` objects, no network):
  `stores what the client returns and marks the network watching`, `an API failure marks the network error and stores nothing` (client throws `Error("tron 429")` → state `error`, lastError `tron 429`, 0 rows; the BEP-20 target in the same tick still succeeds), `no TronGrid key marks TRC-20 no_key`, `the second tick asks from the newest stored transfer minus 10 minutes`, `lookup stores a found transfer once`, `lookup endpoint needs the token` (401 without, 200 with).
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement**; in `main.ts` start it only when `DATABASE_URL` is set, stop it in `shutdown`, log `deposit watch started` with the standards that have a client.
- [ ] **Step 4: Run, expect PASS**; `cd apps/market-worker && npx vitest run && npx tsc --noEmit` and `npm run build -w apps/market-worker` succeed.
- [ ] **Step 5: Commit** — `feat(worker): watch deposit addresses every 30 s and look up a transaction on request`

### Task 5: Admin Deposits page, confirm and dismiss

**Files:**
- Create: `apps/web/src/app/admin/deposits/page.tsx`, `apps/web/src/app/admin/deposits/explorer.ts`, `apps/web/src/app/admin/deposits/explorer.test.ts`
- Modify: `apps/web/src/app/admin/actions.ts` (three actions), `apps/web/src/app/admin/AdminNav.tsx` (icon `deposits`), `apps/web/src/app/admin/layout.tsx` (nav item + badge)

**Interfaces:**
- Consumes: `listIncomingTransfers`, `countNewTransfers`, `suggestOrders`, `recordTransferDeposit`, `dismissTransfer`, `listWatchStates`; `liveRate()` from `@/lib/server/app`; `WORKER_URL` from `@/lib/rate-server`.
- Produces:
  - `explorerTxUrl(standard: string, txHash: string): string | null` — TRC-20 `https://tronscan.org/#/transaction/<hash>`, BEP-20 `https://bscscan.com/tx/0x<hash>`, else `null`.
  - Server actions (FormData): `recordTransferAction` (`transferId`, `reference` — reference comes from a button value or a `<select>` of `suggestOrders(...).others`, never a text input), `dismissTransferAction` (`transferId`, `note` — a reason is the one free-text field allowed: it is not deposit data), `lookupTransferAction` (`txHash`) → `POST {WORKER_URL}/v1/deposits/lookup` with the token; flash `Found and stored N transfer(s).` / `No confirmed USDT transfer to our addresses in that transaction.` / `Deposit monitoring is not reachable.`
  - Page `/admin/deposits` ("Deposits"): monitoring panel (per watch state: network, short address, state, `ago(lastOkAt)`, lastError); "New" list (`status NEW`), each row: amount `money()` + `USDT`, network label, `when(blockTime)`, short from-address, explorer link, then matches → one `Record for LX-…` button each (with "Same amount on N orders: check the customer before choosing." when N > 1); no match → `<select>` of `others` + `Record`; and a `Dismiss` form (reason input). "Recently handled" list (RECORDED/DISMISSED, 30 newest) with order link / note. "Look up a transaction" form at the bottom. Act buttons render only with `orders.write`.
  - Nav: `{ href: "/admin/deposits", label: "Deposits", icon: "deposits", badge: <countNewTransfers> }` placed after Orders.

- [ ] **Step 1: Write the failing test** `explorer.test.ts`: both URLs, unknown standard → `null`.
- [ ] **Step 2: Run, expect FAIL**; **Step 3: implement** explorer + page + actions + nav; actions revalidate `/admin/deposits` and redirect with `flash`, mapping `OrderError` like `orderErr` does.
- [ ] **Step 4: Run** `cd apps/web && npx vitest run && npx tsc --noEmit -p .` → green.
- [ ] **Step 5: Commit** — `feat(admin): Deposits page: transfers from the chain, confirmed or dismissed in one step`

### Task 6: Live notification, banners, order page, manual form removed, networks guard

**Files:**
- Create: `apps/web/src/app/api/admin/deposits/count/route.ts`, `apps/web/src/app/admin/DepositPulse.tsx`, `apps/web/src/app/admin/deposits/monitoring.ts`, `apps/web/src/app/admin/deposits/monitoring.test.ts`
- Modify: `apps/web/src/app/admin/layout.tsx`, `apps/web/src/app/admin/page.tsx` (banner), `apps/web/src/app/admin/orders/[reference]/page.tsx` (replace the manual deposit form), `apps/web/src/app/admin/actions.ts` (delete `depositAction`; guard in `saveNetworkAction`), `apps/web/src/app/admin/networks/page.tsx` (note), `apps/web/e2e/live/admin.spec.ts` (if it uses the removed form)

**Interfaces:**
- Consumes: Task 1 and Task 5 functions.
- Produces:
  - `monitoringDown(states: Array<{ networkId: string; state: string; lastOkAt: Date | null }>, enabledNetworkIds: string[], now: Date): { down: boolean; since: Date | null; networks: string[] }` — down when an enabled network has no state, a `no_key`/`error` state, or `lastOkAt` older than 5 min; `since` = oldest `lastOkAt` among the down ones.
  - `GET /api/admin/deposits/count` → `401` without an admin session (`currentAdmin()`), else `200 { new: number, down: boolean }`, `cache-control: no-store`.
  - `<DepositPulse initial={n} />` (client, in the layout when signed in): polls the route every 20 s; when `new` rises, `router.refresh()`; sets `document.title` to `(${n}) ${base}` when `n > 0`; stops polling while `document.hidden`.
  - Layout: red banner on every admin page when `monitoringDown(...).down`: `Deposit monitoring stopped since <when(since)> for <networks>. New USDT may not appear here.` Dashboard: banner `N new USDT deposit(s) waiting` linking to `/admin/deposits` when N > 0.
  - Order page: the manual form (tx hash + amount inputs, `depositAction`) is removed. In its place, for `PENDING_DEPOSIT`/`EXPIRED` orders: the NEW transfers whose `suggestOrders` include this order, each with the same `recordTransferAction` button, plus a link "All deposits".
  - `saveNetworkAction`: enabling a network whose standard is not `TRC-20`/`BEP-20` → flash `Deposits on <standard> are not monitored, so it cannot take orders.`

- [ ] **Step 1: Write the failing tests** `monitoring.test.ts`: `fresh watching network is up`, `stale lastOkAt (6 min) is down with since`, `no_key is down`, `an enabled network with no state yet is down`, `a disabled network does not count`.
- [ ] **Step 2: Run, expect FAIL**; **Step 3: implement** everything above.
- [ ] **Step 4: Run** web vitest + `tsc`; `grep -rn "depositAction\|name=\"txHash\"" apps/web/src` → no matches except the lookup form's `txHash`.
- [ ] **Step 5: Commit** — `feat(admin): live deposit notifications; the typed deposit form is gone`

### Task 7: Verify and ship

- [ ] **Step 1:** `npm test --workspaces --if-present` green; `cd apps/web && npx next build && npx playwright test` → no new failures (report any by name).
- [ ] **Step 2 (owner, on the server):** check the BSC RPC allows logs: `curl -s -X POST https://bsc-rpc.publicnode.com -H 'content-type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"eth_blockNumber","params":[]}'` then the same with `eth_getLogs` over 1 000 blocks for the USDT contract. Expected: a `result`, not an `error`. If refused, set `BSC_RPC_URL` to a provider that allows it.
- [ ] **Step 3 (owner):** add `TRONGRID_API_KEY=<key>` (and `BSC_RPC_URL` if changed) to the env file the `locax-worker` unit reads (`systemctl cat locax-worker` shows its `EnvironmentFile`), then `bash deploy/server/deploy.sh` (migration 0012), `git push origin master:main`.
- [ ] **Step 4:** live admin: `/admin/deposits` shows every enabled network `watching` with a recent check; no red banner; send a small real USDT test deposit (owner) and see it appear within ~1 minute with its order suggested.
