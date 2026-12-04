import { desc } from "drizzle-orm";
import { auditLog } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { ago, PageTitle, Panel, when } from "../_ui";

export const metadata = { title: "Audit" };

export default async function AuditPage() {
  const { db } = await requireAdmin("audit.read");
  const rows = await db.select().from(auditLog).orderBy(desc(auditLog.id)).limit(200);
  return (
    <>
      <PageTitle title="Audit log" sub="The latest 200 actions: who did what, and when." />
      <Panel className="overflow-clip p-0!">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] text-left text-sm" data-testid="audit-table">
            <thead className="text-mist-300">
              <tr className="border-b border-mist-50/10">{["When", "Actor", "Action", "Target", "Detail"].map((h) => <th key={h} scope="col" className="px-5 py-3.5 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-mist-50/[0.06] align-top last:border-0">
                  <td className="whitespace-nowrap px-5 py-3 text-mist-200" title={when(r.createdAt)}>{ago(r.createdAt)}</td>
                  <td className="px-5 py-3 text-mist-100">{r.actor}</td>
                  <td className="px-5 py-3"><span className="rounded-full bg-mist-50/[0.07] px-2.5 py-1 font-mono text-xs text-mist-50">{r.action}</span></td>
                  <td className="break-all px-5 py-3 font-mono text-xs text-mist-200">{r.target}</td>
                  <td className="max-w-md px-5 py-3">
                    {r.detail ? (
                      <details className="group">
                        <summary className="cursor-pointer list-none text-xs font-medium text-ember-300 [&::-webkit-details-marker]:hidden">Show detail</summary>
                        <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-night-950 p-3 font-mono text-xs text-mist-200">{JSON.stringify(r.detail, null, 2)}</pre>
                      </details>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="px-5 py-12 text-center text-mist-300">Nothing logged yet.</p>}
        </div>
      </Panel>
    </>
  );
}
