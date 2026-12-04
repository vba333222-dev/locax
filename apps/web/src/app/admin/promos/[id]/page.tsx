import clsx from "clsx";
import { ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { can, getPromo, type OrderStatus } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { addPromoCodesAction, setPromoActiveAction } from "../../actions";
import { ago, btnCls, btnGhostCls, Flash, inputCls, money, Panel, StatusBadge, when } from "../../_ui";
import { CopyButton } from "../../orders/[reference]/Client";
import { promoState, ruleText } from "../util";

export const metadata = { title: "Promo" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export default async function PromoPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { user, db } = await requireAdmin("orders.read");
  const { id } = await params;
  const sp = await searchParams;
  if (!UUID.test(id)) notFound();
  const p = await getPromo(db, id);
  if (!p) notFound();
  const owner = can(user.role, "settings.write");
  const st = promoState(p);
  const free = p.codes.filter((c) => !c.used).map((c) => c.code);
  const batch = p.codes.some((c) => c.singleUse);

  return (
    <>
      <Link href="/admin/promos" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-mist-300 transition-colors hover:text-mist-50">
        <ArrowLeft aria-hidden className="size-4" /> Promos
      </Link>
      <Flash msg={sp.msg} err={sp.err} />

      <header className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <h1 className="font-dusk-display text-[clamp(1.75rem,3vw,2.25rem)] font-semibold tracking-[-0.03em] text-mist-50" data-testid="promo-title">{p.title}</h1>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${st.cls}`}>{st.label}</span>
        {owner && (
          <form action={setPromoActiveAction} className="ml-auto">
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="active" value={p.active ? "false" : "true"} />
            <button className={p.active ? btnGhostCls : btnCls}>{p.active ? "Switch off" : "Switch on"}</button>
          </form>
        )}
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Panel title="Rules">
          <dl className="divide-y divide-mist-50/[0.07] text-sm">
            {[
              ["Gives", ruleText(p)],
              ["Minimum", `${p.minUsdt.replace(/\.?0+$/, "") || "0"} USDT`],
              ["Uses", `${p.uses}${p.maxUses !== null ? ` of ${p.maxUses}` : " (no limit)"}`],
              ["Ends", p.expiresAt ? when(p.expiresAt) : "No end date"],
              ["Per customer", p.perContactOnce ? "Once per email / WhatsApp" : "No limit"],
              ["Created", `${when(p.createdAt)} by ${p.createdBy}`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3">
                <dt className="text-mist-300">{k}</dt>
                <dd className="text-right text-mist-50">{v}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel
          title={batch ? `Codes · ${free.length} unused of ${p.codes.length}` : "Code"}
          actions={
            <div className="flex flex-wrap gap-2">
              {free.length > 1 && <CopyButton value={free.join("\n")} label="Copy unused" />}
              <a href={`/admin/promos/${p.id}/codes.csv`} download className="press inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-mist-200 ring-1 ring-inset ring-mist-400 transition-colors hover:bg-mist-50/10 hover:text-mist-50">
                <Download aria-hidden className="size-3.5" /> CSV
              </a>
            </div>
          }
        >
          <ul data-testid="promo-codes" className="grid max-h-[28rem] gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {p.codes.map((c) => (
              <li key={c.code} className={clsx("flex items-center justify-between gap-2 rounded-xl px-3 py-2 ring-1 ring-inset", c.used ? "ring-mist-50/[0.05]" : "bg-night-950 ring-mist-50/10")}>
                <span className={clsx("font-mono text-sm tracking-wide", c.used ? "text-mist-400 line-through" : "text-mist-50")}>{c.code}</span>
                {c.used ? <span className="text-xs text-mist-400">used</span> : <CopyButton value={c.code} label="Copy" />}
              </li>
            ))}
          </ul>
          {owner && batch && (
            <form action={addPromoCodesAction} aria-label="Generate more codes" className="mt-5 flex flex-wrap items-end gap-3 border-t border-mist-50/10 pt-5">
              <input type="hidden" name="id" value={p.id} />
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-mist-200">More codes</span>
                <input name="count" inputMode="numeric" defaultValue="10" autoComplete="off" className={`${inputCls} w-28`} />
              </label>
              <button className={btnGhostCls}>Generate</button>
            </form>
          )}
        </Panel>
      </div>

      <Panel title={`Orders with this promo · ${p.orders.length}`} className="mt-5">
        {p.orders.length === 0 ? (
          <p className="text-sm text-mist-300">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-mist-50/[0.07] text-sm">
            {p.orders.map((o) => (
              <li key={o.reference} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                <Link href={`/admin/orders/${o.reference}`} className="font-mono font-semibold text-mist-50 hover:text-ember-300 hover:underline">{o.reference}</Link>
                <StatusBadge status={o.status as OrderStatus} />
                <span className="text-mist-200">{o.contact}</span>
                <span className="ml-auto font-semibold tabular-nums text-dusk-300">+IDR {money(o.promoIdr)}</span>
                <span className="text-mist-300" title={when(o.createdAt)}>{ago(o.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
