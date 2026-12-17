import { describe, expect, it } from "vitest";
import { accountsConfigured, clerkCsp, clerkOrigin, signInProviders } from "./accounts";

const full = { DATABASE_URL: "postgres://x", RATE_MODE: "live", NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_Zm9vLmNsZXJrLmFjY291bnRzLmRldiQ", CLERK_SECRET_KEY: "sk_test_x" };

describe("accounts switch", () => {
  it("is on only with a database, live rates and both Clerk keys", () => {
    expect(accountsConfigured(full)).toBe(true);
    expect(accountsConfigured({})).toBe(false);
    for (const k of Object.keys(full)) expect(accountsConfigured({ ...full, [k]: undefined })).toBe(false);
    expect(accountsConfigured({ ...full, RATE_MODE: "demo" })).toBe(false);
  });
  it("reads the Clerk frontend API origin from the publishable key", () => {
    expect(clerkOrigin("pk_test_Zm9vLmNsZXJrLmFjY291bnRzLmRldiQ")).toBe("https://foo.clerk.accounts.dev");
    expect(clerkOrigin(`pk_live_${Buffer.from("clerk.loca.exchange$").toString("base64")}`)).toBe("https://clerk.loca.exchange");
    expect(clerkOrigin(undefined)).toBeNull();
    expect(clerkOrigin("pk_test_!!!")).toBeNull();
  });
});

describe("CSP sources for Clerk", () => {
  it("allow the frontend API, bot protection and Clerk's fraud protection hosts (on any port for connections)", () => {
    const c = clerkCsp("https://foo.clerk.accounts.dev");
    expect(c.script).toEqual(["https://foo.clerk.accounts.dev", "https://challenges.cloudflare.com", "https://*.protect.clerk.com"]);
    expect(c.connect).toEqual(["https://foo.clerk.accounts.dev", "https://*.protect.clerk.com:*"]);
    expect(c.img).toEqual(["https://foo.clerk.accounts.dev", "https://img.clerk.com"]);
    expect(c.frame).toEqual(["https://challenges.cloudflare.com", "https://*.protect.clerk.com"]);
  });
  it("adds nothing without Clerk", () => expect(clerkCsp(null)).toEqual({ script: [], connect: [], img: [], frame: [] }));
});

describe("signInProviders", () => {
  it("offers both unless the server names the ones that have credentials", () => {
    expect(signInProviders(undefined)).toEqual(["google", "apple"]);
    expect(signInProviders("google")).toEqual(["google"]);
    expect(signInProviders("")).toEqual([]);
    expect(signInProviders("apple, google, facebook")).toEqual(["google", "apple"]);
  });
});
