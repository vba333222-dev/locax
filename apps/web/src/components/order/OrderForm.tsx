"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useConfig } from "@/hooks/useConfig";
import type { Locale } from "@/i18n/config";
import { localeHref } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { formatDecimal } from "@/i18n";

type Method = "cash" | "bank" | "ewallet";
const isMethod = (v: string | null): v is Method => v === "cash" || v === "bank" || v === "ewallet";

export function OrderForm({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const f = dict.orderForm;
  const q = useSearchParams();
  const router = useRouter();
  const cfg = useConfig(true);
  const usdt = q.get("usdt") ?? "";
  const networkId = q.get("network") ?? "";
  const method = q.get("method");
  const area = q.get("area") ?? "";

  const [v, setV] = useState<Record<string, string>>({});
  const [ackNet, setAckNet] = useState(false);
  const [ackTerms, setAckTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<string[]>([]);
  const set = (k: string) => (e: { target: { value: string } }) => setV((p) => ({ ...p, [k]: e.target.value }));

  const complete = /^\d+(\.\d+)?$/.test(usdt) && networkId !== "" && isMethod(method) && (method !== "cash" || area !== "");
  if (!complete || !isMethod(method)) {
    return (
      <Card>
        <p>{f.missing}</p>
        <ButtonLink href={`${localeHref(locale)}#calculator`} variant="secondary" className="mt-4">
          {f.back}
        </ButtonLink>
      </Card>
    );
  }

  const network = cfg.config?.networks.find((n) => n.id === networkId);
  const loc = cfg.config?.locations.find((l) => l.slug === area);
  const areaName = (dict.locations.items as Record<string, { name: string } | undefined>)[area]?.name ?? loc?.name ?? area;
  const fieldError = (k: string) => (fields.includes(`payoutDetails.${k}`) || fields.includes(k) ? f.errors.INVALID_INPUT : undefined);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFields([]);
    const details =
      method === "cash"
        ? { deliveryAddress: v.deliveryAddress ?? "", ...(v.phone ? { phone: v.phone } : {}) }
        : method === "bank"
          ? { bankName: v.bankName ?? "", accountNumber: (v.accountNumber ?? "").replace(/\s/g, ""), accountHolder: v.accountHolder ?? "" }
          : { provider: v.provider ?? "", phoneNumber: (v.phoneNumber ?? "").replace(/[\s-]/g, ""), accountHolder: v.accountHolder ?? "" };
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ usdt, networkId, payoutMethod: method, ...(method === "cash" ? { locationSlug: area } : {}), customerName: v.name ?? "", customerContact: v.contact ?? "", payoutDetails: details }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 201) {
        router.push(localeHref(locale, `/order/${body.reference}`));
        return;
      }
      const code = (body.error ?? "INTERNAL") as keyof typeof f.errors;
      setError(f.errors[code] ?? f.errors.INTERNAL);
      if (Array.isArray(body.detail?.fields)) setFields(body.detail.fields);
    } catch {
      setError(f.errors.INTERNAL);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr]" noValidate>
      <Card>
        <h2 className="font-display text-2xl font-bold">{f.summary}</h2>
        <dl className="mt-4 divide-y divide-almond-400">
          <div className="flex justify-between gap-4 py-2.5"><dt>{f.amount}</dt><dd className="font-semibold tabular-nums">{formatDecimal(usdt, locale)} USDT</dd></div>
          <div className="flex justify-between gap-4 py-2.5"><dt>{f.network}</dt><dd className="font-semibold">{network ? `${network.label} (${network.standard})` : networkId}</dd></div>
          <div className="flex justify-between gap-4 py-2.5"><dt>{f.payout}</dt><dd className="font-semibold">{dict.calc.methods[method]}</dd></div>
          {method === "cash" && <div className="flex justify-between gap-4 py-2.5"><dt>{f.area}</dt><dd className="font-semibold">{areaName}</dd></div>}
        </dl>
        <p className="mt-4 text-sm text-ink-muted">{f.lockNote}</p>
      </Card>

      <Card>
        <h2 className="font-display text-2xl font-bold">{f.yourDetails}</h2>
        <div className="mt-5 space-y-5">
          <Input label={f.name} autoComplete="name" required value={v.name ?? ""} onChange={set("name")} error={fieldError("customerName")} />
          <Input label={f.contact} hint={f.contactHint} autoComplete="email" required value={v.contact ?? ""} onChange={set("contact")} error={fieldError("customerContact")} />
          {method === "cash" && (
            <>
              <Input label={f.deliveryAddress} required value={v.deliveryAddress ?? ""} onChange={set("deliveryAddress")} error={fieldError("deliveryAddress")} />
              <Input label={f.phone} inputMode="tel" autoComplete="tel" value={v.phone ?? ""} onChange={set("phone")} />
            </>
          )}
          {method === "bank" && (
            <>
              <Input label={f.bankName} required value={v.bankName ?? ""} onChange={set("bankName")} error={fieldError("bankName")} />
              <Input label={f.accountNumber} inputMode="numeric" autoComplete="off" required value={v.accountNumber ?? ""} onChange={set("accountNumber")} error={fieldError("accountNumber")} />
              <Input label={f.accountHolder} required value={v.accountHolder ?? ""} onChange={set("accountHolder")} error={fieldError("accountHolder")} />
            </>
          )}
          {method === "ewallet" && (
            <>
              <Input label={f.provider} required value={v.provider ?? ""} onChange={set("provider")} error={fieldError("provider")} />
              <Input label={f.phoneNumber} inputMode="tel" required value={v.phoneNumber ?? ""} onChange={set("phoneNumber")} error={fieldError("phoneNumber")} />
              <Input label={f.accountHolder} required value={v.accountHolder ?? ""} onChange={set("accountHolder")} error={fieldError("accountHolder")} />
            </>
          )}

          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1 size-5 accent-cypress-900" checked={ackNet} onChange={(e) => setAckNet(e.target.checked)} />
            <span className="text-sm font-medium">{f.ackNetwork}</span>
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1 size-5 accent-cypress-900" checked={ackTerms} onChange={(e) => setAckTerms(e.target.checked)} />
            <span className="text-sm font-medium">
              {f.ackTerms}{" "}
              <a className="underline" href={localeHref(locale, "/terms")} target="_blank" rel="noreferrer">{f.terms}</a>{" · "}
              <a className="underline" href={localeHref(locale, "/risk-disclosure")} target="_blank" rel="noreferrer">{f.risk}</a>
            </span>
          </label>

          {error && <p role="alert" className="rounded-xl border-2 border-error p-3 text-sm font-semibold text-error">{error}</p>}
          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={busy || !ackNet || !ackTerms}>
            {busy ? f.submitting : f.submit}
          </Button>
        </div>
      </Card>
    </form>
  );
}
