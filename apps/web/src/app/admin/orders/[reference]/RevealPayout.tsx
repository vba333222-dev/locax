"use client";

import { Eye } from "lucide-react";
import { useActionState } from "react";
import { revealPayoutAction } from "../../actions";
import { btnGhostCls } from "../../_ui";

// the stored keys, said plainly
const LABEL: Record<string, string> = {
  bankName: "Bank", accountNumber: "Account number", accountHolder: "Account holder", provider: "E-wallet", phoneNumber: "Phone",
  deliveryAddress: "Delivery address", phone: "Courier phone", bank: "ATM bank", acceptsTerms: "Accepted 1 km / 30 min",
};

export function RevealPayout({ reference }: { reference: string }) {
  const [state, action, pending] = useActionState(revealPayoutAction, null);
  return (
    <form action={action}>
      <input type="hidden" name="reference" value={reference} />
      {!state && (
        <button className={btnGhostCls} disabled={pending}>
          <Eye aria-hidden className="size-4" />
          {pending ? "Decrypting…" : "Reveal payout details (audited)"}
        </button>
      )}
      {state && "error" in state && <p role="alert" className="rounded-xl bg-mist-50 px-3 py-2 text-sm font-semibold text-error">{state.error}</p>}
      {state && "details" in state && (
        <dl data-testid="payout-details" className="grid gap-2 rounded-2xl bg-night-950 p-4 text-sm ring-1 ring-inset ring-ember-500/30">
          {state.details ? (
            Object.entries(state.details).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-mist-300">{LABEL[k] ?? k}</dt>
                <dd className="break-all text-right font-medium text-mist-50">{v === true ? "yes" : String(v)}</dd>
              </div>
            ))
          ) : (
            <p className="text-mist-300">No payout details stored.</p>
          )}
        </dl>
      )}
    </form>
  );
}
