"use client";

import { useAuth } from "@clerk/nextjs";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { AccountOrders } from "./AccountView";
import { useAccount } from "./useAccount";

/** On the track page: a signed-in customer's orders, whichever device they were placed on. */
export function TrackAccountOrders({ locale, t, statuses }: { locale: Locale; t: Dictionary["account"]; statuses: Dictionary["orderStatus"]["statuses"] }) {
  const { isSignedIn } = useAuth();
  const { state } = useAccount(!!isSignedIn);
  if (state.status !== "ready" || !state.data.orders.length) return null;
  return (
    <section aria-labelledby="account-orders" className="mt-12 max-w-2xl">
      <h2 id="account-orders" className="font-dusk-display text-2xl font-semibold tracking-tight">{t.orders}</h2>
      <AccountOrders orders={state.data.orders} locale={locale} statuses={statuses} empty={t.noOrders} />
    </section>
  );
}
