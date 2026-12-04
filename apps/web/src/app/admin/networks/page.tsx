import { networks } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { saveNetworkAction } from "../actions";
import { btnCls, Field, Flash, inputCls, Panel } from "../_ui";

export default async function NetworksPage({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { db } = await requireAdmin("settings.write");
  const sp = await searchParams;
  const rows = await db.select().from(networks).orderBy(networks.id);
  return (
    <div className="space-y-6">
      <Flash msg={sp.msg} err={sp.err} />
      <p className="max-w-3xl text-sm text-ink-muted">A deposit address is a business decision and is never pre-filled. Format (and the TRON checksum) is checked on save, but always verify the address in your own wallet and send a small test deposit before enabling a network. Existing orders keep the address they were created with.</p>
      {rows.map((n) => (
        <Panel key={n.id} title={`${n.label} (${n.standard})`}>
          <form action={saveNetworkAction} className="grid gap-4 sm:grid-cols-2" aria-label={n.id}>
            <input type="hidden" name="id" value={n.id} />
            <Field label={`Network fee (${n.feeDenomination})`}><input name="feeAmount" defaultValue={n.feeAmount.replace(/\.?0+$/, "") || "0"} required inputMode="decimal" className={inputCls} /></Field>
            <Field label="Confirmations required"><input name="minConfirmations" defaultValue={n.minConfirmations} required inputMode="numeric" className={inputCls} /></Field>
            <div className="sm:col-span-2"><Field label="Deposit address"><input name="depositAddress" defaultValue={n.depositAddress ?? ""} autoComplete="off" spellCheck={false} className={inputCls + " font-mono"} /></Field></div>
            <Field label="Confirm address change" hint="When changing the address, type its last 6 characters."><input name="confirmAddress" autoComplete="off" className={inputCls} /></Field>
            <label className="flex items-center gap-3 self-end font-semibold"><input type="checkbox" name="enabled" defaultChecked={n.enabled} className="size-5 accent-cypress-900" /> Enabled for orders</label>
            <div className="sm:col-span-2"><button className={btnCls}>Save {n.label}</button></div>
          </form>
        </Panel>
      ))}
    </div>
  );
}
