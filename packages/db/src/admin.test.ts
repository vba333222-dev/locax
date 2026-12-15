import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { can, createAdmin, disableAdmin, getSession, hashPassword, login, logout, LOCK_MS, revokeAdminSessions, SESSION_MS, setAdminPassword, setAdminRole, verifyPassword } from "./admin";
import type { Db } from "./client";
import { decryptJson } from "./crypto";
import { adminSessions, adminUsers, auditLog } from "./schema";
import { getSetting, parseTelegramHandle, parseWhatsAppNumber, setSetting, SettingError } from "./settings";
import { createTestDb } from "./testing";
import { base32Decode, base32Encode, hotp, totpStep, verifyTotp } from "./totp";

let db: Db;
let close: () => Promise<void>;
const key = randomBytes(32);
const PW = "correct horse battery staple";
const t0 = new Date("2026-12-01T10:00:00Z");

beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => {
  await db.delete(adminSessions);
  await db.delete(adminUsers);
  await db.delete(auditLog);
});

const L = (over: object = {}) => ({ email: "owner@locax.test", password: PW, requireTotp: false, key, now: t0, ...over });

describe("passwords", () => {
  it("hashes with scrypt, verifies, rejects wrong and malformed", async () => {
    const h = await hashPassword(PW);
    expect(h).toMatch(/^scrypt\$32768\$8\$1\$/);
    expect(await hashPassword(PW)).not.toBe(h); // random salt
    expect(await verifyPassword(PW, h)).toBe(true);
    expect(await verifyPassword("wrong", h)).toBe(false);
    expect(await verifyPassword(PW, "garbage")).toBe(false);
  });
  it("refuses weak passwords and bad emails", async () => {
    await expect(createAdmin(db, { email: "a@b.co", password: "short", role: "owner" })).rejects.toThrow(/12 characters/);
    await expect(createAdmin(db, { email: "nope", password: PW, role: "owner" })).rejects.toThrow(/email/);
    await expect(createAdmin(db, { email: "a@b.co", password: PW, role: "root" as never })).rejects.toThrow(/role/);
    await expect(createAdmin(db, { email: "fin@b.co", password: PW, role: "finance" as never })).resolves.toMatchObject({ id: expect.any(String) });
  });
});

describe("login and sessions", () => {
  it("logs in, the session works until it expires, logout kills it", async () => {
    await createAdmin(db, { email: "Owner@Locax.test", password: PW, role: "owner" });
    const r = await login(db, L());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.user).toMatchObject({ email: "owner@locax.test", role: "owner" });
    expect(await getSession(db, r.token, t0)).toMatchObject({ role: "owner" });
    expect(await getSession(db, r.token, new Date(t0.getTime() + SESSION_MS - 1))).not.toBeNull();
    expect(await getSession(db, r.token, new Date(t0.getTime() + SESSION_MS + 1))).toBeNull();
    await logout(db, r.token);
    expect(await getSession(db, r.token, t0)).toBeNull();
  });
  it("stores only a hash of the session token", async () => {
    await createAdmin(db, { email: "owner@locax.test", password: PW, role: "owner" });
    const r = await login(db, L());
    if (!r.ok) throw new Error("login failed");
    const rows = await db.select().from(adminSessions);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.idHash).not.toBe(r.token);
    expect(JSON.stringify(rows)).not.toContain(r.token);
  });
  it("wrong password and unknown user give the same answer, and are audited without the password", async () => {
    await createAdmin(db, { email: "owner@locax.test", password: PW, role: "owner" });
    expect(await login(db, L({ password: "wrong password here" }))).toEqual({ ok: false, reason: "INVALID" });
    expect(await login(db, L({ email: "ghost@locax.test" }))).toEqual({ ok: false, reason: "INVALID" });
    const log = JSON.stringify(await db.select().from(auditLog));
    expect(log).toContain("login.fail");
    expect(log).not.toContain("wrong password here");
  });
  it("locks the account after 5 failures, even for the right password, then unlocks", async () => {
    await createAdmin(db, { email: "owner@locax.test", password: PW, role: "owner" });
    for (let i = 0; i < 5; i++) await login(db, L({ password: "nope nope nope nope" }));
    expect(await login(db, L())).toEqual({ ok: false, reason: "LOCKED" });
    expect((await login(db, L({ now: new Date(t0.getTime() + LOCK_MS + 1) }))).ok).toBe(true);
    expect((await db.select().from(auditLog)).some((l) => l.action === "login.lockout")).toBe(true);
  });
  it("disabled users cannot log in and lose their sessions", async () => {
    await createAdmin(db, { email: "owner@locax.test", password: PW, role: "owner" });
    const r = await login(db, L());
    if (!r.ok) throw new Error("x");
    await disableAdmin(db, "owner@locax.test", "root");
    expect(await getSession(db, r.token, t0)).toBeNull();
    expect(await login(db, L())).toEqual({ ok: false, reason: "INVALID" });
  });
  it("ends every session when the password or role changes, and only for that admin", async () => {
    await createAdmin(db, { email: "owner@locax.test", password: PW, role: "owner" });
    await createAdmin(db, { email: "other@locax.test", password: PW, role: "viewer" });
    const a = await login(db, L());
    const a2 = await login(db, L());
    const o = await login(db, { ...L(), email: "other@locax.test" });
    if (!a.ok || !a2.ok || !o.ok) throw new Error("x");
    await setAdminPassword(db, "owner@locax.test", "a brand new passphrase", "root");
    expect(await getSession(db, a.token, t0)).toBeNull();
    expect(await getSession(db, a2.token, t0)).toBeNull();
    expect(await getSession(db, o.token, t0)).not.toBeNull();
    const b = await login(db, { ...L(), password: "a brand new passphrase" });
    if (!b.ok) throw new Error("x");
    await setAdminRole(db, "owner@locax.test", "viewer", "root");
    expect(await getSession(db, b.token, t0)).toBeNull();
    expect(await revokeAdminSessions(db, o.user.id)).toBe(1);
    await expect(setAdminPassword(db, "owner@locax.test", "short", "root")).rejects.toThrow();
  });
  it("rejects junk session tokens", async () => {
    for (const t of [undefined, "", "short", "x".repeat(200)]) expect(await getSession(db, t)).toBeNull();
  });
});

