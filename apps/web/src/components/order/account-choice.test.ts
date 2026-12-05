import { describe, expect, it } from "vitest";
import { accountChoice } from "./account-choice";

const ready = (balanceIdr: string) => ({ status: "ready" as const, data: { balanceIdr } });

describe("order form account choice", () => {
  it("a signed-in customer is signed in even when their account could not be loaded (the server decides ATM)", () => {
    expect(accountChoice(true, { status: "error" }, true)).toEqual({ signedIn: true, balanceIdr: "0", use: false });
    expect(accountChoice(true, { status: "loading" }, true)).toEqual({ signedIn: true, balanceIdr: "0", use: false });
  });
  it("uses the balance only when there is one and the switch is on", () => {
    expect(accountChoice(true, ready("12050"), true)).toEqual({ signedIn: true, balanceIdr: "12050", use: true });
    expect(accountChoice(true, ready("12050"), false)).toEqual({ signedIn: true, balanceIdr: "12050", use: false });
    expect(accountChoice(true, ready("0"), true)).toEqual({ signedIn: true, balanceIdr: "0", use: false });
    expect(accountChoice(false, { status: "signedOut" }, true)).toEqual({ signedIn: false, balanceIdr: "0", use: false });
  });
});
