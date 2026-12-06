import type { Profile } from "@locax/db/profile";

export type AccountChoice = { signedIn: boolean; balanceIdr: string; use: boolean };
type State = { status: "loading" | "signedOut" | "error" } | { status: "ready"; data: { balanceIdr: string } };

/** Signed in is Clerk's word, not whether the account loaded: a failed fetch must not lock a signed-in customer out of ATM. */
export function accountChoice(isSignedIn: boolean, state: State, switchOn: boolean): AccountChoice {
  const balanceIdr = isSignedIn && state.status === "ready" ? state.data.balanceIdr : "0";
  return { signedIn: isSignedIn, balanceIdr, use: switchOn && balanceIdr !== "0" };
}

/** Name and contact from the customer's profile (contact falls back to the account email), only into fields still empty. */
export function prefillFrom(current: Record<string, string>, account: { email: string; profile: Profile }): Record<string, string> {
  const from: Record<string, string | null> = { name: account.profile.fullName, contact: account.profile.contact ?? account.email };
  const next = { ...current };
  for (const [k, val] of Object.entries(from)) if (val && !next[k]?.trim()) next[k] = val;
  return next;
}
