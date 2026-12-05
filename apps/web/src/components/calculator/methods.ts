import { payoutMethodIds, type PayoutMethodId } from "@/lib/demo-config";

/** The payout methods switched on in Admin, in the usual order. Without word from the server (demo, older API) all are offered. */
export function offeredMethods(switches: Partial<Record<PayoutMethodId, boolean>> | undefined): PayoutMethodId[] {
  return switches ? payoutMethodIds.filter((id) => switches[id]) : payoutMethodIds;
}

/** The customer's choice while it is still offered; otherwise the first offered method. */
export function pickMethod(chosen: PayoutMethodId, offered: PayoutMethodId[]): PayoutMethodId {
  return offered.includes(chosen) ? chosen : (offered[0] ?? chosen);
}
