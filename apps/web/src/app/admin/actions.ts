"use server";

import {
  ADJUSTMENT_TYPES,
  addPromoCodes, createPromo, PromoError, setPromoActive,
  adjustBalance, BalanceError, markWithdrawalPaid, readWithdrawalDetails, rejectWithdrawal,
  parseTelegramHandle, parseWhatsAppNumber,
  addCashEntry, setAdminPassword, setAdminRole, FinanceError, voidCashEntry, createFinanceReport, ReportError, audit, logout, login, OrderError, orders, networks, locations, readPayoutDetails, requoteOrder, setSetting, SettingError, transitionOrder,
  validateDepositAddress, type OrderStatus, ORDER_STATUSES, recordTransferDeposit, dismissTransfer, reopenTransfer,
} from "@locax/db";
import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { userAgent } from "next/server";
import { z } from "zod";
import { allow, WORKER_URL } from "@/lib/rate-server";
import { WATCHED_STANDARDS } from "./deposits/monitoring";
import { parseIdrInput } from "./idr-input";
import { witaRange } from "./finance/period";
import { getDb, liveRate, orderDeps } from "@/lib/server/app";
import { ADMIN_COOKIE, adminKey, cookieOptions, flash, requireAdmin, requireTotpForStaff } from "@/lib/server/admin";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const ipOf = async () => ((await headers()).get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim();

// ---------- auth ----------
/** "Firefox on Ubuntu", for the sign-in alert. */
const deviceOf = async () => {
  const { browser, os } = userAgent({ headers: await headers() });
  return `${browser.name ?? "Unknown browser"} on ${os.name ?? "unknown system"}`.slice(0, 100);
};

export async function loginAction(f: FormData): Promise<void> {
  const db = getDb();
  if (!db) redirect(flash("/admin/login", "err", "Admin is not configured."));
  if (!allow(`login:${await ipOf()}`, Number(process.env.ADMIN_LOGIN_RATE_LIMIT ?? 10), 15 * 60_000)) redirect(flash("/admin/login", "err", "Too many attempts. Try again later."));
  const r = await login(db, { email: str(f, "email"), password: String(f.get("password") ?? ""), totp: str(f, "code") || undefined, requireTotp: requireTotpForStaff(), key: adminKey(), from: { ip: await ipOf(), device: await deviceOf() } });
  if (!r.ok) {
    const msg = r.reason === "TOTP_REQUIRED" ? "Enter your authenticator code." : r.reason === "LOCKED" ? "Account temporarily locked. Try again later." : r.reason === "TOTP_NOT_SET_UP" ? "Two-factor authentication is not set up for this account. Ask an owner." : "Invalid credentials.";
    redirect(flash("/admin/login", "err", msg));
  }
  (await cookies()).set(ADMIN_COOKIE, r.token, cookieOptions(r.expiresAt));
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const db = getDb();
  const jar = await cookies();
  if (db) await logout(db, jar.get(ADMIN_COOKIE)?.value);
  jar.set(ADMIN_COOKIE, "", { ...cookieOptions(new Date(0)), maxAge: 0 });
  redirect("/admin/login");
}

// ---------- admin users (owner only) ----------
export async function changeAdminPasswordAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("users.write");
  const email = str(f, "email");
  const password = String(f.get("password") ?? "");
  if (password !== String(f.get("confirm") ?? "")) redirect(flash("/admin/users", "err", "The two passwords do not match."));
  try {
    await setAdminPassword(db, email, password, user.email);
  } catch (e) {
    redirect(flash("/admin/users", "err", e instanceof Error ? e.message : "Could not change the password."));
  }
  // Changing your own password ends your own session too.
  if (email.toLowerCase() === user.email) redirect(flash("/admin/login", "msg", "Password changed. Sign in again."));
  redirect(flash("/admin/users", "msg", `Password changed for ${email}. Their sessions were ended.`));
}

export async function changeAdminRoleAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("users.write");
  const email = str(f, "email");
  // An owner cannot change their own role, so the last owner cannot lock everyone out.
  if (email.toLowerCase() === user.email) redirect(flash("/admin/users", "err", "You cannot change your own role."));
  try {
    await setAdminRole(db, email, str(f, "role") as "owner", user.email);
  } catch (e) {
    redirect(flash("/admin/users", "err", e instanceof Error ? e.message : "Could not change the role."));
  }
  redirect(flash("/admin/users", "msg", `Role changed for ${email}. Their sessions were ended.`));
}

