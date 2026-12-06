import Link from "next/link";
import { audit, getFinanceReport } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";
import { idr, summaryRows } from "@/lib/server/reports/labels";
import { btnGhostCls, Field, inputCls, PageTitle, Panel, when } from "../../_ui";
import { VerifyUpload } from "./VerifyUpload";

export const metadata = { title: "Verify a report" };

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ number?: string }> }) {
  const { user, db } = await requireAdmin("reports.verify");
  const sp = await searchParams;
  const number = (sp.number ?? "").trim().toUpperCase();
  const valid = /^LXF-\d{4}-\d{2}-\d{4}$/.test(number);
  const r = valid ? await getFinanceReport(db, number) : null;
  if (r) await audit(db, user.email, "report.verify", number, { by: "number", intact: r.intact });

  return (
    <>
      <PageTitle title="Verify a report" sub="The server keeps the original figures of every report. Check a PDF by its number, or upload an Excel file to see every value that differs from the original.">
        <Link href="/admin/finance/reports" className={btnGhostCls}>All reports</Link>
      </PageTitle>
      <div className="grid gap-6">
        <Panel title="By report number" description="The number is printed in the header and the footer of every PDF, and in the Excel file.">
          <form method="get" aria-label="Find a report" className="flex flex-wrap items-end gap-3">
            <Field label="Report number"><input name="number" required defaultValue={number} placeholder="LXF-2026-12-0001" autoComplete="off" spellCheck={false} className={inputCls} /></Field>
            <button className={btnGhostCls}>Look up</button>
          </form>
          {number && !r && <p role="alert" className="mt-4 text-sm text-[#FF9A8F]">{valid ? `No report ${number} on the server.` : "A report number looks like LXF-2026-12-0001."}</p>}
          {r && (
            <div data-testid="report-record" className="mt-5 grid gap-4">
              <p className={r.intact ? "font-medium text-[#8FE3B0]" : "font-semibold text-[#FF9A8F]"}>{r.intact ? "Archive intact: the stored figures still match their fingerprint." : "Archive altered: the stored figures no longer match their fingerprint. Tell the owner."}</p>
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
                <dt className="text-mist-300">Report</dt><dd className="font-mono text-mist-50">{r.number}</dd>
                <dt className="text-mist-300">Period (WITA)</dt><dd className="text-mist-50">{r.fromDay === r.toDay ? r.fromDay : `${r.fromDay} to ${r.toDay}`}</dd>
                <dt className="text-mist-300">Created</dt><dd className="text-mist-50">{r.createdBy} · {when(r.createdAt)}</dd>
                <dt className="text-mist-300">Fingerprint</dt><dd className="break-all font-mono text-xs text-mist-50">{r.sha256}</dd>
              </dl>
              <dl className="grid gap-x-6 gap-y-1.5 text-sm tabular-nums sm:grid-cols-[1fr_auto] sm:max-w-xl">
                {summaryRows(r.payload.summary).map(([label, key]) => {
                  const v = String(r.payload.summary[key]);
                  return (
                    <div key={key} className="contents">
                      <dt className="text-mist-300">{label}</dt>
                      <dd className="text-right text-mist-50">{key === "usdt" ? `${v} USDT` : typeof r.payload.summary[key] === "number" ? v : idr(v)}</dd>
                    </div>
                  );
                })}
              </dl>
              <p className="flex gap-2">
                <a className={btnGhostCls} href={`/admin/finance/reports/${r.number}/xlsx`} download>Excel</a>
                <a className={btnGhostCls} href={`/admin/finance/reports/${r.number}/pdf`} download>PDF</a>
              </p>
            </div>
          )}
        </Panel>
        <Panel title="By Excel file" description="Upload a .xlsx exported from LocaX, edited or not (up to 5 MB). Formatting does not matter; values do.">
          <VerifyUpload />
        </Panel>
      </div>
    </>
  );
}
