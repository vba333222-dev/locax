import { fmt, formatIdr } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

export type LedgerKind = keyof Dictionary["account"]["kinds"];
export type AdjustmentType = keyof Dictionary["account"]["adjustmentTypes"];
export type Entry = { id: number; kind: LedgerKind; adjustmentType?: AdjustmentType | null; amountIdr: string; reference: string | null; note: string | null; createdAt: string };

/** One plain sentence per ledger row; a reason written by LocaX staff is appended. */
export function entryText(e: Pick<Entry, "kind" | "adjustmentType" | "reference" | "note">, t: Dictionary["account"]): string {
  const template = e.kind === "adjustment" && e.adjustmentType ? t.adjustmentTypes[e.adjustmentType] : t.kinds[e.kind];
  const base = fmt(template ?? e.kind, { ref: e.reference ?? "" });
  return e.note ? `${base}: ${e.note}` : base;
}

export function signedIdr(amount: string, locale: Locale): string {
  return amount.startsWith("-") ? `−${formatIdr(amount.slice(1), locale)}` : `+${formatIdr(amount, locale)}`;
}

/** Where to go after signing in: a same-site path only, so the link cannot send people elsewhere. */
export function safeRedirect(raw: string | null, locale: Locale): string {
  return raw && /^\/(?![/\\])[^\s]*$/.test(raw) ? raw : localeHref(locale, "/account");
}