// ---------- orders ----------
const ref = z.string().regex(/^LX-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/);

function orderErr(path: string, e: unknown): never {
  if (e instanceof OrderError || e instanceof SettingError) redirect(flash(path, "err", e.message));
  throw e;
}

export async function transitionAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("orders.write");
  const reference = ref.parse(str(f, "reference"));
  const to = str(f, "to") as OrderStatus;
  const path = `/admin/orders/${reference}`;
  if (!ORDER_STATUSES.includes(to)) redirect(flash(path, "err", "Unknown status."));
  // A deposit comes from a transfer seen on the chain and a requote has its own form; a bare transition cannot fake them.
  if (to === "DEPOSIT_RECEIVED") redirect(flash(path, "err", "Record the deposit from the Deposits page instead."));
  try {
    await transitionOrder(db, reference, to, user.email, str(f, "note").slice(0, 500) || undefined, new Date(), { rateIdr: to === "COMPLETED" ? await liveRate() : undefined });
  } catch (e) {
    orderErr(path, e);
  }
  revalidatePath(path);
  redirect(flash(path, "msg", `Moved to ${to}.`));
}

export async function requoteAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("orders.write");
  const reference = ref.parse(str(f, "reference"));
  const path = `/admin/orders/${reference}`;
  try {
    await requoteOrder(db, orderDeps(), reference, user.email);
  } catch (e) {
    orderErr(path, e);
  }
  redirect(flash(path, "msg", "New quote issued. Contact the customer before approving."));
}

export async function revealPayoutAction(_prev: unknown, f: FormData): Promise<{ details: Record<string, unknown> | null } | { error: string }> {
  const { user, db } = await requireAdmin("payout.read");
  const reference = ref.parse(str(f, "reference"));
  try {
    const details = await readPayoutDetails(db, reference, adminKey());
    await audit(db, user.email, "payout.reveal", reference);
    return { details };
  } catch (e) {
    return { error: e instanceof OrderError ? e.message : "Could not read payout details." };
  }
}

// ---------- settings (owner only) ----------
const dec = z.string().regex(/^\d+(\.\d+)?$/, "must be a plain number");

export async function savePricingAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const p = z.object({ feeMode: z.enum(["DEDUCT_PERCENT", "ADD_PERCENT", "FIXED"]), servicePercent: dec, spreadPercent: dec, fixedServiceFeeIdr: dec, minUsdt: dec, maxUsdt: dec, minPayoutIdr: dec }).safeParse(Object.fromEntries([...f.entries()].map(([k, v]) => [k, String(v).trim()])));
  if (!p.success) redirect(flash("/admin/settings", "err", `Invalid pricing: ${p.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join(", ")}`));
  try {
    await setSetting(db, "pricing", p.data, user.email);
  } catch (e) {
    orderErr("/admin/settings", e);
  }
  redirect(flash("/admin/settings", "msg", "Pricing saved. New orders use it; existing quotes are unchanged."));
}

export async function saveQuoteValidityAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const n = Number(str(f, "seconds"));
  try {
    await setSetting(db, "quote_validity_seconds", n as number, user.email);
  } catch (e) {
    orderErr("/admin/settings", e);
  }
  redirect(flash("/admin/settings", "msg", "Quote validity saved."));
}

export async function saveSupportTelegramAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const clear = str(f, "clear") === "1";
  const name = clear ? null : parseTelegramHandle(str(f, "telegram"));
  if (!clear && !name) redirect(flash("/admin/settings", "err", "That is not a Telegram username (5 to 32 letters, digits or _), e.g. @locax_support."));
  try {
    await setSetting(db, "support_telegram", name, user.email);
  } catch (e) {
    orderErr("/admin/settings", e);
  }
  redirect(flash("/admin/settings", "msg", name ? `Support Telegram set to @${name}.` : "Support Telegram removed from the site."));
}

