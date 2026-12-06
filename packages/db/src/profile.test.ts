import { describe, expect, it } from "vitest";
import { COUNTRY_CODES, parseProfile } from "./profile";

const ok = (input: unknown) => {
  const r = parseProfile(input);
  if (!r.ok) throw new Error(`expected ok, got ${r.fields.join(",")}`);
  return r.patch;
};
const bad = (input: unknown) => {
  const r = parseProfile(input);
  if (r.ok) throw new Error("expected an error");
  return r.fields;
};

describe("parseProfile", () => {
  it("trims names, bounds their length, and clears on empty", () => {
    expect(ok({ fullName: "  Sarah Mitchell " })).toEqual({ fullName: "Sarah Mitchell" });
    expect(bad({ fullName: "S" })).toEqual(["fullName"]);
    expect(bad({ fullName: "x".repeat(81) })).toEqual(["fullName"]);
    expect(ok({ fullName: "" })).toEqual({ fullName: null });
    expect(ok({ fullName: null })).toEqual({ fullName: null });
  });

  it("normalises WhatsApp numbers, including Indonesian local ones", () => {
    expect(ok({ contactChannel: "whatsapp", contact: "+61 412-345-890" })).toEqual({ contactChannel: "whatsapp", contact: "+61412345890" });
    expect(ok({ contactChannel: "whatsapp", contact: "0812 3456 789" }).contact).toBe("+628123456789");
    expect(ok({ contactChannel: "whatsapp", contact: "+62 (812) 3456-789" }).contact).toBe("+628123456789");
    expect(bad({ contactChannel: "whatsapp", contact: "12345" })).toEqual(["contact"]);
    expect(bad({ contactChannel: "whatsapp", contact: "@sarah_bali" })).toEqual(["contact"]);
  });

  it("accepts Telegram handles (stored with @) and phone numbers", () => {
    expect(ok({ contactChannel: "telegram", contact: "sarah_bali" }).contact).toBe("@sarah_bali");
    expect(ok({ contactChannel: "telegram", contact: " @Sarah_Bali " }).contact).toBe("@Sarah_Bali");
    expect(bad({ contactChannel: "telegram", contact: "@abc" })).toEqual(["contact"]);
    expect(ok({ contactChannel: "telegram", contact: "+61412345890" }).contact).toBe("+61412345890");
  });

  it("sets channel and contact together, or clears both", () => {
    expect(bad({ contactChannel: "whatsapp" })).toEqual(["contact"]);
    expect(bad({ contact: "+61412345890" })).toEqual(["contact"]);
    expect(bad({ contactChannel: "signal", contact: "+61412345890" })).toEqual(["contact"]);
    expect(ok({ contactChannel: null, contact: null })).toEqual({ contactChannel: null, contact: null });
    expect(ok({ contactChannel: "whatsapp", contact: "" })).toEqual({ contactChannel: null, contact: null });
  });

  it("takes ISO country codes in any case", () => {
    expect(ok({ country: "au" })).toEqual({ country: "AU" });
    expect(bad({ country: "XX" })).toEqual(["country"]);
    expect(ok({ country: "" })).toEqual({ country: null });
    expect(COUNTRY_CODES).toContain("ID");
    expect(COUNTRY_CODES).toContain("AU");
    expect(COUNTRY_CODES.length).toBeGreaterThanOrEqual(249);
    expect(new Set(COUNTRY_CODES).size).toBe(COUNTRY_CODES.length);
  });

  it("lists every bad field, ignores unknown keys, refuses non-objects", () => {
    expect(bad({ fullName: "S", country: "XX", contactChannel: "whatsapp", contact: "1" })).toEqual(["fullName", "contact", "country"]);
    expect(ok({ fullName: "Sarah Mitchell", admin: true })).toEqual({ fullName: "Sarah Mitchell" });
    expect(bad("nope")).toEqual(["fullName", "contact", "country"]);
    expect(bad(null)).toEqual(["fullName", "contact", "country"]);
    expect(bad({ fullName: 42 })).toEqual(["fullName"]);
  });
});
