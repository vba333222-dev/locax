import { NextRequest, type NextFetchEvent } from "next/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

// The real Clerk middleware with a development key: for a full page load it redirects to another site (the "handshake").
let proxy: typeof import("./proxy").proxy;
beforeAll(async () => {
  vi.stubEnv("DATABASE_URL", "postgres://unused");
  vi.stubEnv("RATE_MODE", "live");
  vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", `pk_test_${Buffer.from("example.clerk.accounts.dev$").toString("base64")}`);
  vi.stubEnv("CLERK_SECRET_KEY", "sk_test_unused");
  vi.stubEnv("NEXT_PUBLIC_CLERK_TELEMETRY_DISABLED", "1");
  vi.resetModules();
  ({ proxy } = await import("./proxy"));
  return () => vi.unstubAllEnvs();
});

const open = async (url: string, cookie = "") =>
  (await proxy(new NextRequest(url, { headers: { "sec-fetch-dest": "document", accept: "text/html", cookie } }), {} as NextFetchEvent))!;

describe("proxy with customer accounts on", () => {
  // Coming back from another site drops the SameSite=Strict admin cookie, so a detour here signs the operator out.
  it("opens an admin page for a signed-in operator without a detour to Clerk", async () => {
    const res = await open("https://control.example.com/admin/finance", "locax_admin=token");
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("sends an operator with no session to our own login", async () => {
    const res = await open("https://control.example.com/admin/finance");
    expect(res.headers.get("location")).toBe("https://control.example.com/admin/login");
  });

  it("still runs Clerk on the public site", async () => {
    const res = await open("https://example.com/en");
    expect(res.headers.get("location")).toContain("example.clerk.accounts.dev/v1/client/handshake");
  });
});
