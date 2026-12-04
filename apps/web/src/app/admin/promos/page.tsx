import clsx from "clsx";
import Link from "next/link";
import { can, listPromos } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { createPromoAction } from "../actions";
import { btnCls, checkCls, Field, Flash, inputCls, PageTitle, Panel, when } from "../_ui";
import { CodeModeFields, KindFields } from "./Form";
import { promoState, ruleText } from "./util";

export const metadata = { title: "Promos" };

export default async function PromosPage({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { user, db } = await requireAdmin("orders.read");
  const sp = await searchParams;
  const rows = await listPromos(db);
  const owner = can(user.role, "settings.write");

  return (
    <>
      <Flash msg={sp.msg} err={sp.err} />
      <PageTitle title="Promos" sub="Codes customers enter in the calculator. A promo can be used once per contact unless you say otherwise." />

      <div className={clsx("grid gap-5", owner && "xl:grid-cols-[minmax(0,1fr)_26rem]")}>
        <Panel className="self-start overflow-clip p-0!">
          {rows.length === 0 ? (
            <p className="px-6 py-12 text-center text-mist-300">No promos yet.{owner ? " Create the first one with the form." : ""}</p>
          ) : (
            <ul className="divide-y divide-mist-50/[0.07]" data-testid="promo-list">
              {rows.map((p) => {
                const st = promoState(p);
                return (
                  <li key={p.id}>
                    <Link href={`/admin/promos/${p.id}`} className="group flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-4 transition-colors hover:bg-mist-50/[0.03]">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-mist-50 group-hover:text-ember-300">{p.title}</span>
                        <span className="block text-sm text-mist-300">
                          {ruleText(p)} · {p.codeCount === 1 && p.firstCode ? <span className="font-mono text-mist-200">{p.firstCode}</span> : `${p.codeCount} codes`}
                        </span>
                      </span>
                      <span className="text-sm tabular-nums text-mist-200">
                        {p.uses}
                        {p.maxUses !== null ? ` / ${p.maxUses}` : ""} used
                      </span>
                      {p.expiresAt && <span className="text-sm text-mist-300">until {when(p.expiresAt).replace(/, \d\d:\d\d WITA$/, "")}</span>}
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.cls}`}>{st.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        {owner && (
          <Panel title="New promo" className="self-start">
            <form action={createPromoAction} aria-label="New promo" className="grid gap-4">
              <Field label="Title" hint="Shown to customers, e.g. “Welcome Bali”."><input name="title" required minLength={3} maxLength={60} autoComplete="off" className={inputCls} /></Field>
              <KindFields />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Minimum USDT"><input name="minUsdt" inputMode="decimal" defaultValue="0" autoComplete="off" className={inputCls} /></Field>
                <Field label="Total uses" hint="Empty = no limit"><input name="maxUses" inputMode="numeric" autoComplete="off" className={inputCls} /></Field>
              </div>
              <Field label="Ends on" hint="Empty = no end. Ends at 23:59 WITA."><input name="expires" type="date" className={`${inputCls} [color-scheme:dark]`} /></Field>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-mist-100">
                <input type="checkbox" name="perContactOnce" defaultChecked className={checkCls} /> Once per customer (email / WhatsApp)
              </label>
              <CodeModeFields />
              <button className={btnCls}>Create promo</button>
            </form>
          </Panel>
        )}
      </div>
    </>
  );
}
