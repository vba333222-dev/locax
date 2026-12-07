import clsx from "clsx";
import type { OrderStatus } from "@locax/db";
import type { ReactNode } from "react";

/* Admin speaks Dusk, like the public site: night surfaces, mist type, ember for the one primary action. */

export const inputCls =
  "min-h-11 w-full rounded-xl bg-night-950 px-3.5 text-base text-mist-50 ring-1 ring-inset ring-mist-400 transition-[box-shadow] duration-200 placeholder:text-mist-300 hover:ring-mist-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 aria-invalid:ring-2 aria-invalid:ring-error";
export const selectCls = `${inputCls} cursor-pointer pr-9 [&>option]:bg-night-900 [&>option]:text-mist-50`;
const btnBase = "press inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[0.9375rem] font-semibold transition-[background-color,color,box-shadow,transform] duration-200 disabled:cursor-not-allowed disabled:opacity-60";
export const btnCls = `${btnBase} bg-ember-500 text-night-950 hover:bg-ember-600`;
export const btnGhostCls = `${btnBase} text-mist-50 ring-1 ring-inset ring-mist-400 hover:bg-mist-50/10 hover:ring-mist-200`;
export const btnDangerCls = `${btnBase} text-[#FF9A8F] ring-1 ring-inset ring-[#FF9A8F]/60 hover:bg-[#FF9A8F]/10`;
export const checkCls = "size-5 shrink-0 cursor-pointer accent-ember-500";

export function PageTitle({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-dusk-display text-[clamp(1.75rem,3vw,2.25rem)] font-semibold leading-tight tracking-[-0.03em] text-mist-50">{title}</h1>
        {sub && <p className="mt-1 text-pretty text-sm text-mist-300">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Panel({ title, description, actions, children, className }: { title?: string; description?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={clsx("rounded-[1.5rem] bg-night-900 p-5 ring-1 ring-inset ring-mist-50/10 sm:p-6", className)}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="font-dusk-display text-lg font-semibold tracking-[-0.01em] text-mist-50">{title}</h2>}
            {description && <p className="mt-1 max-w-2xl text-pretty text-sm text-mist-300">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, children, hint, className }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return (
    <label className={clsx("block", className)}>
      <span className="mb-1.5 block text-sm font-medium text-mist-200">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-mist-300">{hint}</span>}
    </label>
  );
}

export function Flash({ msg, err }: { msg?: string; err?: string }) {
  if (!msg && !err) return null;
  return (
    <p
      role={err ? "alert" : "status"}
      data-testid={err ? "flash-error" : "flash-msg"}
      className={clsx("err-in mb-6 rounded-2xl px-4 py-3 text-sm font-semibold ring-1 ring-inset", err ? "bg-mist-50 text-error ring-transparent" : "bg-[#6FC3BC]/10 text-dusk-300 ring-dusk-300/30")}
    >
      {err ?? msg}
    </p>
  );
}

/** Each status, said the way an operator says it. The code stays visible next to it: it is what the audit log shows. */
export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_DEPOSIT: "Waiting for deposit",
  DEPOSIT_RECEIVED: "Deposit received",
  UNDER_REVIEW: "Under review",
  REQUOTE_REQUIRED: "Needs a new quote",
  APPROVED: "Approved",
  PAYING_OUT: "Paying out",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
  REFUNDED: "Refunded",
  EXPIRED: "Expired",
  CANCELLED: "Cancelled",
};

type Tone = "wait" | "act" | "done" | "stop" | "muted";
const STATUS_TONE: Record<OrderStatus, Tone> = {
  PENDING_DEPOSIT: "wait",
  DEPOSIT_RECEIVED: "act",
  UNDER_REVIEW: "act",
  REQUOTE_REQUIRED: "act",
  APPROVED: "act",
  PAYING_OUT: "act",
  COMPLETED: "done",
  REJECTED: "stop",
  REFUNDED: "muted",
  EXPIRED: "muted",
  CANCELLED: "muted",
};
const toneCls: Record<Tone, string> = {
  wait: "bg-mist-50/10 text-mist-100",
  act: "bg-ember-500 text-night-950",
  done: "bg-dusk-300/15 text-dusk-300",
  stop: "bg-[#FF9A8F]/15 text-[#FF9A8F]",
  muted: "bg-mist-50/[0.06] text-mist-300",
};

export function StatusBadge({ status, testId }: { status: OrderStatus; testId?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold", toneCls[STATUS_TONE[status]])}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {STATUS_LABEL[status]}
      <span data-testid={testId} className="font-mono text-[0.6875rem] font-medium tracking-wide opacity-70">
        {status}
      </span>
    </span>
  );
}

export const METHOD_LABEL: Record<string, string> = { cash: "Cash delivery", bank: "Bank transfer", ewallet: "E-wallet", atm: "ATM cardless" };

/** Thousands separators on the integer part only; a fraction is left exactly as stored. */
export const money = (n: string) => {
  const [int = "", frac] = n.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return frac === undefined ? grouped : `${grouped}.${frac}`;
};

/** A stored USDT amount (8 decimals) without the zeros that carry no information: 100.00000000 -> 100. */
export const usdt = (n: string) => money(n.includes(".") ? n.replace(/\.?0+$/, "") : n);

// Operators work in Bali: times are shown in WITA (UTC+8), the zone named so nobody has to guess.
const witaFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Makassar", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export const when = (d: Date | string) => `${witaFmt.format(new Date(d))} WITA`;

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
export function ago(d: Date | string, now = Date.now()): string {
  const min = Math.round((new Date(d).getTime() - now) / 60_000);
  if (Math.abs(min) < 60) return rtf.format(min, "minute");
  const h = Math.round(min / 60);
  return Math.abs(h) < 48 ? rtf.format(h, "hour") : rtf.format(Math.round(h / 24), "day");
}

/** Statuses where an operator has to do something; counted in the nav badge and on the dashboard. */
export const ATTENTION: OrderStatus[] = ["DEPOSIT_RECEIVED", "UNDER_REVIEW", "REQUOTE_REQUIRED", "APPROVED", "PAYING_OUT"];
