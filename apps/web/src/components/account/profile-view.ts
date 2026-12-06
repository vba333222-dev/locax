import { COUNTRY_CODES, type ContactChannel } from "@locax/db/profile";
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
