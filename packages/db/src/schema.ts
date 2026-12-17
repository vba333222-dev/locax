import { sql } from "drizzle-orm";
import { bigint, bigserial, boolean, check, date, index, integer, jsonb, numeric, pgEnum, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid, type AnyPgColumn } from "drizzle-orm/pg-core";

/**
 * Money columns are `numeric` and are read/written as strings. Nothing here ever becomes a JS float.
 * IDR columns are whole rupiah (scale 0). USDT columns keep 8 decimals.
 */
export const ORDER_STATUSES = [
  "PENDING_DEPOSIT",
  "DEPOSIT_RECEIVED",
  "UNDER_REVIEW",
  "REQUOTE_REQUIRED",
  "APPROVED",
  "PAYING_OUT",
  "COMPLETED",
  "REJECTED",
  "REFUNDED",
  "EXPIRED",
  "CANCELLED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const orderStatus = pgEnum("order_status", ORDER_STATUSES);

export const ADMIN_ROLES = ["owner", "operator", "viewer", "finance"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

/** Key/value runtime settings (pricing, quote validity, orders switch...). Every change is audited. */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
  updatedBy: text("updated_by").notNull().default("system"),
});

export const networks = pgTable(
  "networks",
  {
    id: text("id").primaryKey(),
    label: text("label").notNull(),
    standard: text("standard").notNull(),
    enabled: boolean("enabled").notNull().default(false),
    feeAmount: numeric("fee_amount", { precision: 28, scale: 8 }).notNull(),
    feeDenomination: text("fee_denomination").notNull().default("USDT"),
    /** Never seeded and never invented: an operator must set it. A network without an address cannot take orders. */
    depositAddress: text("deposit_address"),
    minConfirmations: integer("min_confirmations").notNull().default(1),
  },
  (t) => [check("networks_fee_denom", sql`${t.feeDenomination} in ('USDT','IDR')`), check("networks_fee_nonneg", sql`${t.feeAmount} >= 0`)],
);

export const locations = pgTable(
  "locations",
  {
    slug: text("slug").primaryKey(),
    name: text("name").notNull(),
    delivery: boolean("delivery").notNull().default(false),
    enabled: boolean("enabled").notNull().default(true),
    courierFeeIdr: numeric("courier_fee_idr", { precision: 24, scale: 0 }).notNull().default("0"),
  },
  (t) => [check("locations_fee_nonneg", sql`${t.courierFeeIdr} >= 0`)],
);

/** A promo: the rules. Customers reach it through one of its codes. */
export const promos = pgTable(
  "promos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    /** "percent": that share of the service fee back; "idr": a fixed IDR amount (capped at service fee + spread). */
    kind: text("kind").notNull(),
    value: numeric("value", { precision: 24, scale: 2 }).notNull(),
    minUsdt: numeric("min_usdt", { precision: 28, scale: 8 }).notNull().default("0"),
    expiresAt: ts("expires_at"),
    maxUses: integer("max_uses"),
    perContactOnce: boolean("per_contact_once").notNull().default(true),
    active: boolean("active").notNull().default(true),
    createdBy: text("created_by").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [check("promos_kind", sql`${t.kind} in ('percent','idr')`), check("promos_value_pos", sql`${t.value} > 0`)],
);

export const promoCodes = pgTable(
  "promo_codes",
  {
    code: text("code").primaryKey(),
    promoId: uuid("promo_id").notNull().references(() => promos.id),
    singleUse: boolean("single_use").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("promo_codes_promo_idx").on(t.promoId)],
);

/** A signed-in customer (Clerk). Created on first use; the balance lives in balance_entries, never here. */
export const customers = pgTable("customers", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkUserId: text("clerk_user_id").notNull().unique(),
  email: text("email").notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
  // the customer's own profile (all optional), validated by profile.ts
  fullName: text("full_name"),
  contactChannel: text("contact_channel"),
  contact: text("contact"),
  country: text("country"),
  profileUpdatedAt: ts("profile_updated_at"),
});

