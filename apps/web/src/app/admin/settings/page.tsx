import { getSetting } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { saveQuoteValidityAction, saveRateConfigAction, savePricingAction, saveSupportTelegramAction, saveSupportWhatsAppAction, setOrdersEnabledAction, saveBalanceSettingsAction, savePayoutMethodsAction } from "../actions";
import { btnCls, btnGhostCls, checkCls, Field, Flash, inputCls, METHOD_LABEL, PageTitle, Panel, selectCls } from "../_ui";

export const metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { db } = await requireAdmin("settings.write");
  const sp = await searchParams;
  const [p, validity, enabled, rc, tg, wa] = await Promise.all([getSetting(db, "pricing"), getSetting(db, "quote_validity_seconds"), getSetting(db, "orders_enabled"), getSetting(db, "rate_config"), getSetting(db, "support_telegram"), getSetting(db, "support_whatsapp")]);
  const [atmNote, withdrawMin, methods] = await Promise.all([getSetting(db, "atm_note_idr"), getSetting(db, "withdraw_min_idr"), getSetting(db, "payout_methods")]);
  const num = (name: string, label: string, v: string, hint?: string) => <Field label={label} hint={hint}><input name={name} defaultValue={v} required inputMode="decimal" className={inputCls} /></Field>;
  return (
    <div className="space-y-5">
      <Flash msg={sp.msg} err={sp.err} />
      <PageTitle title="Settings" sub="Every change is saved to the audit log with your name." />
      <Panel title="Ordering switch" className={enabled ? "ring-dusk-300/40" : ""}>
        <p className="mb-4 text-pretty text-mist-200" data-testid="orders-switch">Currently <strong className={enabled ? "text-dusk-300" : "text-mist-50"}>{enabled ? "ON" : "OFF"}</strong>. Customers can order only when this switch and the server flag (ORDERS_ENABLED) are both ON. Keep OFF until legal and operational readiness is confirmed.</p>
        <form action={setOrdersEnabledAction} className="flex flex-wrap items-end gap-3" aria-label="Ordering switch">
          <input type="hidden" name="enabled" value={enabled ? "false" : "true"} />
          {!enabled && <Field label='Type "OPEN ORDERS" to confirm'><input name="confirm" autoComplete="off" className={inputCls} /></Field>}
          <button className={enabled ? btnGhostCls : btnCls}>{enabled ? "Turn ordering OFF" : "Turn ordering ON"}</button>
        </form>
      </Panel>
      <Panel title="Pricing">
        <form action={savePricingAction} className="grid gap-4 sm:grid-cols-2" aria-label="Pricing">
          <Field label="Service fee mode">
            <select name="feeMode" defaultValue={p.feeMode} className={selectCls}>
              <option value="DEDUCT_PERCENT">Deduct percent from payout</option>
              <option value="ADD_PERCENT">Add percent (customer sends extra USDT)</option>
              <option value="FIXED">Fixed fee in IDR</option>
            </select>
          </Field>
          {num("servicePercent", "Service percent", p.servicePercent, "2 means 2%")}
          {num("spreadPercent", "Rate spread (%)", p.spreadPercent ?? "0", "Taken from the converted amount and shown to customers as its own line. 0.7 means 0.7%; 0 turns it off.")}
          {num("fixedServiceFeeIdr", "Fixed service fee (IDR)", p.fixedServiceFeeIdr)}
          {num("minUsdt", "Minimum USDT", p.minUsdt)}
          {num("maxUsdt", "Maximum USDT", p.maxUsdt)}
          {num("minPayoutIdr", "Minimum payout (IDR)", p.minPayoutIdr)}
          <div className="sm:col-span-2"><button className={btnCls}>Save pricing</button><span className="ml-3 text-xs text-mist-300">Applies to new orders only. Locked quotes never change.</span></div>
        </form>
      </Panel>

      <Panel title="Quote validity">
        <form action={saveQuoteValidityAction} className="flex items-end gap-3" aria-label="Quote validity">
          <Field label="Seconds (60 to 3600)"><input name="seconds" defaultValue={String(validity)} required inputMode="numeric" className={inputCls} /></Field>
          <button className={btnCls}>Save</button>
        </form>
      </Panel>

      <Panel title="Rate source">
        <form action={saveRateConfigAction} className="grid gap-4 sm:grid-cols-2" aria-label="Rate source">
          <Field label="Primary source"><select name="primary" defaultValue={rc?.priority[0] ?? "indodax"} className={selectCls}><option value="indodax">Indodax</option><option value="tokocrypto">Tokocrypto</option></select></Field>
          <Field label="Mode" hint="Manual pins the primary source and never falls back."><select name="mode" defaultValue={rc?.mode.type ?? "auto"} className={selectCls}><option value="auto">Auto (fall back to the other source)</option><option value="manual">Manual (primary only)</option></select></Field>
          <Field label="Price basis"><select name="basis" defaultValue={rc?.basis ?? "bid"} className={selectCls}><option value="bid">Bid (recommended: we buy USDT)</option><option value="mid">Mid</option><option value="last">Last</option><option value="ask">Ask</option></select></Field>
          <Field label="Stale after (seconds)"><input name="staleSeconds" defaultValue={String((rc?.staleMs ?? 30000) / 1000)} required inputMode="numeric" className={inputCls} /></Field>
          <Field label="Source disagreement band (%)"><input name="band" defaultValue={rc?.sanityBandPct ?? "2"} required inputMode="decimal" className={inputCls} /></Field>
          <Field label="If sources disagree beyond the band"><select name="discrepancy" defaultValue={rc?.discrepancyAction ?? "warn"} className={selectCls}><option value="warn">Warn only</option><option value="block">Pause quotes</option></select></Field>
          <div className="flex gap-3 sm:col-span-2"><button className={btnCls}>Save rate settings</button><button name="reset" value="1" formNoValidate className={btnGhostCls}>Reset to environment defaults</button></div>
          <p className="text-xs text-mist-300 sm:col-span-2">{rc ? "Using admin-saved settings." : "Using the worker's environment defaults."} The market worker applies changes within about 10 seconds.</p>
        </form>
      </Panel>

      <Panel title="Payout methods" description="What customers can choose in the calculator. A method switched off disappears there and new orders with it are refused; orders already placed carry on.">
        <form action={savePayoutMethodsAction} aria-label="Payout methods" className="grid gap-4">
          <div className="grid gap-2 sm:grid-cols-2">
            {(["cash", "bank", "ewallet", "atm"] as const).map((k) => (
              <label key={k} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl px-4 ring-1 ring-inset ring-mist-50/10 transition-colors hover:ring-mist-50/25 has-[:checked]:bg-mist-50/[0.05]">
                <input type="checkbox" name={k} defaultChecked={methods[k]} className={checkCls} />
                <span className="font-medium text-mist-50">{METHOD_LABEL[k]}</span>
              </label>
            ))}
          </div>
          <div><button className={btnCls}>Save payout methods</button></div>
        </form>
      </Panel>

      <Panel title="ATM and balance" description="A cardless ATM pays whole banknotes; the rest of an ATM payout goes to the customer's LocaX balance.">
        <form action={saveBalanceSettingsAction} className="grid gap-4 sm:grid-cols-2" aria-label="ATM and balance">
          <Field label="ATM banknote (IDR)" hint="100000 works at every ATM; 50000 leaves smaller remainders but some ATMs only hold Rp100k notes."><input name="atmNote" defaultValue={atmNote} required inputMode="numeric" className={inputCls} /></Field>
          <Field label="Smallest withdrawal (IDR)"><input name="withdrawMin" defaultValue={withdrawMin} required inputMode="numeric" className={inputCls} /></Field>
          <div className="sm:col-span-2"><button className={btnCls}>Save ATM and balance</button></div>
        </form>
      </Panel>

      <Panel title="Support contact">
        <p className="mb-4 text-mist-200" data-testid="support-telegram">{tg ? <>Customers see <strong>@{tg}</strong> on the home page, in the footer and on their order page, and a floating Telegram button on every page.</> : "No support contact is shown on the site."}</p>
        <form action={saveSupportTelegramAction} className="flex flex-wrap items-end gap-3" aria-label="Support contact">
          <Field label="Telegram username" hint="@name, name or a t.me link"><input name="telegram" defaultValue={tg ? `@${tg}` : ""} autoComplete="off" spellCheck={false} className={inputCls} /></Field>
          <button className={btnCls}>Save Telegram</button>
          {tg && <button name="clear" value="1" formNoValidate className={btnGhostCls}>Remove from site</button>}
        </form>
      </Panel>

      <Panel title="WhatsApp button">
        <p className="mb-4 text-pretty text-mist-200" data-testid="support-whatsapp">{wa ? <>The floating button on every page opens a chat with <strong>{wa}</strong>. The number itself is not shown on the site.</> : "No WhatsApp button is shown on the site."}</p>
        <form action={saveSupportWhatsAppAction} className="flex flex-wrap items-end gap-3" aria-label="WhatsApp button">
          <Field label="WhatsApp number" hint="Start with + and the country code"><input name="whatsapp" type="tel" inputMode="tel" defaultValue={wa} placeholder="+62 812 3456 7890…" autoComplete="off" className={inputCls} /></Field>
          <button className={btnCls}>Save WhatsApp</button>
          {wa && <button name="clear" value="1" formNoValidate className={btnGhostCls}>Remove button</button>}
        </form>
      </Panel>

    </div>
  );
}
