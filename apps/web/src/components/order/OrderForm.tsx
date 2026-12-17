"use client";

import clsx from "clsx";
import { Check, LoaderCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, ViewTransition, type FormEvent, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { LogoChoice } from "./LogoChoice";
import { prefillFrom, type AccountChoice } from "./account-choice";
import dynamic from "next/dynamic";

// customer accounts are decided at build time; without them Clerk is never loaded
const ACCOUNTS = process.env.NEXT_PUBLIC_ACCOUNTS === "1";
const OrderAccount = ACCOUNTS ? dynamic(() => import("./OrderAccount").then((x) => x.OrderAccount), { ssr: false }) : () => null;
const NO_ACCOUNT: AccountChoice = { signedIn: false, balanceIdr: "0", use: false };
import { useConfig } from "@/hooks/useConfig";
import type { Locale } from "@/i18n/config";
import { localeHref } from "@/i18n/config";
import { rememberOrder } from "@/lib/device-orders";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt, formatDecimal, formatIdr } from "@/i18n";
import { BANKS, EWALLETS, type PayoutOption } from "@/lib/payout";

type Method = "cash" | "bank" | "ewallet" | "atm";
const isMethod = (v: string | null): v is Method => v === "cash" || v === "bank" || v === "ewallet" || v === "atm";

/** The fields each payout method needs. `required` drives the client check; the server validates formats. */
type FieldDef = { k: string; label: (f: Dictionary["orderForm"]) => string; required: boolean; serverKey: string; props?: Record<string, string | boolean>; options?: readonly PayoutOption[] };
const noSpell = { spellCheck: false, autoCapitalize: "off" };
const methodFields: Record<Method, FieldDef[]> = {
  cash: [
    { k: "deliveryAddress", label: (f) => f.deliveryAddress, required: true, serverKey: "deliveryAddress", props: { autoComplete: "street-address" } },
    { k: "phone", label: (f) => f.phone, required: false, serverKey: "phone", props: { inputMode: "tel", autoComplete: "tel", ...noSpell } },
  ],
  bank: [
    { k: "bankName", label: (f) => f.bankName, required: true, serverKey: "bankName", options: BANKS },
    { k: "accountNumber", label: (f) => f.accountNumber, required: true, serverKey: "accountNumber", props: { inputMode: "numeric", autoComplete: "off", ...noSpell } },
    { k: "accountHolder", label: (f) => f.accountHolder, required: true, serverKey: "accountHolder", props: { autoComplete: "off" } },
  ],
  ewallet: [
    { k: "provider", label: (f) => f.provider, required: true, serverKey: "provider", options: EWALLETS },
    { k: "phoneNumber", label: (f) => f.phoneNumber, required: true, serverKey: "phoneNumber", props: { inputMode: "tel", autoComplete: "off", ...noSpell } },
    { k: "accountHolder", label: (f) => f.accountHolder, required: true, serverKey: "accountHolder", props: { autoComplete: "off" } },
  ],
  atm: [
    { k: "atmBank", label: (f) => f.atmBank, required: true, serverKey: "bank", options: BANKS },
    { k: "atmPhone", label: (f) => f.atmPhone, required: true, serverKey: "phoneNumber", props: { inputMode: "tel", autoComplete: "tel", ...noSpell } },
  ],
};

