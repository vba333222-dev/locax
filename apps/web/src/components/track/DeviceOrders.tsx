"use client";

import * as m from "motion/react-m";
import { ArrowUpRight, X } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { fmt } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { forgetOrder, listOrders, type DeviceOrder } from "@/lib/device-orders";

type Status = keyof Dictionary["orderStatus"]["statuses"];
const tone = (s: Status) => (s === "COMPLETED" ? "success" : s === "PENDING_DEPOSIT" ? "accent" : s === "REJECTED" ? "error" : "neutral");

function ago(ms: number, locale: Locale) {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const min = Math.round((ms - Date.now()) / 60_000);
  if (Math.abs(min) < 60) return rtf.format(min, "minute");
  const h = Math.round(min / 60);
  return Math.abs(h) < 48 ? rtf.format(h, "hour") : rtf.format(Math.round(h / 24), "day");
}

/** Orders remembered by this browser, each with its live status once it scrolls into view (the first five only). */
export function DeviceOrders({ locale, t, statuses, links }: { locale: Locale; t: Dictionary["track"]; statuses: Dictionary["orderStatus"]["statuses"]; links: { guide: string; calculator: string } }) {
  const [orders, setOrders] = useState<DeviceOrder[] | null>(null);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const listRef = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => setOrders(listOrders()), []);

  useEffect(() => {
    const el = listRef.current;
    if (!el || !orders?.length) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      for (const o of orders.slice(0, 5))
        fetch(`/api/orders/${o.reference}`, { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .then((b: { status?: Status } | null) => b?.status && setStatus((s) => ({ ...s, [o.reference]: b.status! })))
          .catch(() => {});
    });
    io.observe(el);
    return () => io.disconnect();
    // only the first list: removing a row needs no new requests
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders === null]);

  const remove = (ref: string) => {
    forgetOrder(ref);
    setOrders((o) => o?.filter((x) => x.reference !== ref) ?? []);
  };

  return (
    <section aria-labelledby="device-title" className="mt-20 max-w-2xl">
      <h2 id="device-title" className="font-dusk-display text-2xl font-semibold tracking-[-0.02em] text-mist-50">
        {t.deviceTitle}
      </h2>
      <p className="mt-2 text-sm text-mist-300">{t.deviceNote}</p>
      {orders !== null && orders.length === 0 && (
        <div className="fade-in mt-6">
          <p className="text-mist-200">{t.deviceEmpty}</p>
          <p className="mt-3 flex flex-wrap gap-x-6">
            <Link href={localeHref(locale, "/guide")} className="draw-link inline-flex min-h-11 items-center font-medium text-ember-300">
              {links.guide}
            </Link>
            <Link href={`${localeHref(locale)}#calculator`} className="draw-link inline-flex min-h-11 items-center font-medium text-mist-100">
              {links.calculator}
            </Link>
          </p>
        </div>
      )}
      <ul ref={listRef} className="mt-6 flex flex-col gap-3">
        <AnimatePresence initial={false}>
          {orders?.map((o, i) => {
            const st = status[o.reference];
            return (
              <m.li
                key={o.reference}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.45, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] } }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24, transition: { duration: 0.2 } }}
                className="ticket group relative flex items-center gap-3 rounded-2xl bg-night-900/80 py-2 pl-5 pr-2 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl transition-[box-shadow] duration-200 hover:ring-mist-50/25"
              >
                <Link href={localeHref(locale, `/order/${o.reference}`)} className="flex min-h-14 min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 after:absolute after:inset-0 after:rounded-2xl">
                  <span translate="no" className="font-dusk-display text-lg font-semibold tabular-nums tracking-[0.02em] text-mist-50">
                    {o.reference}
                  </span>
                  <span className="text-sm text-mist-300">{ago(o.createdAt, locale)}</span>
                  {st && (
                    <span className="fade-in">
                      <Badge tone={tone(st)} dot>
                        {statuses[st].label}
                      </Badge>
                    </span>
                  )}
                  <ArrowUpRight aria-hidden className="ml-auto size-5 text-mist-300 transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember-500" />
                </Link>
                <button
                  type="button"
                  onClick={() => remove(o.reference)}
                  aria-label={fmt(t.remove, { ref: o.reference })}
                  className="press relative z-10 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-mist-300 transition-colors duration-200 hover:bg-mist-50/10 hover:text-mist-50"
                >
                  <X aria-hidden className="size-4" />
                </button>
              </m.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </section>
  );
}