describe("TOTP", () => {
  it("matches the RFC 6238 SHA-1 test vectors (last 6 digits)", () => {
    const secret = base32Encode(Buffer.from("12345678901234567890"));
    const vec: Array<[number, string]> = [[59, "287082"], [1111111109, "081804"], [1111111111, "050471"], [1234567890, "005924"], [2000000000, "279037"], [20000000000, "353130"]];
    for (const [sec, code] of vec) expect(hotp(secret, Math.floor(sec / 30))).toBe(code);
  });
  it("base32 round-trips", () => {
    const b = randomBytes(20);
    expect(base32Decode(base32Encode(b)).equals(b)).toBe(true);
  });
  it("accepts ±1 step drift, rejects others, and blocks replay", () => {
    const secret = base32Encode(randomBytes(20));
    const now = t0.getTime();
    const cur = totpStep(now);
    expect(verifyTotp(secret, hotp(secret, cur), now, null)).toBe(cur);
    expect(verifyTotp(secret, hotp(secret, cur - 1), now, null)).toBe(cur - 1);
    expect(verifyTotp(secret, hotp(secret, cur + 1), now, null)).toBe(cur + 1);
    expect(verifyTotp(secret, hotp(secret, cur - 2), now, null)).toBeNull();
    expect(verifyTotp(secret, hotp(secret, cur), now, cur)).toBeNull(); // replay
    expect(verifyTotp(secret, "12345", now, null)).toBeNull();
    expect(verifyTotp(secret, "abcdef", now, null)).toBeNull();
  });
  it("login requires the code when enrolled; replayed code is refused; secret is encrypted at rest", async () => {
    const { totpSecret } = await createAdmin(db, { email: "owner@locax.test", password: PW, role: "owner", withTotp: true, key });
    expect(await login(db, L())).toEqual({ ok: false, reason: "TOTP_REQUIRED" });
    expect(await login(db, L({ totp: "000000" }))).toEqual({ ok: false, reason: "INVALID" });
    const code = hotp(totpSecret!, totpStep(t0.getTime()));
    expect((await login(db, L({ totp: code }))).ok).toBe(true);
    expect(await login(db, L({ totp: code }))).toEqual({ ok: false, reason: "INVALID" });
    const [u] = await db.select().from(adminUsers).where(eq(adminUsers.email, "owner@locax.test"));
    expect(u!.totpSecretEnc).not.toContain(totpSecret!);
    expect(decryptJson(u!.totpSecretEnc!, key)).toBe(totpSecret);
  });
  it("when 2FA is mandatory, operators/owners without it cannot log in; viewers can", async () => {
    await createAdmin(db, { email: "owner@locax.test", password: PW, role: "owner" });
    await createAdmin(db, { email: "view@locax.test", password: PW, role: "viewer" });
    expect(await login(db, L({ requireTotp: true }))).toEqual({ ok: false, reason: "TOTP_NOT_SET_UP" });
    expect((await login(db, L({ email: "view@locax.test", requireTotp: true }))).ok).toBe(true);
  });
});

