"use client";

import { useCallback, useEffect, useState } from "react";
import type { Profile } from "@locax/db/profile";
import type { Entry } from "./ledger";

export type AccountData = {
  email: string;
  profile: Profile;
  memberSince: string;
  balanceIdr: string;
  withdrawMinIdr: string;
  entries: Entry[];
  orders: { reference: string; status: string; totalPayoutIdr: string; payoutMethod: string; createdAt: string }[];
  withdrawal: { id: string; amountIdr: string; method: "bank" | "ewallet"; status: "REQUESTED" | "PAID" | "REJECTED"; adminNote: string | null; createdAt: string } | null;
};
export type AccountState = { status: "loading" } | { status: "signedOut" } | { status: "error" } | { status: "ready"; data: AccountData };

/** The signed-in customer's account, from /api/account. `enabled` false (signed out per Clerk) skips the request. */
export function useAccount(enabled = true) {
  const [state, setState] = useState<AccountState>({ status: "loading" });
  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/account", { cache: "no-store" });
      if (r.status === 401 || r.status === 404) return setState({ status: "signedOut" });
      if (!r.ok) return setState({ status: "error" });
      setState({ status: "ready", data: (await r.json()) as AccountData });
    } catch {
      setState({ status: "error" });
    }
  }, []);
  useEffect(() => {
    if (enabled) void load();
  }, [enabled, load]);
  return { state: enabled ? state : ({ status: "signedOut" } as const), reload: load };
}