/** A numbered group of the form, so a long form reads as three short steps. */
function Group({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-5 border-t border-mist-50/10 pt-7 first:border-t-0 first:pt-0">
      <legend className="float-left flex w-full items-center gap-3 font-dusk-display text-xl font-semibold tracking-[-0.01em] text-mist-50">
        <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-full bg-mist-50/10 text-sm font-medium tabular-nums">
          {n}
        </span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

/** A native checkbox, drawn large: label and box share one hit target, the tick draws in. */
function Ack({ name, checked, onChange, error, children }: { name: string; checked: boolean; onChange: (v: boolean) => void; error?: string; children: ReactNode }) {
  return (
    <div>
      <label className={clsx("ack flex cursor-pointer items-start gap-3.5 rounded-2xl p-3.5 ring-1 ring-inset transition-[box-shadow,background-color] duration-200", checked ? "bg-mist-50/[0.06] ring-mist-50/20" : error ? "ring-2 ring-mist-50" : "ring-mist-50/10 hover:ring-mist-50/25")}>
        <span className="relative mt-0.5 inline-flex size-6 shrink-0">
          <input type="checkbox" name={name} aria-invalid={error ? true : undefined} className="peer size-6 cursor-pointer appearance-none rounded-lg bg-night-950 ring-1 ring-inset ring-mist-400 transition-colors checked:bg-ember-500 checked:ring-ember-500" checked={checked} onChange={(e) => onChange(e.target.checked)} />
          <Check aria-hidden strokeWidth={3} className="ack-tick pointer-events-none absolute inset-1 size-4 text-night-950 opacity-0 peer-checked:opacity-100" />
        </span>
        <span className="text-[0.9375rem] text-mist-100">{children}</span>
      </label>
      {error && <p className="err-in mt-2 rounded-xl bg-mist-50 px-3 py-2 text-sm font-medium text-error">{error}</p>}
    </div>
  );
}

export function OrderForm({ locale, dict }: { locale: Locale; dict: Pick<Dictionary, "calc" | "locations" | "orderForm"> }) {
  const f = dict.orderForm;
  const q = useSearchParams();
  const router = useRouter();
  const cfg = useConfig(true);
  const usdt = q.get("usdt") ?? "";
  const networkId = q.get("network") ?? "";
  const method = q.get("method");
  const area = q.get("area") ?? "";
  // the promo carried from the calculator; dropped only when the customer chooses to continue without it
  const [promoCode, setPromoCode] = useState(q.get("promo") ?? "");
  const [promoRefused, setPromoRefused] = useState<string | null>(null);

  const [v, setV] = useState<Record<string, string>>({});
  const [ackNet, setAckNet] = useState(false);
  const [ackTerms, setAckTerms] = useState(false);
  const [ackAtm, setAckAtm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [server, setServer] = useState<string[]>([]);
  const [missing, setMissing] = useState<string[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const trapRef = useRef<HTMLInputElement>(null);
  const [acct, setAcct] = useState<AccountChoice>(NO_ACCOUNT);
  const [acctRefresh, setAcctRefresh] = useState(0);
  const leaving = useRef(false);
  const set = (k: string) => (e: { target: { value: string } }) => setV((p) => ({ ...p, [k]: e.target.value }));
  // what the profile filled in is not the customer's typing: leaving with only that needs no warning
  const [prefilled, setPrefilled] = useState<Record<string, string>>({});
  const onPrefill = useCallback((a: Parameters<typeof prefillFrom>[1]) => {
    setV((p) => prefillFrom(p, a));
    setPrefilled(prefillFrom({}, a));
  }, []);
  const dirty = Object.entries(v).some(([k, x]) => x.trim() !== "" && x !== prefilled[k]);

  // typed details are personal and slow to re-enter: warn before the tab or the page is left with them
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      if (leaving.current) return;
      e.preventDefault();
    };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const complete = /^\d+(\.\d+)?$/.test(usdt) && networkId !== "" && isMethod(method) && (method !== "cash" || area !== "");
  if (!complete || !isMethod(method)) {
    return (
      <Card className="max-w-xl">
        <p className="text-lg text-mist-100">{f.missing}</p>
        <ButtonLink href={`${localeHref(locale)}#calculator`} variant="secondary" className="mt-6 px-6">
          {f.back}
        </ButtonLink>
      </Card>
    );
  }

  // an old link (or a tab left open) can carry a method switched off in Admin since: say so before anything is typed
  if (cfg.config?.payoutMethods && !cfg.config.payoutMethods[method]) {
    return (
      <Card className="max-w-xl">
        <p className="text-lg text-mist-100">{f.errors.METHOD_UNAVAILABLE}</p>
        <ButtonLink href={`${localeHref(locale)}#calculator`} variant="secondary" className="mt-6 px-6">
          {f.back}
        </ButtonLink>
      </Card>
    );
  }

  const network = cfg.config?.networks.find((n) => n.id === networkId);
  const loc = cfg.config?.locations.find((l) => l.slug === area);
  const areaName = (dict.locations.items as Record<string, { name: string } | undefined>)[area]?.name ?? loc?.name ?? area;
  const fields = methodFields[method];
  const fieldError = (k: string, serverKey = k) =>
    missing.includes(k) ? f.required : server.includes(`payoutDetails.${serverKey}`) || server.includes(serverKey) ? f.errors.INVALID_INPUT : undefined;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || !isMethod(method)) return;
    // ATM pays whole notes and keeps the remainder in an account: sign in first (the card says so and links back here)
    if (ACCOUNTS && method === "atm" && !acct.signedIn) {
      setError(f.errors.ACCOUNT_REQUIRED);
      document.getElementById("atm-sign-in")?.focus();
      return;
    }
    // client check: only what is plainly missing; formats are the server's call
    const need = [
      ...(["name", "contact"] as const).filter((k) => !v[k]?.trim()),
      ...fields.filter((d) => d.required && !v[d.k]?.trim()).map((d) => d.k),
      ...(ackNet ? [] : ["ackNetwork"]),
      ...(ackTerms ? [] : ["ackTerms"]),
      ...(method === "atm" && !ackAtm ? ["ackAtm"] : []),
    ];
    setMissing(need);
    setServer([]);
    if (need.length) {
      setError(f.errors.INVALID_INPUT);
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    setError(null);
    const details =
      method === "cash"
        ? { deliveryAddress: v.deliveryAddress ?? "", ...(v.phone ? { phone: v.phone } : {}) }
        : method === "bank"
          ? { bankName: v.bankName ?? "", accountNumber: (v.accountNumber ?? "").replace(/\s/g, ""), accountHolder: v.accountHolder ?? "" }
          : method === "ewallet"
            ? { provider: v.provider ?? "", phoneNumber: (v.phoneNumber ?? "").replace(/[\s-]/g, ""), accountHolder: v.accountHolder ?? "" }
            : { bank: v.atmBank ?? "", phoneNumber: (v.atmPhone ?? "").replace(/[\s-]/g, ""), acceptsTerms: ackAtm };
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ usdt, networkId, payoutMethod: method, ...(method === "cash" ? { locationSlug: area } : {}), customerName: v.name ?? "", customerContact: v.contact ?? "", website2: trapRef.current?.value ?? "", payoutDetails: details, ...(promoCode ? { promoCode } : {}), ...(acct.use ? { useBalance: true, expectedBalanceIdr: acct.balanceIdr } : {}) }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 201) {
        leaving.current = true;
        rememberOrder(body.reference);
        router.push(localeHref(locale, `/order/${body.reference}`));
        return;
      }
      if (body.error === "PROMO_INVALID") {
        const reason = (body.detail?.reason ?? "UNKNOWN") as keyof typeof dict.calc.promo.reasons;
        setPromoRefused(fmt(f.promoRefused, { reason: fmt(dict.calc.promo.reasons[reason] ?? dict.calc.promo.reasons.UNKNOWN, { min: body.detail?.minUsdt ?? "" }) }));
        setBusy(false);
        return;
      }
      if (body.error === "BALANCE_CHANGED") setAcctRefresh((n) => n + 1);
      const code = (body.error ?? "INTERNAL") as keyof typeof f.errors;
      setError(f.errors[code] ?? f.errors.INTERNAL);
      if (Array.isArray(body.detail?.fields)) {
        setServer(body.detail.fields);
        requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      }
    } catch {
      setError(f.errors.INTERNAL);
    } finally {
      setBusy(false);
    }
  }

  const row = (label: string, value: ReactNode) => (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="text-mist-300">{label}</dt>
      <dd className="text-right font-medium text-mist-50">{value}</dd>
    </div>
  );

  return (
    <form ref={formRef} onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10" noValidate>
      {/* the ticket: the selection carried over from the calculator (same view-transition name, so it morphs from there) */}
      <ViewTransition name="quote-ticket" share="morph" default="none">
        <div className="ticket relative overflow-clip rounded-[2rem] bg-night-800 p-6 ring-1 ring-inset ring-mist-50/10 sm:p-8 lg:sticky lg:top-24">
          <h2 className="text-sm font-medium text-mist-200">{f.summary}</h2>
          <p className="mt-3 font-dusk-display text-[clamp(2.5rem,5vw,3.5rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums text-ember-500">
            {formatDecimal(usdt, locale)} <span className="text-xl tracking-normal text-mist-200">USDT</span>
          </p>
          <div aria-hidden className="ticket-tear my-6" />
          <dl className="divide-y divide-mist-50/10">
            {row(f.network, network ? `${network.label} (${network.standard})` : networkId)}
            {row(f.payout, dict.calc.methods[method])}
            {method === "cash" && row(f.area, areaName)}
            {promoCode && row(dict.calc.promo.label, promoCode)}
            {acct.use && row(f.fromBalance, <span className="tabular-nums text-ember-300">+{formatIdr(acct.balanceIdr, locale)}</span>)}
          </dl>
          {promoRefused && (
            <div role="alert" className="err-in mt-5 rounded-2xl bg-mist-50 p-4 text-sm">
              <p className="font-medium text-error">{promoRefused}</p>
              <button
                type="button"
                onClick={() => {
                  setPromoCode("");
                  setPromoRefused(null);
                  const u = new URL(window.location.href);
                  u.searchParams.delete("promo");
                  window.history.replaceState(null, "", u);
                }}
                className="press mt-3 inline-flex min-h-11 items-center rounded-full bg-night-950 px-5 font-semibold text-mist-50"
              >
                {f.promoDrop}
              </button>
            </div>
          )}
          <p className="mt-5 text-pretty text-sm text-mist-300">{f.lockNote}</p>
          {/* a new tab: the form, its quote and what was typed stay put */}
          <a href={localeHref(locale, "/guide#networks")} target="_blank" rel="noopener" className="draw-link mt-3 inline-flex min-h-11 items-center text-sm font-medium text-ember-300">
            {dict.calc.guideLink}
          </a>
        </div>
      </ViewTransition>

      <Card className="grid gap-8">
        <Group n={1} title={f.yourDetails}>
          <Input label={f.name} name="name" autoComplete="name" required value={v.name ?? ""} onChange={set("name")} error={fieldError("name", "customerName")} />
          <Input label={f.contact} name="contact" hint={f.contactHint} autoComplete="email" spellCheck={false} autoCapitalize="off" required value={v.contact ?? ""} onChange={set("contact")} error={fieldError("contact", "customerContact")} />
        </Group>

        <Group n={2} title={dict.calc.methods[method]}>
          <OrderAccount locale={locale} f={f} atm={method === "atm"} onChange={setAcct} onPrefill={onPrefill} refresh={acctRefresh} />
          {method === "atm" && (
            <div className="rounded-2xl bg-ember-500/[0.07] p-4 ring-1 ring-inset ring-ember-500/30 sm:p-5">
              <p className="font-semibold text-mist-50">{f.atmTitle}</p>
              <ol className="mt-3 grid gap-2.5 text-[0.9375rem] text-mist-100">
                {f.atmRules.map((r, i) => (
                  <li key={r} className="flex gap-3">
                    <span aria-hidden className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-ember-500 text-xs font-semibold tabular-nums text-night-950">{i + 1}</span>
                    <span className="text-pretty">{r}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {fields.map((d) =>
            d.options ? (
              <LogoChoice key={d.k} name={d.k} label={d.label(f)} options={d.options} value={v[d.k] ?? ""} onChange={(x) => setV((p) => ({ ...p, [d.k]: x }))} error={fieldError(d.k, d.serverKey)} />
            ) : (
              <Input key={d.k} label={d.label(f)} name={d.k} required={d.required} value={v[d.k] ?? ""} onChange={set(d.k)} error={fieldError(d.k, d.serverKey)} {...d.props} />
            ),
          )}
        </Group>

        <Group n={3} title={f.confirmTitle}>
          {method === "atm" && (
            <Ack name="ackAtm" checked={ackAtm} onChange={setAckAtm} error={missing.includes("ackAtm") ? f.ackRequired : undefined}>
              {f.ackAtm}
            </Ack>
          )}
          <Ack name="ackNetwork" checked={ackNet} onChange={setAckNet} error={missing.includes("ackNetwork") ? f.ackRequired : undefined}>
            {f.ackNetwork}
          </Ack>
          <Ack name="ackTerms" checked={ackTerms} onChange={setAckTerms} error={missing.includes("ackTerms") ? f.ackRequired : undefined}>
            {f.ackTerms}{" "}
            <a className="draw-link font-medium text-mist-50" href={localeHref(locale, "/terms")} target="_blank" rel="noopener noreferrer">
              {f.terms}
            </a>
            {" · "}
            <a className="draw-link font-medium text-mist-50" href={localeHref(locale, "/risk-disclosure")} target="_blank" rel="noopener noreferrer">
              {f.risk}
            </a>
          </Ack>

          <div aria-live="polite">
            {error && <p className="err-in rounded-2xl bg-mist-50 p-4 text-sm font-medium text-error">{error}</p>}
          </div>
          <Button type="submit" variant="primary" size="lg" className="w-full" aria-busy={busy || undefined}>
            {busy && <LoaderCircle aria-hidden className="size-5 animate-spin" />}
            {busy ? f.submitting : f.submit}
          </Button>
        </Group>
        {/* for form-filling bots only: out of sight, out of the tab order and hidden from screen readers; the server refuses it when filled */}
        <div aria-hidden className="absolute -left-[9999px]">
          <input ref={trapRef} type="text" name="website2" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" />
        </div>
      </Card>
    </form>
  );
}
