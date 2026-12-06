import { describe, expect, it } from "vitest";
import { countryOptions, draftReady, flagOf, maskContact, patchProfile } from "./profile-view";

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

describe("saving the profile", () => {
  it("uses keepalive, so a save started as the tab closes still arrives", async () => {
    const calls: [string, RequestInit][] = [];
    await patchProfile({ fullName: "Sarah" }, async (url, init) => (calls.push([String(url), init!]), new Response("{}")));
    expect(calls[0]![0]).toBe("/api/account/profile");
    expect(calls[0]![1]).toMatchObject({ method: "PATCH", keepalive: true, body: JSON.stringify({ fullName: "Sarah" }) });
  });
  it("names the refused fields on a 400, none otherwise", async () => {
    const r400 = async () => new Response(JSON.stringify({ error: "INVALID_INPUT", detail: { fields: ["contact"] } }), { status: 400 });
    await expect(patchProfile({ contact: "1" }, r400)).rejects.toMatchObject({ fields: ["contact"] });
    await expect(patchProfile({ contact: "1" }, async () => new Response("", { status: 500 }))).rejects.toMatchObject({ fields: [] });
  });
  it("autosaves while typing only once the value is valid (no error chips mid-typing)", () => {
    expect(draftReady({ contactChannel: "whatsapp", contact: "+61 412" })).toBe(false);
    expect(draftReady({ contactChannel: "whatsapp", contact: "+61 412 345 890" })).toBe(true);
    expect(draftReady({ fullName: "S" })).toBe(false);
    expect(draftReady({ fullName: "" })).toBe(true);
  });
});
