export type AccountChoice = { signedIn: boolean; balanceIdr: string; use: boolean };
type State = { status: "loading" | "signedOut" | "error" } | { status: "ready"; data: { balanceIdr: string } };

/** Signed in is Clerk's word, not whether the account loaded: a failed fetch must not lock a signed-in customer out of ATM. */
export function accountChoice(isSignedIn: boolean, state: State, switchOn: boolean): AccountChoice {
  const balanceIdr = isSignedIn && state.status === "ready" ? state.data.balanceIdr : "0";
  return { signedIn: isSignedIn, balanceIdr, use: switchOn && balanceIdr !== "0" };
}
