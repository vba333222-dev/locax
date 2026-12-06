"use client";

import { useAuth } from "@clerk/nextjs";
import clsx from "clsx";
import { UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAccount, type AccountData } from "@/components/account/useAccount";
import { ButtonLink } from "@/components/ui/Button";
import { fmt, formatIdr } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";
import { accountChoice, type AccountChoice } from "./account-choice";
import type { Dictionary } from "@/i18n/dictionaries/en";

export type { AccountChoice } from "./account-choice";

/**
 * The order form's account part (only when accounts are on): ATM asks to sign in first, keeping the quote in the return link;
 * a signed-in customer with a balance can add it to this payout.
 */
export function OrderAccount({ locale, f, atm, onChange, onPrefill, refresh = 0 }: { locale: Locale; f: Dictionary["orderForm"]; atm: boolean; onChange: (c: AccountChoice) => void; onPrefill?: (a: AccountData) => void; refresh?: number }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { state, reload } = useAccount(!!isSignedIn);
  // off by default: spending a saved-up balance is the customer's choice, never a default
  const [use, setUse] = useState(false);
  // the server said the balance changed: fetch the new amount
  useEffect(() => {
    if (refresh) void reload();
  }, [refresh, reload]);
  // the profile fills the name and contact once per visit to the form
  const prefilled = useRef(false);
  useEffect(() => {
    if (state.status !== "ready" || prefilled.current) return;
    prefilled.current = true;
    onPrefill?.(state.data);
  }, [state, onPrefill]);
  const choice = accountChoice(!!isSignedIn, state, use);
  const { signedIn, balanceIdr } = choice;
  const has = signedIn && balanceIdr !== "0";

  useEffect(() => onChange({ signedIn, balanceIdr, use: choice.use }), [signedIn, balanceIdr, choice.use, onChange]);

  if (!isLoaded) return null;
  if (atm && !isSignedIn) {
    const back = typeof window === "undefined" ? "" : window.location.pathname + window.location.search;
    return (
      <div id="atm-sign-in" tabIndex={-1} className="rounded-2xl bg-mist-50/[0.05] p-4 outline-none ring-1 ring-inset ring-mist-50/15 sm:p-5">
        <p className="flex items-center gap-2 font-semibold text-mist-50">
          <UserRound aria-hidden className="size-4 text-ember-300" /> {f.atmSignInTitle}
        </p>
        <p className="mt-2 text-pretty text-[0.9375rem] text-mist-200">{f.atmSignInText}</p>
        <ButtonLink href={`${localeHref(locale, "/sign-in")}?redirect=${encodeURIComponent(back)}`} variant="secondary" className="mt-4">
          {f.atmSignIn}
        </ButtonLink>
      </div>
    );
  }
  if (!has) return null;
  return (
    <label className={clsx("flex cursor-pointer items-center justify-between gap-4 rounded-2xl p-4 ring-1 ring-inset transition-[box-shadow,background-color] duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ember-500", use ? "bg-ember-500/[0.07] ring-ember-500/40" : "ring-mist-50/10 hover:ring-mist-50/25")}>
      <span className="font-medium text-mist-50">{fmt(f.useBalance, { amount: formatIdr(balanceIdr, locale) })}</span>
      <input type="checkbox" role="switch" name="useBalance" checked={use} onChange={(e) => setUse(e.target.checked)} className="peer sr-only" />
      <span aria-hidden className={clsx("relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200", use ? "bg-ember-500" : "bg-mist-50/20")}>
        <span className={clsx("absolute top-1 size-5 rounded-full bg-night-950 transition-transform duration-200", use ? "translate-x-6" : "translate-x-1")} />
      </span>
    </label>
  );
}