export async function saveSupportWhatsAppAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const number = str(f, "clear") === "1" ? "" : parseWhatsAppNumber(str(f, "whatsapp"));
  if (number === null) redirect(flash("/admin/settings", "err", "That is not a WhatsApp number. Start with + and the country code, e.g. +62 812 3456 7890."));
  try {
    await setSetting(db, "support_whatsapp", number, user.email);
  } catch (e) {
    orderErr("/admin/settings", e);
  }
  redirect(flash("/admin/settings", "msg", number ? `WhatsApp button now opens a chat with ${number}.` : "WhatsApp button removed from the site."));
}

export async function setOrdersEnabledAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const enabled = str(f, "enabled") === "true";
  // Opening real-money ordering needs a deliberate typed confirmation, not a stray click.
  if (enabled && str(f, "confirm") !== "OPEN ORDERS") redirect(flash("/admin/settings", "err", 'Type "OPEN ORDERS" to confirm.'));
  await setSetting(db, "orders_enabled", enabled, user.email);
  redirect(flash("/admin/settings", "msg", enabled ? "Orders switch is ON (the server environment flag must also be on)." : "Orders switch is OFF."));
}

export async function saveRateConfigAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const reset = str(f, "reset") === "1";
  try {
    if (reset) await setSetting(db, "rate_config", null, user.email);
    else {
      const mode = str(f, "mode");
      const first = str(f, "primary") as "indodax" | "tokocrypto";
      const priority = first === "tokocrypto" ? (["tokocrypto", "indodax"] as const) : (["indodax", "tokocrypto"] as const);
      await setSetting(
        db,
        "rate_config",
        {
          priority: [...priority],
          mode: mode === "manual" ? { type: "manual", source: first } : { type: "auto" },
          basis: str(f, "basis") as "bid",
          staleMs: Math.round(Number(str(f, "staleSeconds")) * 1000),
          sanityBandPct: str(f, "band"),
          discrepancyAction: str(f, "discrepancy") as "warn",
        },
        user.email,
      );
    }
  } catch (e) {
    orderErr("/admin/settings", e);
  }
  redirect(flash("/admin/settings", "msg", reset ? "Rate settings reset to environment defaults." : "Rate settings saved. The worker applies them within about 10 seconds."));
}

export async function saveNetworkAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const id = z.string().regex(/^[a-z0-9-]{1,20}$/).parse(str(f, "id"));
  const [net] = await db.select().from(networks).where(eq(networks.id, id));
  if (!net) redirect(flash("/admin/networks", "err", "Unknown network."));
  const fee = dec.safeParse(str(f, "feeAmount"));
  const conf = z.coerce.number().int().min(1).max(1000).safeParse(str(f, "minConfirmations"));
  const typed = str(f, "depositAddress");
  const enabled = f.get("enabled") === "on";
  if (!fee.success || !conf.success) redirect(flash("/admin/networks", "err", "Check the fee and confirmations."));
  if (typed && !validateDepositAddress(net.standard, typed)) redirect(flash("/admin/networks", "err", `That is not a valid ${net.standard} address.`));
  if (enabled && !typed) redirect(flash("/admin/networks", "err", "A network cannot be enabled without a deposit address."));
  if (enabled && !WATCHED_STANDARDS.includes(net.standard)) redirect(flash("/admin/networks", "err", `Deposits on ${net.standard} are not monitored, so it cannot take orders.`));
  // EVM addresses are case-insensitive: one spelling only, or a re-cased copy would be watched and matched as a second address
  const evm = net.standard === "BEP-20";
  const stored = net.depositAddress ?? "";
  const changedAddress = evm ? stored.toLowerCase() !== typed.toLowerCase() : stored !== typed;
  const address = !changedAddress ? stored : evm ? typed.toLowerCase() : typed;
  if (changedAddress && typed && str(f, "confirmAddress") !== typed.slice(-6)) redirect(flash("/admin/networks", "err", `Changing a deposit address needs confirmation: type the last 6 characters (${typed.slice(-6)}).`));
  await db.update(networks).set({ feeAmount: fee.data, minConfirmations: conf.data, depositAddress: address || null, enabled }).where(eq(networks.id, id));
  await audit(db, user.email, "network.update", id, { feeAmount: fee.data, enabled, addressChanged: changedAddress, from: net.depositAddress, to: address || null });
  redirect(flash("/admin/networks", "msg", `${net.label} saved.`));
}