/** What a manual adjustment is for: sets its sign rule, the customer's wording and how finance counts it. */
export const ADJUSTMENT_TYPES = ["order_correction", "compensation", "cash_payout", "other"] as const;
export const LEDGER_KINDS = ["atm_remainder", "order_use", "order_use_return", "withdrawal", "withdrawal_return", "adjustment"] as const;
export const WITHDRAWAL_STATUSES = ["REQUESTED", "PAID", "REJECTED"] as const;

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Public, unguessable handle (about 50 bits). Never a sequential id. */
    reference: text("reference").notNull().unique(),
    status: orderStatus("status").notNull().default("PENDING_DEPOSIT"),
    networkId: text("network_id").notNull().references(() => networks.id),
    payoutMethod: text("payout_method").notNull(),
    locationSlug: text("location_slug").references(() => locations.slug),

    // Quote snapshot. Locked at creation, only changed by an explicit, audited requote.
    usdtAmount: numeric("usdt_amount", { precision: 28, scale: 8 }).notNull(),
    usdtToSend: numeric("usdt_to_send", { precision: 28, scale: 8 }).notNull(),
    rateIdr: numeric("rate_idr", { precision: 20, scale: 4 }).notNull(),
    rateSource: text("rate_source").notNull(),
    rateBasis: text("rate_basis").notNull(),
    rateTransport: text("rate_transport").notNull(),
    rateAgeMs: integer("rate_age_ms").notNull(),
    grossIdr: numeric("gross_idr", { precision: 24, scale: 0 }).notNull(),
    spreadIdr: numeric("spread_idr", { precision: 24, scale: 0 }).notNull().default("0"),
    // promo locked with the quote: kind and value kept so a requote applies the same promo
    promoId: uuid("promo_id").references(() => promos.id),
    promoCode: text("promo_code"),
    promoTitle: text("promo_title"),
    promoKind: text("promo_kind"),
    promoValue: numeric("promo_value", { precision: 24, scale: 2 }),
    promoIdr: numeric("promo_idr", { precision: 24, scale: 0 }).notNull().default("0"),
    spreadPercent: numeric("spread_percent", { precision: 8, scale: 4 }).notNull().default("0"),
    serviceFeeIdr: numeric("service_fee_idr", { precision: 24, scale: 0 }).notNull(),
    networkFeeIdr: numeric("network_fee_idr", { precision: 24, scale: 0 }).notNull(),
    courierFeeIdr: numeric("courier_fee_idr", { precision: 24, scale: 0 }).notNull(),
    payoutIdr: numeric("payout_idr", { precision: 24, scale: 0 }).notNull(),
    feeMode: text("fee_mode").notNull(),
    servicePercent: numeric("service_percent", { precision: 8, scale: 4 }),
    quoteSnapshot: jsonb("quote_snapshot").notNull(),
    quoteExpiresAt: ts("quote_expires_at").notNull(),
    quoteVersion: integer("quote_version").notNull().default(1),

    depositAddress: text("deposit_address").notNull(),
    depositTxHash: text("deposit_tx_hash"),
    depositReceivedUsdt: numeric("deposit_received_usdt", { precision: 28, scale: 8 }),

    /** Set when a signed-in customer placed the order (required for ATM while accounts are on). */
    customerId: uuid("customer_id").references(() => customers.id),
    /** ATM only: whole banknotes paid at the ATM, and the remainder credited to the balance on completion. */
    atmIdr: numeric("atm_idr", { precision: 24, scale: 0 }),
    remainderIdr: numeric("remainder_idr", { precision: 24, scale: 0 }),
    /** Balance taken into this order; payout_idr already includes it. */
    balanceUsedIdr: numeric("balance_used_idr", { precision: 24, scale: 0 }).notNull().default("0"),
    customerName: text("customer_name").notNull(),
    customerContact: text("customer_contact").notNull(),
    /** AES-256-GCM encrypted JSON (bank/e-wallet/delivery details). See crypto.ts. */
    payoutDetailsEnc: text("payout_details_enc"),

    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
    completedAt: ts("completed_at"),
    /** Market rate captured automatically when the deposit was recorded and when the order completed (finance). */
    depositRateIdr: numeric("deposit_rate_idr", { precision: 20, scale: 4 }),
    depositRateAt: ts("deposit_rate_at"),
    completeRateIdr: numeric("complete_rate_idr", { precision: 20, scale: 4 }),
    completeRateAt: ts("complete_rate_at"),
    /** When the owner's email about this order went out; null = still to send. */
    ownerNotifiedAt: ts("owner_notified_at"),
  },
  (t) => [
    index("orders_status_idx").on(t.status),
    index("orders_expiry_idx").on(t.status, t.quoteExpiresAt),
    index("orders_created_idx").on(t.createdAt),
    index("orders_promo_idx").on(t.promoId),
    index("orders_customer_idx").on(t.customerId),
    // One on-chain deposit can fund at most one order. The check in recordDeposit is only a friendly pre-check; this is the guarantee.
    uniqueIndex("orders_deposit_tx_unique").on(t.depositTxHash),
    // Same form as canonicalTxHash: a hash in another case or with 0x would slip past the unique index above.
    check("orders_tx_canonical", sql`${t.depositTxHash} is null or (${t.depositTxHash} = lower(${t.depositTxHash}) and ${t.depositTxHash} !~ '^0x')`),
    check("orders_method", sql`${t.payoutMethod} in ('cash','bank','ewallet','atm')`),
    check("orders_amounts_pos", sql`${t.usdtAmount} > 0 and ${t.usdtToSend} >= ${t.usdtAmount} and ${t.rateIdr} > 0`),
    check("orders_idr_nonneg", sql`${t.grossIdr} >= 0 and ${t.spreadIdr} >= 0 and ${t.serviceFeeIdr} >= 0 and ${t.networkFeeIdr} >= 0 and ${t.courierFeeIdr} >= 0 and ${t.payoutIdr} > 0`),
  ],
);

