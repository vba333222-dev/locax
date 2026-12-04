import type { ReactNode } from "react";

export const inputCls = "min-h-11 w-full rounded-lg border-2 border-almond-400 bg-almond-50 px-3 text-base text-ink";
export const btnCls = "inline-flex min-h-11 items-center justify-center rounded-lg bg-cypress-900 px-4 font-semibold text-almond-200 hover:bg-cypress-800";
export const btnGhostCls = "inline-flex min-h-11 items-center justify-center rounded-lg border-2 border-cypress-900 px-4 font-semibold text-cypress-900 hover:bg-almond-300/60";
export const btnDangerCls = "inline-flex min-h-11 items-center justify-center rounded-lg border-2 border-error px-4 font-semibold text-error hover:bg-almond-300/60";

export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border-2 border-almond-400 bg-almond-50 p-5 ${className}`}>
      {title && <h2 className="mb-4 font-display text-xl font-bold">{title}</h2>}
      {children}
    </section>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-muted">{hint}</span>}
    </label>
  );
}

export function Flash({ msg, err }: { msg?: string; err?: string }) {
  if (!msg && !err) return null;
  return (
    <p role={err ? "alert" : "status"} data-testid={err ? "flash-error" : "flash-msg"} className={`mb-5 rounded-xl border-2 p-3 text-sm font-semibold ${err ? "border-error text-error" : "border-success text-success"}`}>
      {err ?? msg}
    </p>
  );
}

export const money = (n: string) => n.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
export const when = (d: Date | string) => new Date(d).toISOString().replace("T", " ").slice(0, 19) + " UTC";
