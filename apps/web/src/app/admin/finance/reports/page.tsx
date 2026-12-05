import Link from "next/link";
import { can, listFinanceReports } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { btnGhostCls, Flash, PageTitle, Panel, when } from "../../_ui";

export const metadata = { title: "Finance reports" };

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const { user, db } = await requireAdmin("finance.read");
  const sp = await searchParams;
  const rows = await listFinanceReports(db, { limit: 200 });
  return (
    <>
      <Flash msg={sp.msg} err={sp.err} />
      <PageTitle title="Finance reports" sub="Every report is frozen on the server when it is created. Downloads are rendered from those figures, so they never change.">
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/finance" className={btnGhostCls}>Back to Finance</Link>
          {can(user.role, "reports.verify") && <Link href="/admin/finance/verify" className={btnGhostCls}>Verify a file</Link>}
        </div>
      </PageTitle>
      <Panel>
        {rows.length === 0 ? (
          <p className="py-8 text-center text-mist-300">No reports yet. Create one from the Finance page.</p>
        ) : (
          <ul className="grid gap-2" aria-label="Reports">
            {rows.map((r) => (
              <li key={r.number} data-testid="report-row" className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl px-4 py-3 ring-1 ring-inset ring-mist-50/[0.07]">
                <span className="font-mono font-medium text-mist-50">{r.number}</span>
                <span className="text-sm tabular-nums text-mist-200">{r.fromDay === r.toDay ? r.fromDay : `${r.fromDay} to ${r.toDay}`}</span>
                <span className="min-w-0 flex-1 text-sm text-mist-300">{r.createdBy} · {when(r.createdAt)}</span>
                <span className="font-mono text-xs text-mist-300" title={r.sha256}>{r.sha256.slice(0, 16)}</span>
                <span className="flex gap-2">
                  <a className={btnGhostCls} href={`/admin/finance/reports/${r.number}/xlsx`} download>Excel</a>
                  <a className={btnGhostCls} href={`/admin/finance/reports/${r.number}/pdf`} download>PDF</a>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
