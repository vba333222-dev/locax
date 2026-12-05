import { describe, expect, it } from "vitest";
import { atmPreview } from "./atm";

describe("ATM preview in the calculator", () => {
  it("splits whole notes from the remainder when accounts are on and ATM is chosen", () => {
    expect(atmPreview({ payoutIdr: "18012050", method: "atm", accounts: true, noteIdr: "100000" })).toEqual({ atmIdr: "18000000", remainderIdr: "12050", noteIdr: "100000" });
  });
  it("shows nothing for other methods, without accounts, or without a quote", () => {
    expect(atmPreview({ payoutIdr: "18012050", method: "bank", accounts: true, noteIdr: "100000" })).toBeNull();
    expect(atmPreview({ payoutIdr: "18012050", method: "atm", accounts: false, noteIdr: "100000" })).toBeNull();
    expect(atmPreview({ payoutIdr: null, method: "atm", accounts: true, noteIdr: "100000" })).toBeNull();
    expect(atmPreview({ payoutIdr: "18012050", method: "atm", accounts: true, noteIdr: undefined })).toBeNull();
  });
});
