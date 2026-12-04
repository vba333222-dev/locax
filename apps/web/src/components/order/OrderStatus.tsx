"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { formatDecimal, formatIdr } from "@/i18n";

type Status = keyof Dictionary["orderStatus"]["statuses"];
interface PublicOrder {
  reference: string;
  status: Status;
  network: { id: string; label: string; standard: string };
  payoutMethod: "cash" | "bank" | "ewallet";
  quote: { usdt: string; rate: string; grossIdr: string; serviceFeeIdr: string; serviceFeeMode: string; servicePercent: string | null; networkFeeIdr: string; networkFee: { amount: string; denomination: string }; payoutIdr: string; courierFeeIdr: string; usdtToSend: string; source: string; transport: string };
  quoteExpiresAt: string;
  quoteVersion: number;
  depositAddress: string | null;
}
const TERMINAL: Status[] = ["COMPLETED", "REFUNDED", "EXPIRED", "CANCELLED"];

function mmss(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function OrderStatus({ reference, locale, dict }: { reference: string; locale: Locale; dict: Dictionary }) {
  const t = dict.orderStatus;
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState(false);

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
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(clock);
    };
  }, [load]);

  if (!order) return <Card><p role={failed ? "alert" : "status"}>{failed ? t.loadError : "…"}</p></Card>;

  const st = t.statuses[order.status];
  const left = new Date(order.quoteExpiresAt).getTime() - now;
  const pending = order.status === "PENDING_DEPOSIT";
  const q = order.quote;
  const line = (label: string, value: string, strong?: boolean) => (
    <div className="flex items-baseline justify-between gap-4 py-2.5"><dt>{label}</dt><dd className={strong ? "text-lg font-bold tabular-nums" : "font-semibold tabular-nums"}>{value}</dd></div>
  );

  async function cancel() {
    const r = await fetch(`/api/orders/${reference}/cancel`, { method: "POST" });
    if (r.ok) setOrder((await r.json()) as PublicOrder);
    setConfirm(false);
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-6">
        <Card>
          <p className="text-sm font-semibold text-ink-muted">{t.reference}</p>
          <p className="font-display text-3xl font-bold tracking-wide" data-testid="order-reference">{order.reference}</p>
          <p className="mt-2 text-sm text-ink-muted">{t.keepRef}</p>
          <div className="mt-5 rounded-xl bg-cypress-900 p-4 text-almond-200" role="status" data-testid="order-status" data-status={order.status}>
            <p className="font-display text-xl font-bold text-almond-50">{st.label}</p>
            <p className="mt-1 text-sm">{st.text}</p>
          </div>
          {pending && (
            <p className="mt-4 font-semibold" data-testid="order-countdown">
              {left > 0 ? `${t.expiresIn} ${mmss(left)}` : t.expired}
            </p>
          )}
        </Card>

        {pending && order.depositAddress && left > 0 && (
          <Card>
            <h2 className="font-display text-2xl font-bold">{t.deposit}</h2>
            <dl className="mt-4 space-y-4">
              <div><dt className="text-sm font-semibold text-ink-muted">{t.sendExactly}</dt><dd className="font-display text-3xl font-bold tabular-nums">{formatDecimal(q.usdtToSend, locale)} USDT</dd></div>
              <div><dt className="text-sm font-semibold text-ink-muted">{t.onNetwork}</dt><dd className="font-semibold">{order.network.label} ({order.network.standard})</dd></div>
              <div>
                <dt className="text-sm font-semibold text-ink-muted">{t.toAddress}</dt>
                <dd className="break-all rounded-xl border-2 border-almond-400 bg-almond-50 p-3 font-mono text-base" data-testid="deposit-address">{order.depositAddress}</dd>
              </div>
            </dl>
            <Button
              className="mt-4"
              variant="secondary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(order.depositAddress ?? "");
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                } catch {
                  /* clipboard unavailable: the address is selectable on screen */
                }
              }}
            >
              {copied ? t.copied : t.copy}
            </Button>
            <p className="mt-4 rounded-xl border-2 border-cypress-900 p-3 text-sm font-semibold">{t.depositWarn}</p>
            <p className="mt-3 text-sm text-ink-muted">{t.lateWarn}</p>
          </Card>
        )}

        {pending && (
          <div>
            {confirm ? (
              <Button variant="ghost" onClick={cancel}>{t.cancelConfirm}</Button>
            ) : (
              <Button variant="ghost" onClick={() => setConfirm(true)}>{t.cancel}</Button>
            )}
          </div>
        )}
      </div>

      <Card>
        <h2 className="font-display text-2xl font-bold">{t.breakdown}</h2>
        <p className="mt-1 text-sm text-ink-muted">{t.quoteLocked} · v{order.quoteVersion}</p>
        <dl className="mt-3 divide-y divide-almond-400">
          {line(dict.calc.rate, formatIdr(q.rate, locale))}
          {line(dict.calc.gross, formatIdr(q.grossIdr, locale))}
          {line(q.servicePercent ? `${dict.calc.serviceFee} (${q.servicePercent}%)` : dict.calc.serviceFee, `${q.serviceFeeMode === "ADD_PERCENT" ? "+" : "−"}${formatIdr(q.serviceFeeIdr, locale)}`)}
          {line(`${dict.calc.networkFee} (${formatDecimal(q.networkFee.amount, locale)} ${q.networkFee.denomination})`, `−${formatIdr(q.networkFeeIdr, locale)}`)}
          {line(dict.calc.estimatedPayout, formatIdr(q.payoutIdr, locale), true)}
          {order.payoutMethod === "cash" && line(dict.calc.courierFee, formatIdr(q.courierFeeIdr, locale))}
          {q.usdtToSend !== q.usdt && line(dict.calc.youWillSend, `${formatDecimal(q.usdtToSend, locale)} USDT`, true)}
        </dl>
        <p className="mt-3 text-sm text-ink-muted">{t.refresh}</p>
      </Card>
    </div>
  );
}
