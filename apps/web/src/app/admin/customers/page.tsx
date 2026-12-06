import { Search } from "lucide-react";
import Link from "next/link";
import { listCustomers } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { ago, inputCls, money, PageTitle, Panel, when } from "../_ui";

export const metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { db } = await requireAdmin("orders.read");
  const q = (await searchParams).q?.trim() ?? "";
  const rows = await listCustomers(db, q);
  return (
    <>
      <PageTitle title="Customers" sub="People with a LocaX account and their balance (ATM remainders they have not used or withdrawn yet).">
        <form action="/admin/customers" role="search" className="relative w-full sm:w-72">
          <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-mist-300" />
          <label className="sr-only" htmlFor="customer-q">Find a customer by name or email</label>
          <input id="customer-q" name="q" type="search" defaultValue={q} placeholder="Name or email…" autoComplete="off" spellCheck={false} className={`${inputCls} pl-10`} />
        </form>
      </PageTitle>
      <Panel className="overflow-clip p-0!">
        {rows.length === 0 ? (
          <p className="px-6 py-12 text-center text-mist-300">{q ? `No customer matches “${q}”.` : "No customers yet. They appear after their first sign-in."}</p>
        ) : (
          <ul className="divide-y divide-mist-50/[0.07]">
            {rows.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/customers/${c.id}`} className="group flex flex-wrap items-center justify-between gap-x-5 gap-y-1 px-6 py-4 transition-colors hover:bg-mist-50/[0.03]">
                  <span className="min-w-0">
                    {c.fullName && <span className="block font-semibold text-mist-50 group-hover:text-ember-300">{c.fullName}</span>}
                    <span className={c.fullName ? "block break-all text-sm text-mist-200" : "block break-all font-semibold text-mist-50 group-hover:text-ember-300"}>{c.email}</span>
                    <span className="text-sm text-mist-300" title={when(c.createdAt)}>joined {ago(c.createdAt)}</span>
                  </span>
                  <span className="font-dusk-display text-lg font-semibold tabular-nums text-mist-50">Rp{money(c.balanceIdr)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
