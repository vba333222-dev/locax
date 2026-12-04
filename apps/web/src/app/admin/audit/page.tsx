import { desc } from "drizzle-orm";
import { auditLog } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { Panel, when } from "../_ui";

export default async function AuditPage() {
  const { db } = await requireAdmin("audit.read");
  const rows = await db.select().from(auditLog).orderBy(desc(auditLog.id)).limit(200);
  return (
    <Panel title="Audit log (latest 200)">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm" data-testid="audit-table">
          <thead><tr className="border-b-2 border-almond-400"><th className="py-2">When</th><th>Actor</th><th>Action</th><th>Target</th><th>Detail</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-almond-400/60 align-top"><td className="py-2 whitespace-nowrap">{when(r.createdAt)}</td><td>{r.actor}</td><td className="font-semibold">{r.action}</td><td className="break-all">{r.target}</td><td className="max-w-md break-all text-xs">{r.detail ? JSON.stringify(r.detail) : ""}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
