import { and, eq, lt } from "drizzle-orm";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from "node:crypto";
import type { Db } from "./client";
import { decryptJson, encryptJson } from "./crypto";
import { ADMIN_ROLES, adminSessions, adminUsers, auditLog, type AdminRole } from "./schema";
import { newTotpSecret, verifyTotp } from "./totp";

const scrypt = (pw: string, salt: Buffer, len: number, opts: ScryptOptions) =>
  new Promise<Buffer>((res, rej) => scryptCb(pw, salt, len, opts, (e, k) => (e ? rej(e) : res(k))));

const P = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt, 32, P);
  return `scrypt$${P.N}$${P.r}$${P.p}$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [alg, n, r, p, salt, hash] = stored.split("$");
  if (alg !== "scrypt" || !n || !r || !p || !salt || !hash) return false;
  const want = Buffer.from(hash, "base64url");
  const got = await scrypt(pw, Buffer.from(salt, "base64url"), want.length, { N: Number(n), r: Number(r), p: Number(p), maxmem: 64 * 1024 * 1024 });
  return got.length === want.length && timingSafeEqual(got, want);
}

// Used to burn the same time for unknown emails, so response time does not reveal which accounts exist.
let dummyHash: Promise<string> | null = null;

export type Action = "orders.read" | "orders.write" | "payout.read" | "settings.write" | "users.write" | "audit.read" | "finance.read" | "finance.write" | "reports.create" | "reports.verify";
const PERMS: Record<AdminRole, readonly Action[]> = {
  viewer: ["orders.read", "audit.read"],
  operator: ["orders.read", "orders.write", "payout.read", "audit.read"],
  owner: ["orders.read", "orders.write", "payout.read", "settings.write", "users.write", "audit.read", "finance.read", "finance.write", "reports.create", "reports.verify"],
  // bookkeeping staff: reads orders, keeps the cash book and makes reports; never touches orders, payouts or settings
  finance: ["orders.read", "audit.read", "finance.read", "finance.write", "reports.create", "reports.verify"],
};
export const can = (role: string, action: Action) => (PERMS[role as AdminRole] ?? []).includes(action);

export interface AdminUser {
  id: string;
  email: string;
  role: AdminRole;
}

export const MAX_FAILED = 5;
export const LOCK_MS = 15 * 60_000;
export const SESSION_MS = 8 * 3600_000;
const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
const normEmail = (e: string) => e.trim().toLowerCase();

export async function createAdmin(db: Db, p: { email: string; password: string; role: AdminRole; withTotp?: boolean; key?: Buffer; actor?: string }): Promise<{ id: string; totpSecret?: string }> {
  const email = normEmail(p.email);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("invalid email");
  if (!ADMIN_ROLES.includes(p.role)) throw new Error("invalid role");
  if (p.password.length < 12) throw new Error("password must be at least 12 characters");
  let totpSecret: string | undefined;
  let enc: string | null = null;
  if (p.withTotp) {
    if (!p.key) throw new Error("encryption key required for TOTP");
    totpSecret = newTotpSecret();
    enc = encryptJson(totpSecret, p.key);
  }
  const [row] = await db.insert(adminUsers).values({ email, passwordHash: await hashPassword(p.password), role: p.role, totpSecretEnc: enc }).returning({ id: adminUsers.id });
  await db.insert(auditLog).values({ actor: p.actor ?? "cli", action: "admin.create", target: email, detail: { role: p.role, totp: !!p.withTotp } });
  return { id: row!.id, totpSecret };
}

export type LoginResult =
  | { ok: true; token: string; user: AdminUser; expiresAt: Date }
  | { ok: false; reason: "INVALID" | "LOCKED" | "TOTP_REQUIRED" | "TOTP_NOT_SET_UP" };

export async function login(db: Db, p: { email: string; password: string; totp?: string; requireTotp: boolean; key: Buffer; now?: Date; from?: { ip: string; device: string } }): Promise<LoginResult> {
  const now = p.now ?? new Date();
  const email = normEmail(p.email);
  const [u] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
  if (!u) {
    dummyHash ??= hashPassword("not-a-real-password");
    await verifyPassword(p.password, await dummyHash);
    await db.insert(auditLog).values({ actor: "unknown", action: "login.fail", target: email.slice(0, 200), detail: { reason: "unknown user", ...p.from } });
    return { ok: false, reason: "INVALID" };
  }
  if (u.disabled) return { ok: false, reason: "INVALID" };
  if (u.lockedUntil && u.lockedUntil.getTime() > now.getTime()) return { ok: false, reason: "LOCKED" };

  const fail = async (why: string) => {
    const n = u.failedAttempts + 1;
    const lock = n >= MAX_FAILED;
    await db.update(adminUsers).set({ failedAttempts: lock ? 0 : n, lockedUntil: lock ? new Date(now.getTime() + LOCK_MS) : null }).where(eq(adminUsers.id, u.id));
    await db.insert(auditLog).values({ actor: email, action: lock ? "login.lockout" : "login.fail", target: u.id, detail: { reason: why, ...p.from } });
    return { ok: false, reason: "INVALID" } as const;
  };

  if (!(await verifyPassword(p.password, u.passwordHash))) return fail("bad password");

  let step: number | null = null;
  if (u.totpSecretEnc) {
    if (!p.totp) return { ok: false, reason: "TOTP_REQUIRED" };
    step = verifyTotp(decryptJson<string>(u.totpSecretEnc, p.key), p.totp.replace(/\s/g, ""), now.getTime(), u.totpLastStep);
    if (step === null) return fail("bad totp");
  } else if (p.requireTotp && u.role !== "viewer") {
    return { ok: false, reason: "TOTP_NOT_SET_UP" };
  }

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(now.getTime() + SESSION_MS);
  await db.transaction(async (tx) => {
    await tx.update(adminUsers).set({ failedAttempts: 0, lockedUntil: null, ...(step !== null ? { totpLastStep: step } : {}) }).where(eq(adminUsers.id, u.id));
    await tx.insert(adminSessions).values({ idHash: sha256(token), userId: u.id, expiresAt, createdAt: now });
    await tx.insert(auditLog).values({ actor: email, action: "login.ok", target: u.id, detail: p.from ?? null });
  });
  return { ok: true, token, user: { id: u.id, email: u.email, role: u.role as AdminRole }, expiresAt };
}

export async function getSession(db: Db, token: string | undefined, now: Date = new Date()): Promise<AdminUser | null> {
  if (!token || token.length < 20 || token.length > 100) return null;
  const [row] = await db
    .select({ id: adminUsers.id, email: adminUsers.email, role: adminUsers.role, disabled: adminUsers.disabled, expiresAt: adminSessions.expiresAt })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminUsers.id, adminSessions.userId))
    .where(eq(adminSessions.idHash, sha256(token)));
  if (!row || row.disabled || row.expiresAt.getTime() <= now.getTime()) return null;
  return { id: row.id, email: row.email, role: row.role as AdminRole };
}

export async function logout(db: Db, token: string | undefined): Promise<void> {
  if (token) await db.delete(adminSessions).where(eq(adminSessions.idHash, sha256(token)));
}

export async function purgeExpiredSessions(db: Db, now: Date = new Date()): Promise<void> {
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, now));
}

export async function audit(db: Db, actor: string, action: string, target?: string, detail?: unknown): Promise<void> {
  await db.insert(auditLog).values({ actor, action, target: target ?? null, detail: detail ?? null });
}

/** Ends every session of one admin (password or role changed, or a token is suspected leaked). Returns how many were ended. */
export async function revokeAdminSessions(db: Db, userId: string): Promise<number> {
  return (await db.delete(adminSessions).where(eq(adminSessions.userId, userId)).returning({ id: adminSessions.idHash })).length;
}

async function adminByEmail(db: Db, email: string) {
  const [u] = await db.select({ id: adminUsers.id }).from(adminUsers).where(eq(adminUsers.email, normEmail(email)));
  if (!u) throw new Error("no such admin");
  return u;
}

export async function disableAdmin(db: Db, email: string, actor: string): Promise<void> {
  const e = normEmail(email);
  await db.update(adminUsers).set({ disabled: true }).where(eq(adminUsers.email, e));
  const [u] = await db.select({ id: adminUsers.id }).from(adminUsers).where(eq(adminUsers.email, e));
  if (u) await revokeAdminSessions(db, u.id);
  await audit(db, actor, "admin.disable", e);
}

export async function setAdminPassword(db: Db, email: string, password: string, actor: string): Promise<void> {
  if (password.length < 12) throw new Error("password must be at least 12 characters");
  const u = await adminByEmail(db, email);
  await db.update(adminUsers).set({ passwordHash: await hashPassword(password), failedAttempts: 0, lockedUntil: null }).where(eq(adminUsers.id, u.id));
  const ended = await revokeAdminSessions(db, u.id);
  await audit(db, actor, "admin.password", normEmail(email), { sessionsEnded: ended });
}

export async function setAdminRole(db: Db, email: string, role: AdminRole, actor: string): Promise<void> {
  if (!ADMIN_ROLES.includes(role)) throw new Error("invalid role");
  const u = await adminByEmail(db, email);
  await db.update(adminUsers).set({ role }).where(eq(adminUsers.id, u.id));
  const ended = await revokeAdminSessions(db, u.id);
  await audit(db, actor, "admin.role", normEmail(email), { role, sessionsEnded: ended });
}

export async function listAdmins(db: Db) {
  return db.select({ id: adminUsers.id, email: adminUsers.email, role: adminUsers.role, disabled: adminUsers.disabled, createdAt: adminUsers.createdAt }).from(adminUsers).orderBy(adminUsers.email);
}
