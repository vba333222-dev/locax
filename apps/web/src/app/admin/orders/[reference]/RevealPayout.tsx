"use client";

import { useActionState } from "react";
import { revealPayoutAction } from "../../actions";
import { btnGhostCls } from "../../_ui";

export function RevealPayout({ reference }: { reference: string }) {
  const [state, action, pending] = useActionState(revealPayoutAction, null);
  return (
    <form action={action}>
      <input type="hidden" name="reference" value={reference} />
      {!state && <button className={btnGhostCls} disabled={pending}>{pending ? "Decrypting…" : "Reveal payout details (audited)"}</button>}
      {state && "error" in state && <p role="alert" className="font-semibold text-error">{state.error}</p>}
      {state && "details" in state && (
        <dl data-testid="payout-details" className="space-y-1 text-sm">
          {state.details ? Object.entries(state.details).map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-36 font-semibold">{k}</dt><dd className="break-all">{String(v)}</dd></div>) : <p>No payout details stored.</p>}
        </dl>
      )}
    </form>
  );
}