/** A USDT transfer read from the chain to a deposit address. Never typed by hand; an admin only confirms which order it pays. */
export const incomingTransfers = pgTable(
  "incoming_transfers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    networkId: text("network_id").notNull().references(() => networks.id),
    txHash: text("tx_hash").notNull(),
    logIndex: integer("log_index").notNull().default(0),
    fromAddress: text("from_address").notNull(),
    toAddress: text("to_address").notNull(),
    amountUsdt: numeric("amount_usdt", { precision: 28, scale: 8 }).notNull(),
    /** The exact on-chain integer value and its decimals; amountUsdt is derived from them. */
    rawValue: text("raw_value").notNull(),
    decimals: integer("decimals").notNull(),
    blockTime: ts("block_time").notNull(),
    blockNumber: bigint("block_number", { mode: "number" }),
    status: text("status").notNull().default("NEW"),
    orderId: uuid("order_id").references(() => orders.id),
    handledBy: text("handled_by"),
    handledAt: ts("handled_at"),
    note: text("note"),
    createdAt: ts("created_at").notNull().defaultNow(),
    /** When the owner's email about this transfer went out; null = still to send, or too small to announce. */
    ownerNotifiedAt: ts("owner_notified_at"),
  },
  (t) => [
    uniqueIndex("incoming_tx_unique").on(t.networkId, t.txHash, t.logIndex),
    index("incoming_status_idx").on(t.status, t.blockTime),
    check("incoming_tx_canonical", sql`${t.txHash} = lower(${t.txHash}) and ${t.txHash} !~ '^0x'`),
    check("incoming_status", sql`${t.status} in ('NEW','RECORDED','DISMISSED')`),
  ],
);