export async function saveLocationAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const slug = z.string().regex(/^[a-z0-9-]{1,30}$/).parse(str(f, "slug"));
  const fee = z.string().regex(/^\d{1,9}$/).safeParse(str(f, "courierFeeIdr"));
  if (!fee.success) redirect(flash("/admin/locations", "err", "Courier fee must be whole rupiah."));
  await db.update(locations).set({ courierFeeIdr: fee.data, delivery: f.get("delivery") === "on", enabled: f.get("enabled") === "on" }).where(eq(locations.slug, slug));
  await audit(db, user.email, "location.update", slug, { courierFeeIdr: fee.data, delivery: f.get("delivery") === "on", enabled: f.get("enabled") === "on" });
  redirect(flash("/admin/locations", "msg", `${slug} saved.`));
}


// ---- promos (owner) ----

const promoForm = z.object({
  title: z.string(),
  kind: z.enum(["percent", "idr"]),
  value: z.string(),
  minUsdt: z.string().transform((v) => v || "0"),
  expires: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/),
  maxUses: z.string().regex(/^\d*$/),
  perContactOnce: z.string().optional(),
  codeMode: z.enum(["shared", "random", "batch"]),
  sharedCode: z.string().optional(),
  batch: z.string().optional(),
});

export async function createPromoAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const p = promoForm.safeParse(Object.fromEntries([...f.entries()].map(([k, v]) => [k, String(v).trim()])));
  if (!p.success) redirect(flash("/admin/promos", "err", "Please fill in the promo form completely."));
  const v = p.data;
  let id: string;
  try {
    ({ id } = await createPromo(
      db,
      {
        title: v.title,
        kind: v.kind,
        value: v.value.replace(/[.,\s](?=\d{3}\b)/g, ""),
        minUsdt: v.minUsdt,
        // the end date is the whole day in Bali (WITA, UTC+8)
        expiresAt: v.expires ? new Date(`${v.expires}T23:59:59+08:00`) : null,
        maxUses: v.maxUses ? Number(v.maxUses) : null,
        perContactOnce: v.perContactOnce === "on",
        codes: v.codeMode === "batch" ? { batch: Number(v.batch) } : v.codeMode === "random" ? { shared: "RANDOM" } : { shared: v.sharedCode ?? "" },
      },
      user.email,
    ));
  } catch (e) {
    if (e instanceof PromoError) redirect(flash("/admin/promos", "err", e.message));
    throw e;
  }
  redirect(flash(`/admin/promos/${id}`, "msg", "Promo created."));
}

export async function addPromoCodesAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const id = str(f, "id");
  try {
    await addPromoCodes(db, id, Number(str(f, "count")), user.email);
  } catch (e) {
    if (e instanceof PromoError) redirect(flash(`/admin/promos/${id}`, "err", e.message));
    throw e;
  }
  redirect(flash(`/admin/promos/${id}`, "msg", "Codes generated."));
}

export async function setPromoActiveAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const id = str(f, "id");
  const active = str(f, "active") === "true";
  await setPromoActive(db, id, active, user.email);
  revalidatePath("/admin/promos");
  redirect(flash(`/admin/promos/${id}`, "msg", active ? "Promo switched on." : "Promo switched off. Its codes no longer work."));
}

// ---- customers and withdrawals ----
const uuid = z.string().uuid();

export async function adjustBalanceAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const id = uuid.parse(str(f, "id"));
  const path = `/admin/customers/${id}`;
  const amount = parseIdrInput(str(f, "amount"), { signed: true });
  if (!amount) redirect(flash(path, "err", "Enter whole rupiah, e.g. 12050, 12.050 or -5000."));
  const type = z.enum(ADJUSTMENT_TYPES).safeParse(str(f, "type"));
  if (!type.success) redirect(flash(path, "err", "Choose what the adjustment is for."));
  try {
    await adjustBalance(db, id, amount, str(f, "reason"), user.email, { type: type.data, reference: str(f, "reference") });
  } catch (e) {
    if (e instanceof BalanceError) redirect(flash(path, "err", e.message));
    throw e;
  }
  redirect(flash(path, "msg", "Balance adjusted."));
}

const wdBack = (f: FormData) => (str(f, "back").startsWith("/admin/") ? str(f, "back") : "/admin/withdrawals");

