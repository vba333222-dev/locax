"use client";

import * as m from "motion/react-m";
import clsx from "clsx";
import { Check, X } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { radioArrows } from "@/components/calculator/QuoteProvider";
import { spring } from "@/components/motion/tokens";
import { useConfig } from "@/hooks/useConfig";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { demoNetworks } from "@/lib/demo-config";
import { chosen } from "./selection";

type Net = { id: string; label: string; standard: string };
// Wallets offer more roads than LocaX does: Ethereum is the classic wrong choice, so the wallet side always has it.
const ETHEREUM: Net = { id: "erc20", label: "Ethereum", standard: "ERC-20" };

function Group({ label, id, nets, value, onChange }: { label: string; id: string; nets: Net[]; value: string; onChange: (id: string) => void }) {
  return (
    <div>
      <p id={id} className="mb-2 text-sm font-medium text-mist-200">
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={id} className="flex flex-wrap gap-1.5">
        {nets.map((n) => {
          const active = n.id === value;
          return (
            <button
              key={n.id}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(n.id)}
              onKeyDown={radioArrows}
              className={clsx("press relative isolate min-h-12 rounded-2xl px-3.5 text-sm font-semibold ring-1 ring-inset transition-[color,box-shadow] duration-200", active ? "text-night-950 ring-transparent" : "text-mist-50 ring-mist-400 hover:ring-mist-200")}
            >
              {active && <m.span layoutId={`${id}-fill`} transition={spring} aria-hidden className="absolute inset-0 -z-10 rounded-2xl bg-mist-50" />}
              {n.label} <span className={active ? "text-night-700" : "text-mist-300"}>({n.standard})</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function End({ children, tone }: { children: ReactNode; tone: "ok" | "bad" }) {
  return (
    <span className={clsx("relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full ring-1 ring-inset transition-colors duration-300", tone === "ok" ? "bg-ember-500 text-night-950 ring-transparent" : "bg-night-900 text-mist-100 ring-mist-400")}>
      {children}
    </span>
  );
}

/** Pick a network on each side: the same road draws a route end to end; different roads break it in the middle. */
export function NetworkMatcher({ t, live: isLive }: { t: Dictionary["guide"]["networks"]; live: boolean }) {
  const { config } = useConfig(isLive);
  const live = config?.networks.filter((n) => n.orderable) ?? [];
  const lx: Net[] = live.length ? live : demoNetworks;
  const wallet: Net[] = [...lx, ...(lx.some((n) => n.id === ETHEREUM.id) ? [] : [ETHEREUM])];
  const [wPick, setW] = useState(lx[0]!.id);
  const [aPick, setA] = useState(lx[0]!.id);
  const w = chosen(wallet.map((n) => n.id), wPick);
  const a = chosen(lx.map((n) => n.id), aPick);
  const reduce = useReducedMotion();
  const match = w === a;
  const half = (side: -1 | 1) => ({
    opacity: match ? 1 : 0.35,
    rotate: match || reduce ? 0 : side * 8,
    y: match || reduce ? 0 : 6,
  });

  return (
    <div data-testid="network-matcher" className="rounded-[2rem] bg-night-900/80 p-5 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl sm:p-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <Group label={t.wallet} id="nm-wallet" nets={wallet} value={w} onChange={setW} />
        <Group label={t.address} id="nm-address" nets={lx} value={a} onChange={setA} />
      </div>

      <div aria-hidden className="mt-8 flex items-center gap-0">
        <End tone={match ? "ok" : "bad"}>W</End>
        {/* two halves of one road, keyed by the pair so every new choice draws it again */}
        <span className="relative flex h-6 min-w-0 flex-1 items-center">
          {([1, -1] as const).map((side) => (
            <m.span
              key={`${side}-${w}-${a}`}
              initial={{ scaleX: reduce ? 1 : 0 }}
              animate={{ scaleX: 1, ...half(side) }}
              transition={{ duration: 0.45, delay: side === 1 ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
              style={{ originX: side === 1 ? 0 : 1 }}
              className={clsx("h-[3px] flex-1 rounded-full", match ? "bg-ember-500" : "bg-mist-300")}
            />
          ))}
        </span>
        <End tone={match ? "ok" : "bad"}>LX</End>
      </div>

      <p role="status" className={clsx("mt-6 flex items-start gap-3 rounded-2xl p-4 font-semibold", match ? "bg-mist-50/[0.06] text-mist-50" : "bg-mist-50 text-error")}>
        <span aria-hidden className="mt-0.5 shrink-0">
          {match ? <Check className="size-5 text-ember-500" strokeWidth={2.5} /> : <X className="size-5" strokeWidth={2.5} />}
        </span>
        <span key={String(match)} className="fade-in">{match ? t.match : t.mismatch}</span>
      </p>
      <p className="mt-4 text-sm text-mist-300">{t.tip}</p>
    </div>
  );
}
