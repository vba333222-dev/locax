import { describe, expect, it } from "vitest";
import { countryOptions, flagOf, maskContact } from "./profile-view";

describe("profile view helpers", () => {
  it("draws flags from country codes", () => {
    expect(flagOf("AU")).toBe("🇦🇺");
    expect(flagOf("id")).toBe("🇮🇩");
    expect(flagOf(null)).toBe("");
  });
  it("lists every country by its localised name, sorted", () => {
    const en = countryOptions("en");
    expect(en).toContainEqual({ code: "ID", name: "Indonesia", flag: "🇮🇩" });
    expect(en.length).toBeGreaterThanOrEqual(249);
    expect(en.map((c) => c.name)).toEqual([...en.map((c) => c.name)].sort((a, b) => a.localeCompare(b, "en")));
    expect(countryOptions("ja").find((c) => c.code === "JP")?.name).toBe("日本");
  });
  it("masks the middle of phone numbers only", () => {
    expect(maskContact("whatsapp", "+61412345890")).toBe("+61412 •• 890");
    expect(maskContact("telegram", "+628123456789")).toBe("+62812 •• 789");
    expect(maskContact("telegram", "@sarah_bali")).toBe("@sarah_bali");
    expect(maskContact("telegram", "sarah_bali")).toBe("@sarah_bali");
    expect(maskContact(null, null)).toBe("");
    // while typing, before the server normalises it
    expect(maskContact("whatsapp", "+61 412 345 890")).toBe("+61412 •• 890");
    expect(maskContact("whatsapp", "0812 3456 789")).toBe("081234 •• 789");
  });
});
