# Deposit watch: tell the admin when USDT arrives

## Intent
Operators learn about a customer's USDT deposit only by checking the wallet themselves, then typing the tx hash and
amount into the order page (`recordDeposit`, manual "until chain monitoring exists"). Deposits get noticed late.
Goal: every incoming USDT transfer to a LocaX deposit address is **recorded automatically** and **shown in the admin
as a notification**, with the likely order suggested so the operator confirms it in one click.

## Owner's rule (2026-12-07)
**No deposit data is ever typed by hand.** Tx hash, amount, sender, receiving address and time always come from the
chain. People only *confirm* (which order a transfer belongs to, dismiss, approve). This removes input errors.

## Goals
- Watch each enabled network's `depositAddress` for incoming USDT and store every transfer (chain facts only).
- Notify in the admin: a "Deposits" nav badge (count of unhandled transfers) and a dashboard banner; open admin
  pages pick up new transfers without a manual reload.
- Suggest the matching order(s); one click records the deposit through the existing `recordDeposit` (same rules:
  late -> requote, amount mismatch -> note, tx hash unique).

## Non-goals
- No automatic crediting of an order (approach B). An order changes status only when an operator clicks.
- No Telegram / push notifications. (Email to the owner was added on 2026-12-17: `packages/db/src/owner-notify.ts`. Since then the admin lists only transfers with a LocaX order in the day before them; all are still stored.) No outgoing-transfer tracking. No per-order deposit addresses.
- Networks other than TRC-20 and BEP-20 are not watched in this version (shown as "not monitored").

## Anti-goals (failure even if it "works")
- A transfer credited to the wrong order.
- A transfer silently missed or stored twice.
- The watcher taking down rate serving in the market-worker (it must fail soft and log).
- Flooding the inbox with the address's whole history on first start.

## Approaches
- **A (picked):** record every transfer automatically, suggest matches, operator confirms in one click. No wrong credit,
  nothing missed; costs one click per order.
- B: like A, but auto-credit when exactly one order matches. Rejected for now: one shared address per network, so two
  customers sending the same amount can be swapped. Can be layered on A later.
- C: notification only (Telegram), no table. Rejected: does not "record automatically".

## Safety: TXID idempotency and the rate lock (must ship first)
Found on 2026-12-07 with failing tests against the current `recordDeposit`:
1. **TXID not canonical.** `orders.deposit_tx_hash` is unique, but the same transaction typed as `ABC…`/`abc…`, or a BSC
   hash with and without `0x`, counts as two different hashes, so one transfer can be recorded to two orders.
2. **Rate lock judged by the click, not by the chain.** Lateness is `now` (when the operator clicks) vs `quote_expires_at`,
   and every admin dashboard visit runs `expireDueOrders`. A customer who paid on time but was recorded after expiry is
   forced into a requote.

Fixes (tests first, each reproduced above):
- **Canonical TXID** `canonicalTxHash(h)`: trim, lowercase, strip a leading `0x`. Used by `recordDeposit` and by
  `incoming_transfers`; explorers get `0x` re-added for BSC on display. Migration normalises existing
  `orders.deposit_tx_hash` (aborts if two rows collide, after a pre-check on production) and adds a check constraint so the
  database itself refuses a non-canonical hash. Concurrent clicks on the same transfer: the transfer row is locked
  `FOR UPDATE` and must still be `NEW`; the unique index is the last line of defence.
- **Chain time decides lateness.** `recordDeposit` takes an optional `receivedAt`; when the deposit comes from a watched
  transfer it is the transfer's `block_time`, so a late click never costs the customer their rate. Manual entry without
  a watched transfer keeps today's rule (click time).
- **No expiry while a payment may be pending.** `expireDueOrders` skips a PENDING_DEPOSIT order while a `NEW` transfer to
  its network and deposit address arrived inside its quote window (any amount, since the address is shared). Once that
  transfer is recorded or dismissed, the order expires on the next sweep as usual. The sweep also waits a grace of
  3 minutes past `quote_expires_at` (env `EXPIRY_GRACE_S`) so the watcher (30 s + confirmations) has seen any on-time payment.
- If an order is nevertheless EXPIRED when an on-time transfer is recorded (watcher down for longer than the grace), it
  goes to REQUOTE_REQUIRED as today, with the history note "paid on time per chain at …", so the operator can honour the
  old rate by hand. Reviving an expired order (re-taking released promo and balance) is out of scope.

## Design

### Data: `incoming_transfers` (packages/db, new migration)
| column | notes |
|---|---|
| id | uuid pk |
| network_id | fk networks.id |
| tx_hash | text; **unique (network_id, tx_hash, log_index)**. *Builder's call:* a tx carrying two transfers to us is stored twice but only one can be recorded to an order (orders.deposit_tx_hash is unique); the other is dismissed with a note. Rare enough. |
| log_index | integer, 0 for TRC-20 |
| from_address, to_address | text |
| amount_usdt | numeric(28,8), string in JS |
| block_time | timestamptz (chain time) |
| status | `NEW` \| `RECORDED` \| `DISMISSED` (check constraint) |
| order_id | nullable fk orders.id, set when recorded |
| handled_by, handled_at, note | who recorded/dismissed, when, why |
| created_at | when LocaX saw it |

