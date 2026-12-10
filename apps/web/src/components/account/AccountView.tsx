"use client";

import { useClerk } from "@clerk/nextjs";
import clsx from "clsx";
import { ArrowUpRight, Eye, EyeOff, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { fmt, formatIdr } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { entryText, signedIdr } from "./ledger";
import { ProfileCard } from "./ProfileCard";
import { useAccount, type AccountData } from "./useAccount";
import { useHiddenBalance } from "./useHiddenBalance";
import { WithdrawForm } from "./WithdrawForm";

type Statuses = Dictionary["orderStatus"]["statuses"];
type Props = { locale: Locale; t: Dictionary["account"]; f: Dictionary["orderForm"]; statuses: Statuses };
const DAY = 86_400_000;
const tone = (s: string) => (s === "COMPLETED" ? "success" : s === "PENDING_DEPOSIT" ? "accent" : s === "REJECTED" ? "error" : "neutral");

/** The account: the member card, the balance (what the customer came for), then what happened to it, then their orders. */
export function AccountView({ locale, t, f, statuses }: Props) {
  const { state, reload } = useAccount();
  const router = useRouter();
  const { signOut } = useClerk();
  const [withdrawing, setWithdrawing] = useState(false);
  const [hidden, toggleHidden] = useHiddenBalance();

  useEffect(() => {
    if (state.status === "signedOut") router.replace(`${localeHref(locale, "/sign-in")}?redirect=${encodeURIComponent(localeHref(locale, "/account"))}`);
  }, [state.status, router, locale]);

  const signOutButton = (
    <Button type="button" variant="ghost" size="sm" onClick={() => void signOut({ redirectUrl: localeHref(locale) })}>
      <LogOut aria-hidden className="size-4" /> {t.signOut}
    </Button>
  );

  if (state.status !== "ready")
    return (
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-mist-300">
          {state.status === "error" ? t.errors.generic : t.loading}
        </p>
        {/* a customer whose account fails to load can still leave */}
        {state.status === "error" ? signOutButton : null}
      </div>
    );

  const d = state.data;
  const w = d.withdrawal;
  const open = w?.status === "REQUESTED";
  const canWithdraw = !open && Number(d.balanceIdr) >= Number(d.withdrawMinIdr);
  const fresh = w && Date.now() - Date.parse(w.createdAt) < 14 * DAY;

  return (
    <div className="mt-8 grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-mist-300">
        <span className="min-w-0 break-all">{d.email}</span>
        {signOutButton}
      </div>

      <ProfileCard locale={locale} t={t.profile} profile={d.profile} memberSince={d.memberSince} />

      <Card className="relative overflow-clip">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-mist-200">{t.balance}</p>
          <button type="button" onClick={toggleHidden} aria-pressed={hidden} aria-label={t.hideBalance} className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-mist-200 transition-colors hover:bg-mist-50/[0.06] hover:text-mist-50">
            {hidden ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
          </button>
        </div>
        <p className="mt-2 font-dusk-display text-[clamp(2.5rem,8vw,4rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums text-mist-50" data-testid="account-balance">
          {hidden ? "Rp ••••••" : formatIdr(d.balanceIdr, locale)}
        </p>
        <p className="mt-4 max-w-xl text-pretty text-mist-300">{t.balanceNote}</p>
        {open || (fresh && w) ? <WithdrawalNote w={w!} t={t} locale={locale} /> : null}
        {withdrawing ? (
          <div className="mt-6 border-t border-mist-50/10 pt-6">
            <WithdrawForm locale={locale} t={t} f={f} balanceIdr={d.balanceIdr} minIdr={d.withdrawMinIdr} onCancel={() => setWithdrawing(false)} onDone={() => (setWithdrawing(false), void reload())} />
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="primary" onClick={() => setWithdrawing(true)} disabled={!canWithdraw}>
              {t.withdraw}
            </Button>
            <ButtonLink href={`${localeHref(locale)}#calculator`} variant="secondary">
              {t.useNext}
            </ButtonLink>
            {!open && !canWithdraw && <p className="basis-full text-sm text-mist-300">{fmt(t.minimum, { min: formatIdr(d.withdrawMinIdr, locale) })}</p>}
          </div>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-dusk-display text-xl font-semibold tracking-tight">{t.history}</h2>
          <History d={d} t={t} locale={locale} />
        </Card>
        <Card>
          <h2 className="font-dusk-display text-xl font-semibold tracking-tight">{t.orders}</h2>
          <AccountOrders orders={d.orders} locale={locale} statuses={statuses} empty={t.noOrders} />
        </Card>
      </div>
    </div>
  );
}

function WithdrawalNote({ w, t, locale }: { w: NonNullable<AccountData["withdrawal"]>; t: Dictionary["account"]; locale: Locale }) {
  const amount = formatIdr(w.amountIdr, locale);
  const text = w.status === "REQUESTED" ? fmt(t.requested, { amount }) : w.status === "PAID" ? fmt(t.paid, { amount }) : fmt(t.rejected, { amount, reason: w.adminNote ?? "" });
  return (
    <p role="status" data-testid="withdrawal-status" className={clsx("mt-5 rounded-2xl px-4 py-3 text-sm", w.status === "REJECTED" ? "bg-mist-50 font-medium text-night-950" : "bg-mist-50/[0.07] text-mist-100 ring-1 ring-inset ring-mist-50/10")}>
      {text}
    </p>
  );
}

function History({ d, t, locale }: { d: AccountData; t: Dictionary["account"]; locale: Locale }) {
  if (!d.entries.length) return <p className="mt-4 text-mist-300">{t.noHistory}</p>;
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  return (
    <ul className="mt-4 divide-y divide-mist-50/[0.07]" data-testid="account-history">
      {d.entries.map((e) => (
        <li key={e.id} className="flex items-baseline justify-between gap-4 py-3">
          <span className="min-w-0">
            <span className="block text-pretty text-mist-100">{entryText(e, t)}</span>
            <span className="text-xs text-mist-300">{date.format(new Date(e.createdAt))}</span>
          </span>
          <span className={clsx("shrink-0 font-semibold tabular-nums", e.amountIdr.startsWith("-") ? "text-mist-200" : "text-ember-300")}>{signedIdr(e.amountIdr, locale)}</span>
        </li>
      ))}
    </ul>
  );
}

/** A customer's orders, linking to each status page. Also used on the track page. */
export function AccountOrders({ orders, locale, statuses, empty }: { orders: AccountData["orders"]; locale: Locale; statuses: Statuses; empty: string }) {
  if (!orders.length) return <p className="mt-4 text-mist-300">{empty}</p>;
  return (
    <ul className="mt-4 divide-y divide-mist-50/[0.07]">
      {orders.map((o) => (
        <li key={o.reference}>
          <Link href={localeHref(locale, `/order/${o.reference}`)} className="group flex min-h-14 items-center justify-between gap-3 py-3">
            <span className="min-w-0">
              <span translate="no" className="block font-mono text-sm font-semibold text-mist-50 group-hover:text-ember-300">{o.reference}</span>
              <span className="text-sm tabular-nums text-mist-300">{formatIdr(o.totalPayoutIdr, locale)}</span>
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <Badge tone={tone(o.status)}>{statuses[o.status as keyof Statuses]?.label ?? o.status}</Badge>
              <ArrowUpRight aria-hidden className="size-4 text-mist-300 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
