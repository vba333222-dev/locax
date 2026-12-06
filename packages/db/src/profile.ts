/** A customer's own profile: validation shared by the database layer, the API and the account page. Pure: no imports. */

export type ContactChannel = "whatsapp" | "telegram";
export type Profile = { fullName: string | null; contactChannel: ContactChannel | null; contact: string | null; country: string | null };
export type ProfileField = "fullName" | "contact" | "country";

/** ISO 3166-1 alpha-2, all 249 officially assigned codes. */
export const COUNTRY_CODES: readonly string[] = (
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ " +
  "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
  "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP " +
  "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT " +
  "MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW " +
  "SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG " +
  "UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW"
).split(" ");
const COUNTRIES = new Set(COUNTRY_CODES);

const FIELDS: ProfileField[] = ["fullName", "contact", "country"];
const blank = (v: unknown) => v === null || (typeof v === "string" && v.trim() === "");

/** "+61 412-345-890" → "+61412345890"; Indonesian local "0812…" → "+62812…". Null when it is not a phone number. */
function phone(raw: string): string | null {
  const s = raw.replace(/[\s\-().]/g, "");
  const intl = s.startsWith("0") ? `+62${s.slice(1)}` : s;
  return /^\+\d{8,15}$/.test(intl) ? intl : null;
}

function contactOf(channel: unknown, raw: string): string | null {
  if (channel === "whatsapp") return phone(raw);
  if (channel !== "telegram") return null;
  const s = raw.trim();
  if (/^\+?[\d\s\-().]+$/.test(s)) return phone(s);
  const handle = s.replace(/^@/, "");
  return /^[A-Za-z0-9_]{5,32}$/.test(handle) ? `@${handle}` : null;
}

/** Validates the fields present in `input`; empty or null clears a field. Channel and contact travel together. */
export function parseProfile(input: unknown): { ok: true; patch: Partial<Profile> } | { ok: false; fields: ProfileField[] } {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return { ok: false, fields: [...FIELDS] };
  const o = input as Record<string, unknown>;
  const patch: Partial<Profile> = {};
  const bad = new Set<ProfileField>();

  if ("fullName" in o) {
    if (blank(o.fullName)) patch.fullName = null;
    else if (typeof o.fullName === "string" && o.fullName.trim().length >= 2 && o.fullName.trim().length <= 80) patch.fullName = o.fullName.trim();
    else bad.add("fullName");
  }

  if ("contactChannel" in o || "contact" in o) {
    if (blank(o.contact) && "contact" in o && (blank(o.contactChannel) || o.contactChannel === "whatsapp" || o.contactChannel === "telegram")) {
      patch.contactChannel = null;
      patch.contact = null;
    } else {
      const c = typeof o.contact === "string" ? contactOf(o.contactChannel, o.contact) : null;
      if (c) {
        patch.contactChannel = o.contactChannel as ContactChannel;
        patch.contact = c;
      } else bad.add("contact");
    }
  }

  if ("country" in o) {
    if (blank(o.country)) patch.country = null;
    else if (typeof o.country === "string" && COUNTRIES.has(o.country.trim().toUpperCase())) patch.country = o.country.trim().toUpperCase();
    else bad.add("country");
  }

  return bad.size ? { ok: false, fields: FIELDS.filter((f) => bad.has(f)) } : { ok: true, patch };
}
