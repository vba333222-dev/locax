# Deposit safety (TXID idempotency + rate lock) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One blockchain transaction can never be recorded to two orders, and a customer who paid before the quote expired keeps the locked rate even when the operator records the deposit late.

**Architecture:** All rules live in `packages/db/src/orders.ts` (`recordDeposit`, `expireDueOrders`) and are enforced again by the database (migration 0011). The admin manual-deposit form gains an optional "transfer time" so the manual flow benefits now; the deposit watcher (separate plan) will pass the chain time automatically.

**Tech Stack:** TypeScript, Drizzle ORM + PostgreSQL (tests via `createTestDb` in `packages/db/src/testing.ts`), Next.js server actions, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-07-deposit-watch-design.md`, section "Safety: TXID idempotency and the rate lock".

## Global Constraints

- Canonical TXID = trimmed, lowercase, leading `0x`/`0X` removed. Stored and compared only in that form.
- Lateness: a deposit is on time when `receivedAt <= quote_expires_at` (equal counts as on time). Without `receivedAt`, the click time is used, as today.
- Expiry grace: `expireDueOrders` expires an order only when `quote_expires_at < now - 3 minutes`. *Planner's call:* a constant `EXPIRY_GRACE_MS = 180_000`, not the env var the spec mentions (no one needs to tune it yet).
- An EXPIRED order is never revived: an on-time deposit on it goes to `REQUOTE_REQUIRED` with the note `paid on time per chain at <ISO time>`.
- Money stays strings / `numeric`. No floats.
- *Planner's call:* the spec's "hold expiry while a NEW incoming transfer exists" needs the `incoming_transfers` table and moves to the deposit-watch plan; the grace covers the gap until then.

## Review Focus

1. A hash pasted with spaces or a trailing newline from an explorer: must canonicalise and match the same transfer (Task 1 test `canonicalises whitespace`).
2. Two operators recording the same tx at the same moment for two orders: exactly one succeeds, the other gets `CONFLICT` (Task 1 test `concurrent record of one tx`).
3. `receivedAt` exactly equal to `quote_expires_at`: on time (Task 3 test `boundary is on time`).
4. Customer pays during the grace window, after the quote expired: still late by chain time → `REQUOTE_REQUIRED`, never the old price (Task 3 test `paid inside grace but after expiry is late`).
5. The admin leaves the transfer-time field empty: behaves exactly as today (Task 5 test `empty is null`).

---

### Task 1: Canonical TXID in `recordDeposit`

**Files:**
- Modify: `packages/db/src/orders.ts` (near `recordDeposit`, ~line 343)
- Test: `packages/db/src/orders.test.ts` (inside the existing deposit `describe`)

**Interfaces:**
- Produces: `export function canonicalTxHash(raw: string): string` (exported from `@locax/db` via `orders.ts`). Used by Task 2's migration reasoning and by the deposit-watch plan.

- [ ] **Step 1: Write the failing tests**

```ts
it("canonicalTxHash lowercases, trims and drops 0x", () => {
  expect(canonicalTxHash("  0xABcd12\n")).toBe("abcd12");
  expect(canonicalTxHash("0XFF")).toBe("ff");
  expect(canonicalTxHash("ab".repeat(32))).toBe("ab".repeat(32));
});
it("the same tx in another letter case is a CONFLICT", async () => {
  const o1 = await createOrder(db, deps(), input); const o2 = await createOrder(db, deps(), input);
  const h = "ab".repeat(32);
  await recordDeposit(db, o1.reference, { txHash: h, amountUsdt: "1000", actor: "op" }, new Date("2026-12-01T10:01:00Z"));
  expect(await code(recordDeposit(db, o2.reference, { txHash: h.toUpperCase(), amountUsdt: "1000", actor: "op" }, new Date("2026-12-01T10:01:00Z")))).toBe("CONFLICT");
});
it("the same BSC tx with and without 0x is a CONFLICT, stored without 0x", async () => {
  // o1 records "0x" + h; o2 records h -> CONFLICT; row of o1 has depositTxHash === h
});
it("canonicalises whitespace", async () => {
  // record " " + h + "\n" -> stored as h
});
it("concurrent record of one tx", async () => {
  // Promise.allSettled of recordDeposit(o1, h) and recordDeposit(o2, h.toUpperCase()):
  // exactly one fulfilled, the other rejected with OrderError code "CONFLICT"
});
```

- [ ] **Step 2: Run, expect FAIL** — `cd packages/db && npx vitest run src/orders.test.ts -t "CONFLICT|canonical"` → `canonicalTxHash is not a function` and `expected 'ok' to be 'CONFLICT'`.
- [ ] **Step 3: Implement** `canonicalTxHash` and call it first thing in `recordDeposit` (`p.txHash` → `const txHash = canonicalTxHash(p.txHash)`), then validate the canonical value with the existing regex and use it for the duplicate check and the update. The concurrent case is already covered by the row lock + `orders_deposit_tx_unique`; if it surfaces as a raw unique-violation, the existing catch maps it to `CONFLICT`.
- [ ] **Step 4: Run, expect PASS** — same command, then `npx vitest run` (whole db package) all green.
- [ ] **Step 5: Commit** — `fix(db): one canonical form per deposit tx hash, so case or 0x cannot record a transfer twice`

### Task 2: Database refuses a non-canonical TXID (migration 0011)

**Files:**
- Modify: `packages/db/src/schema.ts` (orders table checks, ~line 188)
- Create: `packages/db/drizzle/0011_*.sql` via `npm run generate -w packages/db`, then hand-edit
- Test: `packages/db/src/orders.test.ts`

**Interfaces:**
- Consumes: `canonicalTxHash` (Task 1) — the constraint mirrors it.

- [ ] **Step 1: Write the failing test**

```ts
it("the database refuses a non-canonical deposit tx hash", async () => {
  const o = await createOrder(db, deps(), input);
  await expect(db.update(orders).set({ depositTxHash: "0xAB" + "c".repeat(62) }).where(eq(orders.reference, o.reference))).rejects.toThrow(/orders_tx_canonical/);
});
```

- [ ] **Step 2: Run, expect FAIL** (update succeeds).
- [ ] **Step 3: Implement** check `orders_tx_canonical`: `deposit_tx_hash is null or (deposit_tx_hash = lower(deposit_tx_hash) and deposit_tx_hash !~ '^0x')`. Generate the migration, then insert **before** the `ADD CONSTRAINT` line (same pattern as `0010`):
  `UPDATE "orders" SET "deposit_tx_hash" = lower(regexp_replace(btrim("deposit_tx_hash"), '^0[xX]', '')) WHERE "deposit_tx_hash" IS NOT NULL;--> statement-breakpoint`
  If two existing rows collapse to one hash, the unique index makes the migration fail as a whole: that is intended (see Task 6 pre-check).
- [ ] **Step 4: Run, expect PASS**; whole db suite green.
- [ ] **Step 5: Commit** — `fix(db): database enforces canonical deposit tx hashes (migration 0011)`

### Task 3: Chain time decides lateness in `recordDeposit`

**Files:**
- Modify: `packages/db/src/orders.ts` (`recordDeposit` signature and `late` computation)
- Test: `packages/db/src/orders.test.ts`

**Interfaces:**
- Produces: `recordDeposit(db, reference, p: { txHash: string; amountUsdt: string; actor: string; rateIdr?: string | null; receivedAt?: Date | null }, now?: Date): Promise<OrderStatus>` — `receivedAt` is the time the transfer was confirmed on chain. Consumed by Task 5 and the deposit-watch plan.

- [ ] **Step 1: Write the failing tests** (quote window 10:00–10:05, from the file's `t0`)

```ts
it("paid on time, recorded late: keeps the locked rate", async () => {
  const o = await createOrder(db, deps(), input);
  expect(await recordDeposit(db, o.reference, { txHash: "e1".repeat(32), amountUsdt: "1000", actor: "op", receivedAt: new Date("2026-12-01T10:03:00Z") }, new Date("2026-12-01T10:07:00Z"))).toBe("DEPOSIT_RECEIVED");
});
it("boundary is on time", async () => { /* receivedAt 10:05:00.000 exactly, now 10:06 -> DEPOSIT_RECEIVED */ });
it("paid inside grace but after expiry is late", async () => { /* receivedAt 10:06, now 10:06:30 (order still PENDING thanks to grace) -> REQUOTE_REQUIRED */ });
it("an expired order paid on time goes to requote with a note", async () => {
  // expireDueOrders(db, 10:09) -> EXPIRED; recordDeposit receivedAt 10:03, now 10:10 -> "REQUOTE_REQUIRED"
  // last history note matches /paid on time per chain at 2026-12-01T10:03:00.000Z/
});
it("refuses a transfer time in the future or before the order", async () => {
  // receivedAt = now + 2 min -> INVALID_INPUT ; receivedAt = createdAt - 2 min -> INVALID_INPUT
});
```

- [ ] **Step 2: Run, expect FAIL** — the first test returns `REQUOTE_REQUIRED`; the bounds test returns `ok`.
- [ ] **Step 3: Implement**: `const at = p.receivedAt ?? now`; refuse with `INVALID_INPUT` when `at > now + 60s` or `at < row.createdAt - 60s` (clock skew allowance); `late = row.status === "EXPIRED" || at > row.quoteExpiresAt`. When `row.status === "EXPIRED"` and `p.receivedAt && p.receivedAt <= row.quoteExpiresAt`, prepend `paid on time per chain at ${p.receivedAt.toISOString()}` to the history note. Keep the existing test "an on-time deposit that is also past expiry by timestamp (job not yet run) is treated as late" unchanged (no `receivedAt`).
- [ ] **Step 4: Run, expect PASS**; whole db suite green.
- [ ] **Step 5: Commit** — `fix(db): deposit lateness follows the chain time, so a late click never costs the customer their rate`

### Task 4: Expiry grace in `expireDueOrders`

**Files:**
- Modify: `packages/db/src/orders.ts` (`expireDueOrders`, ~line 330)
- Test: `packages/db/src/orders.test.ts` (update the existing expiry test at ~line 138)

**Interfaces:**
- Produces: `export const EXPIRY_GRACE_MS = 180_000`; `expireDueOrders(db, now?)` unchanged in shape. All five callers (admin dashboard, orders list, order page, public `api/orders/[reference]`, `maintenance-cli`) keep calling it as they do.

- [ ] **Step 1: Change the existing test's expectations first** (quote expires 10:05:00):
  `10:04:59 → 0`, `10:05:01 → 0` (inside grace), `10:07:59 → 0`, `10:08:01 → 1`, `10:09:00 → 0`. Add: `the dashboard visit right after expiry does not expire a paid order` — expireDueOrders at 10:06 → 0 and status stays `PENDING_DEPOSIT`.
- [ ] **Step 2: Run, expect FAIL** (`10:05:01` expires 1).
- [ ] **Step 3: Implement**: compare `quoteExpiresAt < now - EXPIRY_GRACE_MS`. Update other tests in the package that rely on the old instant expiry (search `expireDueOrders(` in `packages/db/src/*.test.ts`; move their `now` past `+3 min`) — do not change their intent.
- [ ] **Step 4: Run** `npx vitest run` in `packages/db` → all green.
- [ ] **Step 5: Commit** — `fix(db): orders expire 3 minutes after the quote, so an on-time payment is not swept away before it is recorded`

### Task 5: Admin form — optional transfer time

**Files:**
- Create: `apps/web/src/app/admin/wita-time.ts`, `apps/web/src/app/admin/wita-time.test.ts`
- Modify: `apps/web/src/app/admin/actions.ts` (`recordDepositAction`, ~line 72), `apps/web/src/app/admin/orders/[reference]/page.tsx` (deposit form, ~line 80)

**Interfaces:**
- Consumes: `recordDeposit(..., { receivedAt })` from Task 3.
- Produces: `parseWitaLocal(s: string): Date | null` — parses a `datetime-local` value (`YYYY-MM-DDTHH:mm` or with `:ss`) as WITA (UTC+8); empty → `null`; malformed → throws `Error("Transfer time is not a valid date.")`.

- [ ] **Step 1: Write the failing tests**

```ts
it("parses WITA local time to UTC", () => { expect(parseWitaLocal("2026-12-01T18:03")?.toISOString()).toBe("2026-12-01T10:03:00.000Z"); });
it("keeps seconds", () => { expect(parseWitaLocal("2026-12-01T18:03:07")?.toISOString()).toBe("2026-12-01T10:03:07.000Z"); });
it("empty is null", () => { expect(parseWitaLocal("")).toBeNull(); expect(parseWitaLocal("  ")).toBeNull(); });
it("rejects garbage", () => { expect(() => parseWitaLocal("yesterday")).toThrow("Transfer time is not a valid date."); });
```

- [ ] **Step 2: Run, expect FAIL** — `cd apps/web && npx vitest run src/app/admin/wita-time.test.ts`.
- [ ] **Step 3: Implement** `parseWitaLocal`; in `recordDepositAction` pass `receivedAt: parseWitaLocal(str(f, "receivedAt"))` (a thrown parse error flashes like other input errors via `orderErr`). Form: add `<Field label="Transfer time on chain (WITA, optional)"><input type="datetime-local" step="1" name="receivedAt" … /></Field>` and change the hint to: `Copy the time from the explorer: an on-time payment keeps its rate even if you record it later. Without it, the time you record counts.`
- [ ] **Step 4: Run** the unit test, `npx tsc --noEmit -p apps/web`, and the full web vitest → green.
- [ ] **Step 5: Commit** — `feat(admin): record a deposit with its on-chain time so a late click keeps the customer's rate`

### Task 6: Verify and ship

- [ ] **Step 1:** `npm test --workspaces --if-present` → all green; `cd apps/web && npx playwright test` → no new failures (report any by name).
- [ ] **Step 2: Production pre-check (owner runs on the server, read-only):**
  `select lower(regexp_replace(btrim(deposit_tx_hash),'^0[xX]','')) h, count(*) from orders where deposit_tx_hash is not null group by 1 having count(*) > 1;`
  Expected: 0 rows. Any row = a transfer already recorded twice: stop and resolve by hand before migrating.
- [ ] **Step 3:** Owner runs `bash deploy/server/deploy.sh` (applies migration 0011), then `git push origin master:main`.
- [ ] **Step 4:** On the live admin, open an order page: the transfer-time field is there; `/api/health` is 200.
