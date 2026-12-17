import { randomBytes } from "node:crypto";
import { asc } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { audit, createAdmin, login, MAX_FAILED } from "./admin";
import type { Db } from "./client";
import type { Mail } from "./mail";
import { notifyOps } from "./ops-notify";
import { adminSessions, adminUsers, auditLog } from "./schema";
import { createTestDb } from "./testing";

const key = randomBytes(32);
const from = { ip: "203.0.113.7", device: "Firefox on Ubuntu" };
const PASSWORD = "a-long-test-password";
const signIn = (password = PASSWORD) => login(db, { email: "owner@locax.test", password, requireTotp: false, key, from });

let db: Db;
let close: () => Promise<void>;
let sent: Mail[];
const send = async (m: Mail) => void sent.push(m);

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());
beforeEach(async () => {
  sent = [];
  await db.delete(adminSessions);
  await db.delete(adminUsers);
  await db.delete(auditLog);
  await createAdmin(db, { email: "owner@locax.test", password: PASSWORD, role: "owner" });
});

describe("admin sign-in alerts", () => {
  it("emails each sign-in once, with who, when, from which address and device", async () => {
    expect((await signIn()).ok).toBe(true);
    expect(await notifyOps(db, send, "ops@example.com")).toBe(1);
    expect(await notifyOps(db, send, "ops@example.com")).toBe(0);
    expect(sent[0]).toMatchObject({ to: "ops@example.com", subject: "LocaX Admin sign-in: owner@locax.test" });
    expect(sent[0]!.text).toContain("IP address: 203.0.113.7");
    expect(sent[0]!.text).toContain("Device: Firefox on Ubuntu");
    expect(sent[0]!.text).toMatch(/Time: \d\d \w{3} \d{4}, \d\d:\d\d WITA/);
    expect(sent[0]!.text).toContain("If this was not you");
  });

  it("emails a lockout, but not single wrong tries or other admin actions", async () => {
    await signIn("wrong");
    await audit(db, "owner@locax.test", "setting.update", "pricing");
    expect(await notifyOps(db, send, "ops@example.com")).toBe(0);
    for (let i = 1; i < MAX_FAILED; i++) await signIn("wrong");
    expect(await notifyOps(db, send, "ops@example.com")).toBe(1);
    expect(sent[0]!.subject).toBe("LocaX Admin LOCKED: owner@locax.test");
    expect(sent[0]!.text).toContain("IP address: 203.0.113.7");
  });

  it("every failed try is in the audit log with its address, also for an unknown account", async () => {
    await signIn("wrong");
    await login(db, { email: "nobody@locax.test", password: "x", requireTotp: false, key, from });
    const rows = await db.select().from(auditLog).orderBy(asc(auditLog.id));
    expect(rows.filter((r) => r.action === "login.fail").map((r) => r.detail)).toEqual([{ reason: "bad password", ...from }, { reason: "unknown user", ...from }]);
  });

  it("a failed send is retried with the same key", async () => {
    await signIn();
    const keys: string[] = [];
    await expect(notifyOps(db, async (m) => { keys.push(m.key); throw new Error("resend down"); }, "ops@example.com")).rejects.toThrow("resend down");
    expect(await notifyOps(db, send, "ops@example.com")).toBe(1);
    expect(sent[0]!.key).toBe(keys[0]);
  });
});
