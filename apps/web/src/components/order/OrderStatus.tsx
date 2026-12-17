"use client";

import * as m from "motion/react-m";
import clsx from "clsx";
import { Check, Copy } from "lucide-react";
import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, ViewTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AddressQr } from "./AddressQr";
import { localeHref, type Locale } from "@/i18n/config";
import { rememberOrder } from "@/lib/device-orders";
import { TelegramLink } from "@/components/contact/Telegram";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt, formatDecimal, formatIdr } from "@/i18n";

type T = Dictionary["orderStatus"];
type Status = keyof T["statuses"];
interface PublicOrder {
  reference: string;
  status: Status;
  network: { id: string; label: string; standard: string };
  payoutMethod: "cash" | "bank" | "ewallet" | "atm";
  quote: { usdt: string; rate: string; grossIdr: string; spreadIdr?: string; spreadPercent?: string; promoIdr?: string; serviceFeeIdr: string; serviceFeeMode: string; servicePercent: string | null; networkFeeIdr: string; networkFee: { amount: string; denomination: string }; payoutIdr: string; courierFeeIdr: string; usdtToSend: string; source: string; transport: string };
  quoteExpiresAt: string;
  quoteVersion: number;
  depositAddress: string | null;
  promo?: { title: string; code: string } | null;
  /** Orders made before accounts existed have none of these. */
  balanceUsedIdr?: string;
  totalPayoutIdr?: string;
  atm?: { atmIdr: string; remainderIdr: string; credited: boolean } | null;
}

// where each status sits on the four-step line (deposit, verification, approval, payout); 4 = all done
const STEP: Record<Status, number> = { PENDING_DEPOSIT: 0, DEPOSIT_RECEIVED: 1, UNDER_REVIEW: 1, REQUOTE_REQUIRED: 1, APPROVED: 2, PAYING_OUT: 3, COMPLETED: 4, REJECTED: 1, REFUNDED: 1, EXPIRED: 0, CANCELLED: 0 };
const STOPPED: Status[] = ["REJECTED", "REFUNDED", "EXPIRED", "CANCELLED"];

function mmss(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Quote expiry. Owns the one-second tick, so nothing else re-renders every second. The ring drains as time runs out. */
function Countdown({ expiresAt, t, onExpire }: { expiresAt: string; t: T; onExpire: () => void }) {
  const end = new Date(expiresAt).getTime();
  const [now, setNow] = useState(() => Date.now());
  const total = useRef(Math.max(1, end - Date.now()));
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = end - now;
  const over = left <= 0;
  useEffect(() => {
    if (over) onExpire();
  }, [over, onExpire]);
  const frac = Math.min(1, Math.max(0, left / total.current));
  return (
    <div className="flex items-center gap-4" data-testid="order-countdown">
      <svg aria-hidden viewBox="0 0 48 48" className="size-14 shrink-0 -rotate-90">
        <circle cx="24" cy="24" r="21" fill="none" stroke="rgb(244 241 234 / 0.1)" strokeWidth="3" />
        <circle cx="24" cy="24" r="21" fill="none" stroke={frac < 0.2 ? "var(--color-mist-50)" : "var(--color-ember-500)"} strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - frac} className="countdown-ring" />
      </svg>
      <p className="font-medium text-mist-50">
        {left > 0 ? (
          <>
            {t.expiresIn} <span className="font-dusk-display text-2xl font-semibold tabular-nums">{mmss(left)}</span>
          </>
        ) : (
          t.expired
        )}
      </p>
    </div>
  );
}

/** Copies a value; the icon swaps to a tick and screen readers hear "Copied". */
function CopyButton({ value, label, copiedLabel, className }: { value: string; label: string; copiedLabel: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the value is selectable on screen */
    }
  };
  return (
    <Button type="button" variant="secondary" onClick={copy} className={clsx("px-5", className)}>
      <span className="relative inline-flex size-4">
        <AnimatePresence initial={false} mode="popLayout">
          <m.span key={copied ? "y" : "n"} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0">
            {copied ? <Check aria-hidden className="size-4 text-ember-500" /> : <Copy aria-hidden className="size-4" />}
          </m.span>
        </AnimatePresence>
      </span>
      {copied ? copiedLabel : label}
      <span aria-live="polite" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </Button>
  );
}

