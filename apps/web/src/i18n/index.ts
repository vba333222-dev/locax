import type { Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";
import { en } from "./dictionaries/en";
import { ja } from "./dictionaries/ja";
import { ru } from "./dictionaries/ru";
import { zh } from "./dictionaries/zh";

const dictionaries: Record<Locale, Dictionary> = { en, ru, zh, ja };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Replace {placeholders} in a string. */
export function fmt(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
}

// Russian groups with a no-break space and uses a decimal comma; en, zh and ja use "," and ".".
const group = (int: string, locale: Locale) => int.replace(/\B(?=(\d{3})+(?!\d))/g, locale === "ru" ? "\u00a0" : ",");

/** Format a whole-rupiah decimal string for display, e.g. "Rp16,500,000". */
export function formatIdr(intString: string, locale: Locale): string {
  return "Rp" + group(intString, locale);
}

/** Format a plain decimal string (e.g. USDT) with locale grouping, no float conversion. */
export function formatDecimal(value: string, locale: Locale): string {
  const [int = "0", frac] = value.split(".");
  const g = group(int, locale);
  return frac ? `${g}${locale === "ru" ? "," : "."}${frac}` : g;
}
