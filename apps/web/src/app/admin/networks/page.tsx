import { networks } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { saveNetworkAction } from "../actions";
import { btnCls, checkCls, Field, Flash, inputCls, PageTitle, Panel } from "../_ui";

export const metadata = { title: "Networks" };

export default async function NetworksPage({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { db } = await requireAdmin("settings.write");
  const sp = await searchParams;
  const rows = await db.select().from(networks).orderBy(networks.id);
  return (
    <div className="space-y-5">
      <Flash msg={sp.msg} err={sp.err} />
      <PageTitle title="Networks" sub="Where customers send USDT, and what each network costs. Only TRC-20 and BEP-20 are watched for deposits, so only those can be enabled." />
      <p className="max-w-3xl rounded-2xl bg-ember-500/[0.07] p-4 text-pretty text-sm text-mist-100 ring-1 ring-inset ring-ember-500/30">A deposit address is a business decision and is never pre-filled. Format (and the TRON checksum) is checked on save, but always verify the address in your own wallet and send a small test deposit before enabling a network. Existing orders keep the address they were created with.</p>
      {rows.map((n) => (
        <Panel key={n.id} title={`${n.label} (${n.standard})`} actions={<span className={`rounded-full px-3 py-1 text-xs font-semibold ${n.enabled && n.depositAddress ? "bg-dusk-300/15 text-dusk-300" : "bg-mist-50/[0.06] text-mist-300"}`}>{n.enabled && n.depositAddress ? "Live for orders" : n.enabled ? "On, no address" : "Off"}</span>}>
          <form action={saveNetworkAction} className="grid gap-4 sm:grid-cols-2" aria-label={n.id}>
            <input type="hidden" name="id" value={n.id} />
            <Field label={`Network fee (${n.feeDenomination})`}><input name="feeAmount" defaultValue={n.feeAmount.replace(/\.?0+$/, "") || "0"} required inputMode="decimal" className={inputCls} /></Field>
            <Field label="Confirmations required"><input name="minConfirmations" defaultValue={n.minConfirmations} required inputMode="numeric" className={inputCls} /></Field>
            <div className="sm:col-span-2"><Field label="Deposit address"><input name="depositAddress" defaultValue={n.depositAddress ?? ""} autoComplete="off" spellCheck={false} className={`${inputCls} font-mono`} /></Field></div>
            <Field label="Confirm address change" hint="When changing the address, type its last 6 characters."><input name="confirmAddress" autoComplete="off" className={inputCls} /></Field>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 self-end font-medium text-mist-100"><input type="checkbox" name="enabled" defaultChecked={n.enabled} className={checkCls} /> Enabled for orders</label>
            <div className="sm:col-span-2"><button className={btnCls}>Save {n.label}</button></div>
          </form>
        </Panel>
      ))}
    </div>
  );
}