/**
 * The reference. The first time someone lands here (right after creating the order) its characters rise one by one:
 * (a left-to-right wipe): a once-per-order moment. Later visits and reduced motion show it still; the text node stays whole.
 */
function Reference({ value }: { value: string }) {
  const [first, setFirst] = useState(false);
  useEffect(() => {
    rememberOrder(value);
    const k = `locax:seen:${value}`;
    try {
      if (!sessionStorage.getItem(k)) setFirst(true);
      sessionStorage.setItem(k, "1");
    } catch {
      /* storage blocked: no flourish */
    }
  }, [value]);
  return (
    <ViewTransition name="order-ref" share="morph" default="none">
    <p translate="no" className={clsx("mt-1 select-all font-dusk-display text-[clamp(1.75rem,4vw,2.5rem)] font-semibold tracking-[0.02em] tabular-nums text-mist-50", first && "ref-arrive")} data-testid="order-reference">
      {value}
    </p>
    </ViewTransition>
  );
}

/** The address with its first and last four characters set apart: those are what people compare in their wallet. */
function Address({ value }: { value: string }) {
  return (
    <dd translate="no" className="break-all rounded-2xl bg-night-950 p-4 font-mono text-lg leading-relaxed text-mist-100 ring-1 ring-inset ring-mist-50/10" data-testid="deposit-address">
      <span className="text-ember-500">{value.slice(0, 4)}</span>
      {value.slice(4, -4)}
      <span className="text-ember-500">{value.slice(-4)}</span>
    </dd>
  );
}

