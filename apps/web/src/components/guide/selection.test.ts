import { describe, expect, it } from "vitest";
import { chosen } from "./selection";

describe("chosen", () => {
  it("keeps a choice that is still offered", () => expect(chosen(["trc20", "bep20"], "bep20")).toBe("bep20"));
  it("falls back to the first option when live config drops the choice", () => expect(chosen(["bep20"], "trc20")).toBe("bep20"));
});
