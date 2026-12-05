import { describe, expect, it } from "vitest";
import { offeredMethods, pickMethod } from "./methods";

describe("payout methods offered in the calculator", () => {
  it("shows only the ones switched on in Admin, in the usual order; all of them when the server does not say", () => {
    expect(offeredMethods({ cash: true, bank: true, ewallet: true, atm: false })).toEqual(["cash", "bank", "ewallet"]);
    expect(offeredMethods(undefined)).toEqual(["cash", "bank", "ewallet", "atm"]);
  });
  it("keeps the customer's choice while it is offered, otherwise falls back to the first offered one", () => {
    expect(pickMethod("atm", ["cash", "bank", "ewallet"])).toBe("cash");
    expect(pickMethod("bank", ["cash", "bank"])).toBe("bank");
    expect(pickMethod("cash", ["bank", "ewallet"])).toBe("bank");
  });
});