export async function markWithdrawalPaidAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("orders.write");
  try {
    await markWithdrawalPaid(db, uuid.parse(str(f, "id")), { paidRef: str(f, "paidRef"), note: str(f, "note") }, user.email);
  } catch (e) {
    if (e instanceof BalanceError) redirect(flash(wdBack(f), "err", e.message));
    throw e;
  }
  revalidatePath("/admin", "layout");
  redirect(flash(wdBack(f), "msg", "Withdrawal marked paid."));
}

export async function rejectWithdrawalAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("orders.write");
  try {
    await rejectWithdrawal(db, uuid.parse(str(f, "id")), { reason: str(f, "reason") }, user.email);
  } catch (e) {
    if (e instanceof BalanceError) redirect(flash(wdBack(f), "err", e.message));
    throw e;
  }
  revalidatePath("/admin", "layout");
  redirect(flash(wdBack(f), "msg", "Withdrawal rejected. The amount is back in the customer's balance."));
}

export async function revealWithdrawalAction(_prev: unknown, f: FormData): Promise<{ details: Record<string, string> | null } | { error: string }> {
  const { user, db } = await requireAdmin("payout.read");
  const id = uuid.parse(str(f, "id"));
  try {
    const details = await readWithdrawalDetails(db, id, adminKey());
    await audit(db, user.email, "withdrawal.reveal", id);
    return { details };
  } catch {
    return { error: "Could not read the withdrawal details." };
  }
}

export async function savePayoutMethodsAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const on = (k: string) => f.get(k) === "on";
  try {
    await setSetting(db, "payout_methods", { cash: on("cash"), bank: on("bank"), ewallet: on("ewallet"), atm: on("atm") }, user.email);
  } catch (e) {
    if (e instanceof SettingError) redirect(flash("/admin/settings", "err", "Keep at least one payout method on, or nobody can order."));
    throw e;
  }
  revalidatePath("/admin/settings");
  redirect(flash("/admin/settings", "msg", "Payout methods saved. The calculator and new orders follow at once; existing orders are not affected."));
}

export async function saveBalanceSettingsAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("settings.write");
  const atmNote = parseIdrInput(str(f, "atmNote"));
  const withdrawMin = parseIdrInput(str(f, "withdrawMin"));
  if (!atmNote || !withdrawMin) redirect(flash("/admin/settings", "err", "Enter whole rupiah, e.g. 100000 or 100.000."));
  try {
    await setSetting(db, "atm_note_idr", atmNote, user.email);
    await setSetting(db, "withdraw_min_idr", withdrawMin, user.email);
  } catch (e) {
    if (e instanceof SettingError) redirect(flash("/admin/settings", "err", e.message));
    throw e;
  }
  redirect(flash("/admin/settings", "msg", "ATM and withdrawal settings saved."));
}

const FIN = "/admin/finance";
const finBack = (f: FormData) => {
  const b = str(f, "back");
  return b.startsWith(`${FIN}?`) || b === FIN ? b : FIN;
};

export async function addCashEntryAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("finance.write");
  const back = finBack(f);
  const amount = parseIdrInput(str(f, "amount"));
  const direction = str(f, "direction");
  if (!amount || (direction !== "in" && direction !== "out")) redirect(flash(back, "err", "Enter whole rupiah, e.g. 250000 or 250.000."));
  try {
    await addCashEntry(db, { occurredOn: str(f, "occurredOn"), direction, category: str(f, "category"), amountIdr: amount, note: str(f, "note") }, user.email);
  } catch (e) {
    if (e instanceof FinanceError) redirect(flash(back, "err", e.message));
    throw e;
  }
  revalidatePath(FIN);
  redirect(flash(back, "msg", "Entry added to the cash book."));
}

export async function voidCashEntryAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("finance.write");
  const back = finBack(f);
  try {
    await voidCashEntry(db, str(f, "id"), user.email);
  } catch (e) {
    if (e instanceof FinanceError) redirect(flash(back, "err", e.message));
    throw e;
  }
  revalidatePath(FIN);
  redirect(flash(back, "msg", "Entry voided by a correcting entry."));
}

