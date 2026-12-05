"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import clsx from "clsx";
import { UserRound } from "lucide-react";
import Link from "next/link";
import { formatIdr } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";
import { useAccount } from "./useAccount";

/** Navbar entry: "Sign in", or the customer's initial and balance linking to their account. Only rendered when accounts are on. */
export function AccountChip({ locale, labels, onNavigate, large }: { locale: Locale; labels: { signIn: string; account: string }; onNavigate?: () => void; large?: boolean }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const { state } = useAccount(!!isSignedIn);
  const cls = clsx("inline-flex items-center gap-2 rounded-full font-medium transition-colors duration-200", large ? "min-h-14 px-5 text-lg ring-1 ring-inset ring-mist-50/15" : "h-10 px-3 text-[0.9375rem]");
  if (!isLoaded) return <span aria-hidden className={clsx(large ? "h-14" : "h-10 w-20")} />;
  if (!isSignedIn)
    return (
      <Link href={localeHref(locale, "/sign-in")} onClick={onNavigate} className={clsx(cls, "text-mist-200 hover:text-mist-50")}>
        <UserRound aria-hidden className="size-4" /> {labels.signIn}
      </Link>
    );
  const initial = (user?.primaryEmailAddress?.emailAddress ?? "?").charAt(0).toUpperCase();
  return (
    <Link href={localeHref(locale, "/account")} onClick={onNavigate} aria-label={labels.account} className={clsx(cls, "bg-mist-50/[0.08] pl-1.5 text-mist-50 hover:bg-mist-50/15")}>
      <span aria-hidden className="inline-flex size-7 items-center justify-center rounded-full bg-ember-500 text-sm font-bold text-night-950">{initial}</span>
      <span className="tabular-nums">{state.status === "ready" ? formatIdr(state.data.balanceIdr, locale) : labels.account}</span>
    </Link>
  );
}
