import { describe, expect, it } from "vitest";
import { getDictionary } from "@/i18n";
import { entryText, signedIdr, safeRedirect } from "./ledger";

const t = getDictionary("en").account;

describe("ledger copy", () => {
  it("says what each movement was, with the order when there is one", () => {
    expect(entryText({ kind: "atm_remainder", reference: "LX-AAAAA-BBBBB", note: null }, t)).toBe("ATM remainder from LX-AAAAA-BBBBB");
    expect(entryText({ kind: "order_use_return", reference: "LX-AAAAA-BBBBB", note: null }, t)).toBe("Back from LX-AAAAA-BBBBB (it did not go ahead)");
    expect(entryText({ kind: "adjustment", reference: null, note: "goodwill" }, t)).toBe("Correction by LocaX: goodwill");
    expect(entryText({ kind: "adjustment", adjustmentType: "other", reference: null, note: "goodwill" }, t)).toBe("Correction by LocaX: goodwill");
    expect(entryText({ kind: "adjustment", adjustmentType: "cash_payout", reference: null, note: "paid at the office" }, t)).toBe("Paid to you in cash: paid at the office");
    expect(entryText({ kind: "adjustment", adjustmentType: "compensation", reference: null, note: "sorry for the delay" }, t)).toBe("From LocaX: sorry for the delay");
    expect(entryText({ kind: "adjustment", adjustmentType: "order_correction", reference: "LX-ABCD", note: "remainder short" }, t)).toBe("Correction for LX-ABCD: remainder short");
    expect(entryText({ kind: "withdrawal_return", reference: null, note: "wrong number" }, t)).toBe("Withdrawal returned to your balance: wrong number");
  });
  it("signs amounts", () => {
    expect(signedIdr("12050", "en")).toBe("+Rp12,050");
    expect(signedIdr("-12050", "en")).toBe("−Rp12,050");
  });
});

describe("sign-in redirect", () => {
  it("only follows same-site paths", () => {
    expect(safeRedirect("/en/exchange/order?usdt=100", "en")).toBe("/en/exchange/order?usdt=100");
    for (const bad of [null, "", "https://evil.com", "//evil.com", "/\\evil.com", "javascript:alert(1)"]) expect(safeRedirect(bad, "en")).toBe("/en/account");
  });
});