/** Per watched (network, address): whether the last chain read worked, and how far it got. */
export const depositWatchState = pgTable(
  "deposit_watch_state",
  {
    networkId: text("network_id").notNull().references(() => networks.id),
    address: text("address").notNull(),
    state: text("state").notNull(),
    lastOkAt: ts("last_ok_at"),
    lastError: text("last_error"),
    scannedToBlock: bigint("scanned_to_block", { mode: "number" }),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.networkId, t.address] }), check("watch_state", sql`${t.state} in ('watching','error')`)],
);

export const withdrawals = pgTable(
  "withdrawals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id").notNull().references(() => customers.id),
    amountIdr: numeric("amount_idr", { precision: 24, scale: 0 }).notNull(),
    method: text("method").notNull(),
    /** AES-256-GCM encrypted JSON (bank or e-wallet account). */
    detailsEnc: text("details_enc").notNull(),
    status: text("status").notNull().default("REQUESTED"),
    adminNote: text("admin_note"),
    paidRef: text("paid_ref"),
    createdAt: ts("created_at").notNull().defaultNow(),
    decidedAt: ts("decided_at"),
    decidedBy: text("decided_by"),
    /** When the owner's email about this request went out; null = still to send. */
    ownerNotifiedAt: ts("owner_notified_at"),
  },
  (t) => [
    index("withdrawals_status_idx").on(t.status, t.createdAt),
    // one open request per customer
    uniqueIndex("withdrawals_one_open").on(t.customerId).where(sql`${t.status} = 'REQUESTED'`),
    check("withdrawals_amount_pos", sql`${t.amountIdr} > 0`),
    check("withdrawals_method", sql`${t.method} in ('bank','ewallet')`),
    check("withdrawals_status", sql`${t.status} in ('REQUESTED','PAID','REJECTED')`),
  ],
);

/** The balance ledger: rows are only ever inserted. A customer's balance is the sum of their rows. */
export const balanceEntries = pgTable(
  "balance_entries",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    customerId: uuid("customer_id").notNull().references(() => customers.id),
    amountIdr: numeric("amount_idr", { precision: 24, scale: 0 }).notNull(),
    kind: text("kind").notNull(),
    orderId: uuid("order_id").references(() => orders.id),
    withdrawalId: uuid("withdrawal_id").references(() => withdrawals.id),
    note: text("note"),
    /** Only on kind 'adjustment' (required there): one of ADJUSTMENT_TYPES. */
    adjustmentType: text("adjustment_type"),
    actor: text("actor").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("balance_customer_idx").on(t.customerId, t.createdAt),
    // a retry can never credit or return twice; an order may be corrected by hand more than once
    uniqueIndex("balance_order_kind").on(t.orderId, t.kind).where(sql`${t.orderId} is not null and ${t.kind} <> 'adjustment'`),
    uniqueIndex("balance_withdrawal_kind").on(t.withdrawalId, t.kind).where(sql`${t.withdrawalId} is not null`),
    check("balance_amount_nonzero", sql`${t.amountIdr} <> 0`),
    check("balance_kind", sql`${t.kind} in ('atm_remainder','order_use','order_use_return','withdrawal','withdrawal_return','adjustment')`),
    check("balance_adjustment_type", sql`(${t.kind} = 'adjustment') = (${t.adjustmentType} is not null) and (${t.adjustmentType} is null or ${t.adjustmentType} in ('order_correction','compensation','cash_payout','other'))`),
  ],
);

export const orderEvents = pgTable(
  "order_events",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    orderId: uuid("order_id").notNull().references(() => orders.id),
    fromStatus: text("from_status"),
    toStatus: text("to_status").notNull(),
    actor: text("actor").notNull(),
    note: text("note"),
    createdAt: ts("created_at").notNull().defaultNow(),
    /** When the customer's email about this step was handled; only steps that email anything are ever set. */
    customerNotifiedAt: ts("customer_notified_at"),
    /** When the independent copy of this step went out; only steps taken by staff are ever set. */
    opsNotifiedAt: ts("ops_notified_at"),
  },
  (t) => [index("order_events_order_idx").on(t.orderId, t.createdAt)],
);