function Timeline({ status, steps }: { status: Status; steps: ReadonlyArray<string> }) {
  const at = STEP[status];
  const stopped = STOPPED.includes(status);
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label={steps.join(", ")}>
      {steps.map((s, i) => {
        const done = i < at;
        const current = i === at && !stopped;
        return (
          <li key={s} className="min-w-0" aria-current={current ? "step" : undefined}>
            <span aria-hidden className="block h-1 overflow-clip rounded-full bg-mist-50/10">
              <span className={clsx("timeline-fill block h-full origin-left rounded-full", stopped ? "bg-mist-300" : "bg-ember-500", done ? "scale-x-100" : current ? "timeline-current" : "scale-x-0")} style={{ "--i": i } as React.CSSProperties} />
            </span>
            <span className={clsx("mt-2.5 block text-[0.8125rem] leading-snug [overflow-wrap:anywhere] hyphens-auto sm:text-sm", done || current ? "text-mist-50" : "text-mist-300")}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={clsx("fee-line", strong && "fee-total")}>
      <dt className={strong ? "font-semibold text-mist-50" : "text-mist-100"}>{label}</dt>
      <dd className={clsx("text-right font-dusk-display tabular-nums", strong ? "text-[clamp(2rem,4vw,3rem)] font-semibold leading-none tracking-[-0.03em] text-ember-500" : "text-xl font-medium text-mist-50")}>{value}</dd>
    </div>
  );
}

export function OrderStatus({ reference, locale, dict }: { reference: string; locale: Locale; dict: Pick<Dictionary, "calc" | "orderStatus" | "track" | "contact"> }) {
  const t = dict.orderStatus;
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [failed, setFailed] = useState(false);
  const [expired, setExpired] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/orders/${reference}`, { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      setOrder((await r.json()) as PublicOrder);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [reference]);

  useEffect(() => {
    void load();
    const poll = setInterval(() => void load(), 5000);
    return () => clearInterval(poll);
  }, [load]);

  if (!order)
    return (
      <Card>
        <p role={failed ? "alert" : "status"} className="text-mist-100">
          {failed ? t.loadError : t.loading}
        </p>
        {!failed && <span aria-hidden className="loading-bar mt-5 block h-1 overflow-clip rounded-full bg-mist-50/10" />}
      </Card>
    );

  const st = t.statuses[order.status];
  const pending = order.status === "PENDING_DEPOSIT";
  const live = pending && !expired && new Date(order.quoteExpiresAt).getTime() > Date.now();
  const q = order.quote;

  async function cancel() {
    const r = await fetch(`/api/orders/${reference}/cancel`, { method: "POST" });
    if (r.ok) setOrder((await r.json()) as PublicOrder);
    dialog.current?.close();
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10">
      <div className="grid gap-6">
        <Card className="grid gap-7">
          <div className="min-w-0">
            <p className="text-sm font-medium text-mist-200">{t.reference}</p>
            <Reference value={order.reference} />
          </div>
          <p className="-mt-3 text-pretty text-sm text-mist-300">{t.keepRef}</p>

          <Timeline status={order.status} steps={t.steps} />

          {/* a status change (seen by polling) is the moment people wait for: the new text rises in and the card flashes once */}
          <div className={clsx("relative overflow-clip rounded-2xl p-5", STOPPED.includes(order.status) ? "bg-mist-50/[0.06]" : "bg-ember-500/10 ring-1 ring-inset ring-ember-500/30")} role="status" data-testid="order-status" data-status={order.status}>
            <AnimatePresence initial={false} mode="popLayout">
              <m.div key={order.status} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.18 } }} transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}>
                <p className="font-dusk-display text-xl font-semibold text-mist-50">{st.label}</p>
                <p className="mt-1 text-pretty text-mist-200">{st.text}</p>
              </m.div>
            </AnimatePresence>
            <AnimatePresence initial={false}>
              <m.span key={order.status} aria-hidden initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.9 }} className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-ember-500" />
            </AnimatePresence>
          </div>

          {pending && <Countdown expiresAt={order.quoteExpiresAt} t={t} onExpire={() => setExpired(true)} />}
        </Card>

        {/* when the quote expires or the order is cancelled the address leaves, and the page closes the gap instead of jumping */}
        <AnimatePresence initial={false}>
        {live && order.depositAddress && (
          <m.div key="deposit" exit={{ opacity: 0, scale: 0.98, height: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="overflow-clip">
          <Card className="grid gap-6">
            <h2 className="font-dusk-display text-2xl font-semibold tracking-[-0.01em] text-mist-50">{t.deposit}</h2>
            <dl className="grid gap-6">
              <div>
                <dt className="text-sm font-medium text-mist-200">{t.sendExactly}</dt>
                <dd className="mt-1 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-dusk-display text-[clamp(2.25rem,5vw,3.25rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ember-500">
                    {formatDecimal(q.usdtToSend, locale)} <span className="text-lg tracking-normal text-mist-200">USDT</span>
                  </span>
                  <CopyButton value={q.usdtToSend} label={t.copyAmount} copiedLabel={t.copied} className="min-h-11 text-sm" />
                </dd>
                <dd className="mt-2 text-pretty text-sm text-mist-200">{t.exactNote}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-mist-200">{t.onNetwork}</dt>
                <dd className="mt-1 text-lg font-medium text-mist-50">
                  {order.network.label} ({order.network.standard})
                </dd>
              </div>
              <div>
                <dt className="mb-2 text-sm font-medium text-mist-200">{t.toAddress}</dt>
                <Address value={order.depositAddress} />
                <div className="mt-4"><AddressQr value={order.depositAddress} label={t.qrLabel} /></div>
              </div>
            </dl>
            <CopyButton value={order.depositAddress} label={t.copy} copiedLabel={t.copied} className="justify-self-start" />
            <p className="rounded-2xl bg-mist-50 p-4 text-sm font-medium text-night-950">{t.depositWarn}</p>
            <p className="text-pretty text-sm text-mist-300">{t.lateWarn}</p>
          </Card>
          </m.div>
        )}
        </AnimatePresence>

        {/* only while the quote is open: after it a payment may be on its way, and the server refuses the cancel */}
        {live && (
          <div>
            <Button variant="ghost" onClick={() => dialog.current?.showModal()} className="px-6">
              {t.cancel}
            </Button>
            {/* a native modal: focus trap, Escape and the backdrop come from the browser */}
            <dialog ref={dialog} aria-labelledby="cancel-title" className="confirm m-auto w-[min(28rem,calc(100vw-2rem))] rounded-[2rem] bg-night-900 p-7 text-mist-50 ring-1 ring-inset ring-mist-50/15 backdrop:bg-night-950/70 backdrop:backdrop-blur-sm">
              <h2 id="cancel-title" className="font-dusk-display text-2xl font-semibold">
                {t.cancelTitle}
              </h2>
              <p className="mt-3 text-pretty text-mist-200">{t.cancelText}</p>
              <div className="mt-7 flex flex-wrap justify-end gap-3">
                <Button variant="secondary" onClick={() => dialog.current?.close()} className="px-6" autoFocus>
                  {t.keep}
                </Button>
                <Button variant="ghost" onClick={cancel} className="px-6">
                  {t.cancelConfirm}
                </Button>
              </div>
            </dialog>
          </div>
        )}
      </div>

      <Card className="lg:sticky lg:top-24">
        <h2 className="font-dusk-display text-2xl font-semibold tracking-[-0.01em] text-mist-50">{t.breakdown}</h2>
        <p className="mt-1 text-sm text-mist-300">
          {t.quoteLocked} · v{order.quoteVersion}
        </p>
        <dl className="fee-sum mt-4">
          <Line label={dict.calc.rate} value={formatIdr(q.rate, locale)} />
          <Line label={dict.calc.gross} value={formatIdr(q.grossIdr, locale)} />
          {/* orders created before the spread existed have none: no line rather than "−Rp0" */}
          {q.spreadIdr && q.spreadIdr !== "0" && <Line label={`${dict.calc.spread} (${formatDecimal(q.spreadPercent ?? "0", locale)}%)`} value={`−${formatIdr(q.spreadIdr, locale)}`} />}
          <Line label={q.servicePercent ? `${dict.calc.serviceFee} (${q.servicePercent}%)` : dict.calc.serviceFee} value={`${q.serviceFeeMode === "ADD_PERCENT" ? "+" : "−"}${formatIdr(q.serviceFeeIdr, locale)}`} />
          <Line label={`${dict.calc.networkFee} (${formatDecimal(q.networkFee.amount, locale)} ${q.networkFee.denomination})`} value={`−${formatIdr(q.networkFeeIdr, locale)}`} />
          {order.promo && q.promoIdr && q.promoIdr !== "0" && <Line label={`${order.promo.title} (${order.promo.code})`} value={`+${formatIdr(q.promoIdr, locale)}`} />}
          {order.balanceUsedIdr && order.balanceUsedIdr !== "0" && <Line label={t.fromBalance} value={`+${formatIdr(order.balanceUsedIdr, locale)}`} />}
          <Line label={dict.calc.estimatedPayout} value={formatIdr(order.totalPayoutIdr ?? q.payoutIdr, locale)} strong />
          {order.atm && <Line label={dict.calc.methods.atm} value={fmt(order.atm.credited ? t.atmCredited : t.atmSplit, { atm: formatIdr(order.atm.atmIdr, locale), rest: formatIdr(order.atm.remainderIdr, locale) })} />}
          {order.payoutMethod === "cash" && <Line label={dict.calc.courierFee} value={formatIdr(q.courierFeeIdr, locale)} />}
          {q.usdtToSend !== q.usdt && <Line label={dict.calc.youWillSend} value={`${formatDecimal(q.usdtToSend, locale)} USDT`} />}
        </dl>
        <p className="mt-4 text-sm text-mist-300">{t.refresh}</p>
      </Card>
      <TelegramLink live className="draw-link inline-flex min-h-11 items-center self-start text-pretty font-medium text-ember-300">
        {dict.contact.orderHelp}
      </TelegramLink>
      <Link href={localeHref(locale, "/track")} className="draw-link inline-flex min-h-11 items-center self-start font-medium text-mist-100 transition-colors duration-200 hover:text-mist-50">
        {dict.track.another}
      </Link>
    </div>
  );
}
