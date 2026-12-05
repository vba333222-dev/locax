import { describe, expect, it } from "vitest";
import { accountsConfigured, clerkOrigin } from "./accounts";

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
