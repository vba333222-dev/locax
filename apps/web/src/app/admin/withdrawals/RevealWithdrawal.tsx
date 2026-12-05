"use client";

import { Eye } from "lucide-react";
import { useActionState } from "react";
import { revealWithdrawalAction } from "../actions";
import { btnGhostCls } from "../_ui";

const LABEL: Record<string, string> = { bankName: "Bank", accountNumber: "Account number", accountHolder: "Account holder", provider: "E-wallet", phoneNumber: "Phone" };

/** Where to send the money, decrypted on request and logged in the audit. */
export function RevealWithdrawal({ id }: { id: string }) {
  const [state, action, pending] = useActionState(revealWithdrawalAction, null);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      {!state && (
        <button className={btnGhostCls} disabled={pending}>
          <Eye aria-hidden className="size-4" />
          {pending ? "Decrypting…" : "Reveal details"}
        </button>
      )}
      {state && "error" in state && <p role="alert" className="rounded-xl bg-mist-50 px-3 py-2 text-sm font-semibold text-error">{state.error}</p>}
      {state && "details" in state && (
        <dl className="grid gap-1.5 rounded-2xl bg-night-950 p-4 text-sm ring-1 ring-inset ring-ember-500/30">
          {Object.entries(state.details ?? {}).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-mist-300">{LABEL[k] ?? k}</dt>
              <dd className="break-all text-right font-medium text-mist-50">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </form>
  );
}
