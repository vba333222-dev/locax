import { afterEach, describe, expect, it, vi } from "vitest";

const env = { DATABASE_URL: "postgres://x", RATE_MODE: "live", NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_Zm9vLmNsZXJrLmFjY291bnRzLmRldiQ", CLERK_SECRET_KEY: "sk_test_x", CLERK_WEBHOOK_SIGNING_SECRET: `whsec_${Buffer.from("0123456789abcdef0123456789abcdef").toString("base64")}`, RESEND_API_KEY: "re_x" };
const post = (headers: Record<string, string> = {}) => new Request("http://localhost/api/webhooks/clerk", { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify({ type: "email.created", data: { to_email_address: "a@x.com", delivered_by_clerk: false, data: { otp_code: "482913" } } }) });

afterEach(() => vi.unstubAllEnvs());

describe("Clerk webhook", () => {
  it("is not there while accounts are off", async () => {
    const { POST } = await import("./route");
    expect((await POST(post() as never)).status).toBe(404);
  });
  it("refuses an unsigned or forged event", async () => {
    for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
    const { POST } = await import("./route");
    expect((await POST(post() as never)).status).toBe(400);
    expect((await POST(post({ "svix-id": "msg_1", "svix-timestamp": String(Math.floor(Date.now() / 1000)), "svix-signature": "v1,Zm9yZ2Vk" }) as never)).status).toBe(400);
  });
});