describe("permissions", () => {
  it("roles are least-privilege", () => {
    expect(can("viewer", "orders.read")).toBe(true);
    expect(can("viewer", "orders.write")).toBe(false);
    expect(can("viewer", "payout.read")).toBe(false);
    expect(can("operator", "orders.write")).toBe(true);
    expect(can("operator", "settings.write")).toBe(false);
    expect(can("owner", "settings.write")).toBe(true);
    expect(can("hacker", "orders.read")).toBe(false);
    expect(can("owner", "finance.write")).toBe(true);
    expect(can("owner", "finance.read")).toBe(true);
    expect(can("operator", "finance.read")).toBe(false);
    expect(can("viewer", "finance.read")).toBe(false);
    expect(can("finance", "finance.write")).toBe(true);
    expect(can("finance", "reports.create")).toBe(true);
    expect(can("finance", "reports.verify")).toBe(true);
    expect(can("finance", "orders.read")).toBe(true);
    expect(can("finance", "orders.write")).toBe(false);
    expect(can("finance", "settings.write")).toBe(false);
    expect(can("finance", "payout.read")).toBe(false);
    expect(can("owner", "reports.verify")).toBe(true);
    expect(can("operator", "reports.create")).toBe(false);
  });
});

describe("rate_config setting", () => {
  it("validates, stores, and null clears back to env defaults", async () => {
    await expect(setSetting(db, "rate_config", { priority: ["indodax"], mode: { type: "auto" }, basis: "avg" as never, staleMs: 30000, sanityBandPct: "2", discrepancyAction: "warn" }, "o")).rejects.toThrow(SettingError);
    await expect(setSetting(db, "rate_config", { priority: ["indodax"], mode: { type: "auto" }, basis: "bid", staleMs: 10, sanityBandPct: "2", discrepancyAction: "warn" }, "o")).rejects.toThrow(SettingError);
    const v = { priority: ["tokocrypto", "indodax"] as ("indodax" | "tokocrypto")[], mode: { type: "manual" as const, source: "tokocrypto" as const }, basis: "mid" as const, staleMs: 20000, sanityBandPct: "1.5", discrepancyAction: "block" as const };
    await setSetting(db, "rate_config", v, "o");
    expect(await getSetting(db, "rate_config")).toEqual(v);
    await setSetting(db, "rate_config", null, "o");
    expect(await getSetting(db, "rate_config")).toBeNull();
  });
});

describe("support_telegram setting", () => {
  it("reads a username from the ways people write it", () => {
    expect(parseTelegramHandle("@locax_cs")).toBe("locax_cs");
    expect(parseTelegramHandle(" locax_cs ")).toBe("locax_cs");
    expect(parseTelegramHandle("https://t.me/locax_cs")).toBe("locax_cs");
    expect(parseTelegramHandle("t.me/locax_cs/")).toBe("locax_cs");
    expect(parseTelegramHandle("abc")).toBeNull();
    expect(parseTelegramHandle("not a name!")).toBeNull();
    expect(parseTelegramHandle("https://evil.example/locax_cs")).toBeNull();
  });
  it("defaults to none, stores a username, refuses junk, and null clears it", async () => {
    expect(await getSetting(db, "support_telegram")).toBeNull();
    await expect(setSetting(db, "support_telegram", "x y", "o")).rejects.toThrow(SettingError);
    await setSetting(db, "support_telegram", "locax_cs", "o");
    expect(await getSetting(db, "support_telegram")).toBe("locax_cs");
    await setSetting(db, "support_telegram", null, "o");
    expect(await getSetting(db, "support_telegram")).toBeNull();
  });
});

describe("support_whatsapp setting", () => {
  it("reads an international number however it is spaced, and refuses one without a country code", () => {
    expect(parseWhatsAppNumber(" +40 771-891.854 ")).toBe("+40771891854");
    for (const bad of ["", "0771891854", "40771891854", "+0771891854", "+40 abc", "+123"]) expect(parseWhatsAppNumber(bad)).toBeNull();
  });
  it("starts with the LocaX number, stores another, refuses junk, and empty removes the button", async () => {
    expect(await getSetting(db, "support_whatsapp")).toBe("+40771891854");
    await expect(setSetting(db, "support_whatsapp", "12", "o")).rejects.toThrow(SettingError);
    await setSetting(db, "support_whatsapp", "+6281234567890", "o");
    expect(await getSetting(db, "support_whatsapp")).toBe("+6281234567890");
    await setSetting(db, "support_whatsapp", "", "o");
    expect(await getSetting(db, "support_whatsapp")).toBe("");
  });
});
