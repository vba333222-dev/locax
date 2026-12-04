/** An order reference: LX- and two groups of five Crockford base32 characters. Same rule as the API. */
export const REFERENCE = /^LX-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/;

const crockford = (s: string) =>
  s
    .toUpperCase()
    .replace(/[IL]/g, "1")
    .replace(/O/g, "0")
    .replace(/[^0-9A-HJKMNP-TV-Z]/g, "");

/** What the track field shows while typing: "lx7k2m9q" -> "LX-7K2M9-Q". */
export function normalizeReference(raw: string): string {
  const up = raw.trim().toUpperCase();
  if (up === "L") return "LX-"; // the first key of a typed "LX-", not the digit 1
  // the prefix is printed by the field; strip a typed one before the look-alike mapping turns its L into 1
  const body = crockford(up.startsWith("LX") ? up.slice(2) : up).slice(0, 10);
  return `LX-${body.slice(0, 5)}${body.length > 5 ? `-${body.slice(5)}` : ""}`;
}

/** A complete reference found anywhere in pasted text or an order link, or null. */
export function extractReference(raw: string): string | null {
  const m = raw.toUpperCase().match(/LX-?([0-9A-Z]{5})-?([0-9A-Z]{5})/);
  if (!m) return null;
  const ref = normalizeReference(`${m[1]}${m[2]}`);
  return REFERENCE.test(ref) ? ref : null;
}

/**
 * What a paste into the track field becomes: a whole reference found anywhere wins; else a partial "LX-…" taken
 * out of the surrounding words; else the pasted characters are added after what is already typed.
 */
export function pastedReference(current: string, pasted: string): string {
  const whole = extractReference(pasted);
  if (whole) return whole;
  const partial = pasted.toUpperCase().match(/LX-?[0-9A-Z]{1,5}(?:-?[0-9A-Z]{1,5})?/);
  if (partial) return normalizeReference(partial[0]);
  return normalizeReference(`${current}${pasted}`);
}
