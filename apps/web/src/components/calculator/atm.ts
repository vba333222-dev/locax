import { atmSplit } from "@locax/pricing";

/** What the ATM pays and what goes to the balance, shown only when accounts exist (otherwise ATM pays the full amount as before). */
export function atmPreview(p: { payoutIdr: string | null; method: string; accounts: boolean; noteIdr: string | undefined }): { atmIdr: string; remainderIdr: string; noteIdr: string } | null {
  if (p.method !== "atm" || !p.accounts || !p.payoutIdr || !p.noteIdr) return null;
  return { ...atmSplit(p.payoutIdr, p.noteIdr), noteIdr: p.noteIdr };
}
