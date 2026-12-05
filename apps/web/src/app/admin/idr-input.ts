/** Whole rupiah as staff type it: "12050", "12.050" or "1,250,000" (groups of three only). "1.5" is refused, never read as 15. */
export function parseIdrInput(raw: string, opts: { signed?: boolean } = {}): string | null {
  const s = raw.trim().replace(/\s+/g, "");
  const m = s.match(opts.signed ? /^(-?)(\d{1,3}(?:([.,])\d{3})?(?:\3\d{3})*|\d+)$/ : /^()(\d{1,3}(?:([.,])\d{3})?(?:\3\d{3})*|\d+)$/);
  return m ? `${m[1]}${m[2]!.replace(/[.,]/g, "")}` : null;
}