export const adminUsers = pgTable(
  "admin_users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").notNull().default("viewer"),
    disabled: boolean("disabled").notNull().default(false),
    failedAttempts: integer("failed_attempts").notNull().default(0),
    lockedUntil: ts("locked_until"),
    /** AES-GCM encrypted TOTP secret (base32), or null when 2FA is not set up. */
    totpSecretEnc: text("totp_secret_enc"),
    /** Last accepted 30 s step, so one code cannot be replayed. */
    totpLastStep: integer("totp_last_step"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [check("admin_role", sql`${t.role} in ('owner','operator','viewer','finance')`)],
);

export const adminSessions = pgTable(
  "admin_sessions",
  {
    /** SHA-256 of the session token. The raw token only exists in the cookie. */
    idHash: text("id_hash").primaryKey(),
    userId: uuid("user_id").notNull().references(() => adminUsers.id, { onDelete: "cascade" }),
    expiresAt: ts("expires_at").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("admin_sessions_user_idx").on(t.userId)],
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    actor: text("actor").notNull(),
    action: text("action").notNull(),
    target: text("target"),
    detail: jsonb("detail"),
    createdAt: ts("created_at").notNull().defaultNow(),
    /** When the email about this entry went out; entries that change nothing are never emailed. */
    alertedAt: ts("alerted_at"),
  },
  (t) => [index("audit_created_idx").on(t.createdAt)],
);

export const CASH_CATEGORIES = {
  out: ["operational", "courier", "bank_atm_fees", "salary", "marketing", "other"],
  in: ["capital", "other_income"],
} as const;
export type CashDirection = keyof typeof CASH_CATEGORIES;
const allCategories = [...CASH_CATEGORIES.out, ...CASH_CATEGORIES.in].map((c) => `'${c}'`).join(",");

/** Append-only cash book. A mistake is voided by a reversing entry (reverses_id), never edited or deleted. */
export const cashEntries = pgTable(
  "cash_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    occurredOn: date("occurred_on").notNull(),
    direction: text("direction").notNull(),
    category: text("category").notNull(),
    amountIdr: numeric("amount_idr", { precision: 24, scale: 0 }).notNull(),
    note: text("note").notNull(),
    reversesId: uuid("reverses_id").references((): AnyPgColumn => cashEntries.id),
    createdBy: text("created_by").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("cash_entries_day_idx").on(t.occurredOn),
    uniqueIndex("cash_entries_reverses_unique").on(t.reversesId),
    check("cash_direction", sql`${t.direction} in ('in','out')`),
    check("cash_category", sql.raw(`category in (${allCategories})`)),
    check("cash_amount_pos", sql`${t.amountIdr} > 0`),
    check("cash_note_len", sql`char_length(${t.note}) between 1 and 200`),
  ],
);

/**
 * Archived finance reports: the frozen figures of one export, never changed after insert. Stored as the exact
 * canonical JSON text that was hashed (not jsonb), so the fingerprint can always be recomputed byte for byte.
 */
export const financeReports = pgTable(
  "finance_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    number: text("number").notNull().unique(),
    fromDay: date("from_day").notNull(),
    toDay: date("to_day").notNull(),
    payload: text("payload").notNull(),
    sha256: text("sha256").notNull(),
    createdBy: text("created_by").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("finance_reports_created_idx").on(t.createdAt)],
);

export const schema = { settings, networks, locations, promos, promoCodes, customers, orders, withdrawals, balanceEntries, orderEvents, adminUsers, adminSessions, auditLog, cashEntries, financeReports };
