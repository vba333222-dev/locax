/**
 * Read what the visitor typed as a USDT amount without ever guessing.
 * Returns "" for empty, a canonical "1234.5" string, or null when the text is ambiguous or not a number.
 */
export function parseAmount(raw: string, locale: string): string | null {
  let s = raw.replace(/\s/g, "");
  if (s === "") return "";
  if (locale === "ru") s = s.replace(",", "."); // the comma is always the decimal mark, spaces group thousands
  else if (/^[1-9]\d{0,2}(,\d{3})+(\.\d*)?$/.test(s)) s = s.replaceAll(",", "");
  else if (/^\d+,\d{0,2}$/.test(s)) s = s.replace(",", "."); // "100,5" typed by a decimal-comma user
  return /^(\d{1,9}(\.\d{0,6})?|\.\d{1,6})$/.test(s) ? s.replace(/\.$/, "") : null;
}