export async function createReportAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("reports.create");
  const period = witaRange({ from: str(f, "from"), to: str(f, "to") });
  let number: string;
  try {
    ({ number } = await createFinanceReport(db, period, user.email));
  } catch (e) {
    if (e instanceof ReportError) redirect(flash(finBack(f), "err", e.message));
    throw e;
  }
  revalidatePath("/admin/finance/reports");
  redirect(flash("/admin/finance/reports", "msg", `Report ${number} created.`));
}

// ---------- deposit watch ----------
const DEPOSITS = "/admin/deposits";
const transferId = z.string().uuid();

/** Confirm which order a chain transfer belongs to. Only the choice is typed; every deposit fact comes from the stored transfer. */
export async function recordTransferAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("orders.write");
  const id = transferId.parse(str(f, "transferId"));
  const reference = ref.parse(str(f, "reference"));
  let to: OrderStatus;
  try {
    to = await recordTransferDeposit(db, id, reference, user.email, { rateIdr: await liveRate() });
  } catch (e) {
    orderErr(DEPOSITS, e);
  }
  revalidatePath(DEPOSITS);
  revalidatePath(`/admin/orders/${reference}`);
  redirect(flash(DEPOSITS, "msg", `Deposit recorded on ${reference}: ${to}.`));
}

export async function dismissTransferAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("orders.write");
  const id = transferId.parse(str(f, "transferId"));
  try {
    await dismissTransfer(db, id, user.email, str(f, "note").slice(0, 500));
  } catch (e) {
    orderErr(DEPOSITS, e);
  }
  revalidatePath(DEPOSITS);
  redirect(flash(DEPOSITS, "msg", "Transfer dismissed."));
}

/** A dismissal made by mistake: the transfer goes back to New with the reason, so it can be recorded. */
export async function reopenTransferAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("orders.write");
  const id = transferId.parse(str(f, "transferId"));
  try {
    await reopenTransfer(db, id, user.email, str(f, "note").slice(0, 500));
  } catch (e) {
    orderErr(DEPOSITS, e);
  }
  revalidatePath(DEPOSITS);
  redirect(flash(DEPOSITS, "msg", "Transfer reopened. It is back under New."));
}

/** Ask the worker to read one transaction from the chain. The hash is only a pointer: what gets stored is what the chain says. */
export async function lookupTransferAction(f: FormData): Promise<void> {
  const { user, db } = await requireAdmin("orders.write");
  const raw = str(f, "txHash");
  if (!/^(0x)?[0-9a-fA-F]{64}$/.test(raw)) redirect(flash(DEPOSITS, "err", "That is not a transaction hash."));
  const txHash = raw.replace(/^0x/i, "").toLowerCase();
  const token = process.env.MARKET_WORKER_TOKEN;
  const down = flash(DEPOSITS, "err", "Deposit monitoring is not reachable.");
  if (!token) redirect(down);
  let res: Response;
  try {
    res = await fetch(`${WORKER_URL}/v1/deposits/lookup`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ txHash }), signal: AbortSignal.timeout(20_000), cache: "no-store" });
  } catch {
    redirect(down);
  }
  if (res.status === 502) {
    const body = (await res.json().catch(() => null)) as { error?: string; message?: string } | null;
    redirect(flash(DEPOSITS, "err", body?.error === "LOOKUP_FAILED" && body.message ? `Lookup failed: ${String(body.message).slice(0, 200)}` : "Deposit monitoring is not reachable."));
  }
  if (!res.ok) redirect(down);
  const out = (await res.json().catch(() => null)) as { stored?: number; found?: number } | null;
  if (!out || typeof out.stored !== "number" || typeof out.found !== "number") redirect(down);
  await audit(db, user.email, "deposit.lookup", txHash, { found: out.found, stored: out.stored });
  revalidatePath(DEPOSITS);
  if (out.stored > 0) redirect(flash(DEPOSITS, "msg", `Found and stored ${out.stored} transfer(s). It is listed only if a LocaX order was placed in the day before it, or an unpaid one from the last 30 days has this amount.`));
  if (out.found > 0) redirect(flash(DEPOSITS, "msg", "Already stored. It is listed only if a LocaX order was placed in the day before it, or an unpaid one from the last 30 days has this amount."));
  redirect(flash(DEPOSITS, "err", "No confirmed USDT transfer to our addresses in that transaction."));
}
