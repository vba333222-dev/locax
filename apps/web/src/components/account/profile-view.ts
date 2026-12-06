import { COUNTRY_CODES, parseProfile, type ContactChannel, type Profile, type ProfileField } from "@locax/db/profile";
import type { Locale } from "@/i18n/config";

/** "AU" → 🇦🇺 (regional indicator symbols); "" when there is no country. */
export const flagOf = (code: string | null) => (code ? String.fromCodePoint(...[...code.toUpperCase()].map((ch) => 0x1f1a5 + ch.charCodeAt(0))) : "");

const cache = new Map<string, { code: string; name: string; flag: string }[]>();

/** Every country with its name in the page's language, sorted for that language. */
export function countryOptions(locale: Locale) {
  let list = cache.get(locale);
  if (!list) {
    const names = new Intl.DisplayNames([locale], { type: "region" });
    list = COUNTRY_CODES.map((code) => ({ code, name: names.of(code) ?? code, flag: flagOf(code) })).sort((a, b) => a.name.localeCompare(b.name, locale));
    cache.set(locale, list);
  }
  return list;
}

/** For the card, which may be on screen in public: "+61412345890" → "+61412 •• 890". Telegram handles stay as they are; short drafts are shown as typed. */
export function maskContact(channel: ContactChannel | null, contact: string | null) {
  if (!contact) return "";
  if (!/^[+\d][\d\s\-().]*$/.test(contact.trim())) return channel === "telegram" ? `@${contact.trim().replace(/^@/, "")}` : contact;
  const n = contact.replace(/[^\d+]/g, "");
  return n.length > 8 ? `${n.slice(0, 6)} •• ${n.slice(-3)}` : n;
}

export class SaveError extends Error {
  constructor(public fields: ProfileField[]) {
    super("save failed");
  }
}

/** PATCH the profile. keepalive: a save started as the tab closes (pagehide) still reaches the server. */
export async function patchProfile(body: Partial<Profile>, fetchFn: typeof fetch = fetch) {
  const r = await fetchFn("/api/account/profile", { method: "PATCH", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (r.ok) return;
  const fields = r.status === 400 ? (((await r.json().catch(() => null)) as { detail?: { fields?: ProfileField[] } } | null)?.detail?.fields ?? []) : [];
  throw new SaveError(fields);
}

/** While typing, save only values the server will take; a half-typed number waits for blur, so no error appears mid-word. */
export const draftReady = (body: Partial<Profile>) => parseProfile(body).ok;
