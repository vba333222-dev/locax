import { describe, expect, it } from "vitest";
import { clerkCode } from "./clerk-error";

describe("reading a Clerk error code", () => {
  it("finds the code whatever shape the error has", () => {
    expect(clerkCode({ errors: [{ code: "sign_up_if_missing_transfer" }] })).toBe("sign_up_if_missing_transfer");
    expect(clerkCode({ code: "form_code_incorrect" })).toBe("form_code_incorrect");
    expect(clerkCode({ errors: [], code: "api_response_error", status: 422 })).toBe("api_response_error");
    expect(clerkCode({ cause: { errors: [{ code: "verification_expired" }] } })).toBe("verification_expired");
  });
  it("is undefined for nothing or junk", () => {
    expect(clerkCode(null)).toBeUndefined();
    expect(clerkCode(new Error("x"))).toBeUndefined();
    expect(clerkCode("oops")).toBeUndefined();
  });
});