db functions (with tests): `saveIncomingTransfers` (insert, on conflict do nothing, returns new count),
`listIncomingTransfers({ status })`, `countNewTransfers`, `suggestOrders(transfer)` (PENDING_DEPOSIT or EXPIRED orders on
the same network, same `deposit_address`, `usdt_to_send` equal to the amount, created before the transfer's block_time
plus a small skew; newest first), `recordTransferDeposit(transferId, reference, actor)` (calls `recordDeposit` with the
transfer's tx hash and amount, then marks RECORDED with order_id, in one transaction), `dismissTransfer(id, actor, note)`.
Both handled actions write an audit entry.

### Watcher: `apps/market-worker/src/deposit-watch.ts`
- Runs only when `DATABASE_URL` is set; every 30 s (env `DEPOSIT_WATCH_MS`). Reads enabled networks with an address.
- **One reader for both chains (revised 2026-12-07):** TRON and BSC both expose an Ethereum-style JSON-RPC, so both are
  read with `eth_getLogs` (USDT contract, topic0 = `Transfer`, topic2 = the deposit address as 32-byte hex) in block
  windows, `eth_blockNumber` for confirmations (`head - block + 1 >= network.minConfirmations`), block time from each
  log's `blockTimestamp`, and `eth_getTransactionReceipt` for the lookup. TRON addresses are converted base58 ↔ 20-byte hex.
- **Free, no sign-up, no wallet:** default endpoints are the public `https://tron-rpc.publicnode.com/jsonrpc` and
  `https://bsc-rpc.publicnode.com`, configurable as comma-separated fallback lists `TRON_RPC_URLS` / `BSC_RPC_URLS`.
  Verified keyless on 2026-12-07: `eth_blockNumber`, `eth_getLogs` over 5 000 blocks with a to-address filter, and
  `eth_getTransactionReceipt` (logs carry `blockTimestamp`) on both. TronGrid's keyless JSON-RPC failed on 1 000+ block
  ranges, so it is not the default. Only public deposit addresses are read: no key, seed phrase or wallet access is ever
  needed or stored.
- Network → chain by `networks.standard` (`TRC-20`, `BEP-20`); anything else is skipped.
- Cursor: the last scanned block per (network, address), kept in `deposit_watch_state`, re-read with overlap; the unique key
  makes re-reads harmless. **First run looks back 24 h only** (env `DEPOSIT_WATCH_LOOKBACK_H`).
- Amounts are parsed as decimal strings (no floats). If every endpoint of a chain fails, that chain is marked `error` and retried next tick. Errors are
  logged and retried next tick; they never touch the aggregator.
- Parsing of each API's JSON lives in pure functions tested against recorded fixtures.

### Admin
- New page `/admin/deposits` (orders.read to view, orders.write to act): list of NEW transfers first, then recent
  handled ones. Each row: amount, network, time, from-address, tx link to the explorer, and the suggestion:
  - one match → "Record for LX-…" button;
  - several → one button per order, with "same amount: check the customer";
  - none → pick the order from a list (PENDING_DEPOSIT or EXPIRED orders on that network and address, newest first;
    no typing), or "Dismiss" with a reason.
- Nav item "Deposits" with badge = count of NEW. Dashboard banner when NEW > 0 ("2 new USDT deposits").
- Live: a small client component in the admin layout polls `GET /admin/deposits/count` (under `/admin` because the admin session cookie has `path=/admin`) (admin session, 20 s); when
  the count rises it calls `router.refresh()` and prefixes the tab title with `(n)`. No sound.
- Order page: when a NEW transfer suggests this order, show it with the one-click confirm button.
- **The manual "Record deposit" form (typed tx hash + amount) is removed** when the watcher ships. Until then it stays,
  as today, so deposits are not blocked in between.
- **Missed transfer fallback, still no typed data:** "Look up a transaction": the operator pastes a tx hash; the system
  fetches it from the chain and stores it as a normal incoming transfer only if it is a confirmed USDT transfer to one of
  our deposit addresses. Amount and time come from the chain; a wrong hash simply finds nothing.
- **Reopen:** a DISMISSED transfer can be reopened (back to NEW) with a required reason, audited as `deposit.reopen`, so a
  payment dismissed by mistake is never stranded now that the typed form is gone.
- **Scan overlap:** each scan re-reads about 5 minutes of blocks (TRON 100, BSC 400) before the stored cursor, so a lagging
  node cannot make blocks count as scanned; the cursor never moves backwards.
- **Monitoring down:** red banner on every admin page ("Deposit monitoring stopped since …") when a watched network has
  had no successful check for 5 minutes.
- *Builder's call:* a network can be enabled for orders only if it is watched (TRC-20, BEP-20); the Networks page says why.
- Monitoring status per network on the Deposits page (watching / error / not supported, last successful check).

## Constraints
- Money as strings/`numeric`; never JS floats. Existing order rules stay in `recordDeposit`.
- Worker and web deploy together through `deploy/server/deploy.sh`; the new env keys are a server change the owner sets.

## Needs the owner
- Nothing to sign up for. One small real USDT test deposit after release, to see it appear.

## Left to the builder
- Exact UI copy and layout within the admin's existing `_ui` components.
- Where the last-check timestamp is kept (a `settings` row or the worker status endpoint).
- Explorer URL per network.
