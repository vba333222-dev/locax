import { describe, expect, it, vi } from "vitest";
import { handleClerkEvent, renderOtpEmail } from "./otp-email";

const created = (over: Record<string, unknown> = {}) => ({ type: "email.created", data: { to_email_address: "a@x.com", delivered_by_clerk: false, data: { otp_code: "482913" }, ...over } });

describe("OTP email", () => {
  it("renders the code in the subject, the html and the text", () => {
    const m = renderOtpEmail("482913");
    expect(m.subject).toBe("Your LocaX code: 482913");
    expect(m.html).toContain("482913");
    expect(m.text).toContain("482913");
    expect(m.text).toMatch(/10 minutes/);
  });
  it("sends one email for a verification code Clerk does not deliver itself", async () => {
    const send = vi.fn(async () => {});
    expect(await handleClerkEvent(created(), send)).toBe("sent");
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ to: "a@x.com", subject: "Your LocaX code: 482913" }));
  });
  it("ignores other events, emails without a code, and emails Clerk already delivered", async () => {
    const send = vi.fn(async () => {});
    expect(await handleClerkEvent({ type: "user.created", data: {} }, send)).toBe("ignored");
    expect(await handleClerkEvent(created({ data: {} }), send)).toBe("ignored");
    expect(await handleClerkEvent(created({ delivered_by_clerk: true }), send)).toBe("ignored");
    expect(send).not.toHaveBeenCalled();
  });
  it("lets a send failure through, so Clerk retries", async () => {
    await expect(handleClerkEvent(created(), async () => { throw new Error("resend down"); })).rejects.toThrow("resend down");
  });
});
