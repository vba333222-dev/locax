import { describe, expect, it } from "vitest";
import { accountChoice, prefillFrom } from "./account-choice";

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

describe("order form prefill from the profile", () => {
  const profile = { fullName: "Sarah Mitchell", contactChannel: "whatsapp" as const, contact: "+61412345890", country: "AU" };
  it("fills empty name and contact", () => {
    expect(prefillFrom({}, { email: "sarah@x.com", profile })).toEqual({ name: "Sarah Mitchell", contact: "+61412345890" });
  });
  it("falls back to the account email for the contact, and skips a missing name", () => {
    expect(prefillFrom({}, { email: "sarah@x.com", profile: { ...profile, fullName: null, contactChannel: null, contact: null } })).toEqual({ contact: "sarah@x.com" });
  });
  it("never overwrites what the customer already typed", () => {
    expect(prefillFrom({ name: "Typed", contact: "  " }, { email: "sarah@x.com", profile })).toEqual({ name: "Typed", contact: "+61412345890" });
    expect(prefillFrom({ name: "Typed", bank: "BCA" }, { email: "sarah@x.com", profile })).toEqual({ name: "Typed", bank: "BCA", contact: "+61412345890" });
  });
});
