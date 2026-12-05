"use client";

import clsx from "clsx";
import { LoaderCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { LogoChoice } from "@/components/order/LogoChoice";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { fmt, formatIdr } from "@/i18n";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { BANKS, EWALLETS } from "@/lib/payout";

type Method = "bank" | "ewallet";
const noSpell = { spellCheck: false, autoCapitalize: "off", autoComplete: "off" } as const;

/** Withdraw part or all of the balance to a bank or e-wallet. The server holds the amount at once; an admin pays it out. */
export function WithdrawForm({ locale, t, f, balanceIdr, minIdr, onDone, onCancel }: { locale: Locale; t: Dictionary["account"]; f: Dictionary["orderForm"]; balanceIdr: string; minIdr: string; onDone: () => void; onCancel: () => void }) {
  const [amount, setAmount] = useState(balanceIdr);
  const [method, setMethod] = useState<Method>("ewallet");
  const [v, setV] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: string) => (e: { target: { value: string } }) => setV((p) => ({ ...p, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const details = method === "bank" ? { bankName: v.bankName ?? "", accountNumber: (v.accountNumber ?? "").replace(/\D/g, ""), accountHolder: v.accountHolder ?? "" } : { provider: v.provider ?? "", phoneNumber: (v.phoneNumber ?? "").replace(/[\s-]/g, ""), accountHolder: v.accountHolder ?? "" };
    try {
      const r = await fetch("/api/account/withdrawals", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ amountIdr: amount.replace(/\D/g, ""), method, details }) });
      if (r.ok) return onDone();
      const body = (await r.json().catch(() => ({}))) as { error?: string };
      setError(t.errors[body.error as keyof typeof t.errors] ?? (body.error === "INVALID_INPUT" ? f.errors.INVALID_INPUT : t.errors.generic));
    } catch {
      setError(t.errors.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5" aria-labelledby="withdraw-title">
      <h2 id="withdraw-title" className="font-dusk-display text-xl font-semibold tracking-tight">{t.withdrawTitle}</h2>
      <Input label={t.amount} name="amountIdr" inputMode="numeric" autoComplete="off" suffix="IDR" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} hint={fmt(t.minimum, { min: formatIdr(minIdr, locale) })} required />
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-mist-200">{t.sendTo}</legend>
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-night-950/60 p-1.5 ring-1 ring-inset ring-mist-50/10">
          {(["ewallet", "bank"] as const).map((m) => (
            <label key={m} className={clsx("press relative flex min-h-11 cursor-pointer items-center justify-center rounded-xl px-3 text-center text-sm font-semibold transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ember-500", method === m ? "bg-mist-50 text-night-950" : "text-mist-200 hover:text-mist-50")}>
              <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} className="absolute inset-0 cursor-pointer opacity-0" />
              {t.methods[m]}
            </label>
          ))}
        </div>
      </fieldset>
      {method === "bank" ? (
        <>
          <LogoChoice name="bankName" label={f.bankName} options={BANKS} value={v.bankName ?? ""} onChange={(x) => setV((p) => ({ ...p, bankName: x }))} />
          <Input label={f.accountNumber} name="accountNumber" inputMode="numeric" required value={v.accountNumber ?? ""} onChange={set("accountNumber")} {...noSpell} />
        </>
      ) : (
        <>
          <LogoChoice name="provider" label={f.provider} options={EWALLETS} value={v.provider ?? ""} onChange={(x) => setV((p) => ({ ...p, provider: x }))} />
          <Input label={f.phoneNumber} name="phoneNumber" type="tel" inputMode="tel" required value={v.phoneNumber ?? ""} onChange={set("phoneNumber")} {...noSpell} />
        </>
      )}
      <Input label={f.accountHolder} name="accountHolder" required value={v.accountHolder ?? ""} onChange={set("accountHolder")} autoComplete="name" />
      {error && (
        <p role="alert" className="err-in rounded-xl bg-mist-50 px-3 py-2 text-sm font-medium text-error">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="primary" disabled={busy} aria-busy={busy}>
          {busy && <LoaderCircle aria-hidden className="size-5 animate-spin" />}
          {busy ? t.submitting : t.submit}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          {t.cancel}
        </Button>
      </div>
    </form>
  );
}
