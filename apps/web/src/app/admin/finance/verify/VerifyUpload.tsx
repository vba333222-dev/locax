"use client";

import { useState } from "react";
import { btnCls, inputCls } from "../../_ui";

type Diff = { sheet: string; key: string; column: string | null; file: string | null; server: string | null; kind: "changed" | "missing" | "added" };
type Result = { number: string; sha256: string; intact: boolean; total: number; differences: Diff[] } | { error: string; needNumber?: boolean };
const KIND = { changed: "Changed", missing: "Missing in the file", added: "Not in the report" } as const;

/** Upload an exported .xlsx (edited or not); the server lists every value that differs from its archived report. */
export function VerifyUpload() {
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await fetch("/admin/finance/verify/upload", { method: "POST", body: new FormData(e.currentTarget) });
      setRes(r.headers.get("content-type")?.includes("json") ? ((await r.json()) as Result) : { error: r.status === 413 ? "The file is too large to upload." : `Upload failed (${r.status}).` });
    } catch {
      setRes({ error: "Upload failed. Check the connection and try again." });
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <form onSubmit={submit} aria-label="Verify an Excel file" className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-mist-200">Excel file (.xlsx)</span>
          <input type="file" name="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" required className={inputCls} />
        </label>
        {res && "needNumber" in res && res.needNumber && (
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-mist-200">Report number</span>
            <input name="number" required placeholder="LXF-2026-12-0001" autoComplete="off" spellCheck={false} className={inputCls} />
          </label>
        )}
        <button className={btnCls} disabled={busy}>{busy ? "Checking…" : "Check file"}</button>
      </form>
      <div aria-live="polite" className="mt-5">
        {res && "error" in res && <p role="alert" className="rounded-xl bg-mist-50 px-3 py-2 text-sm font-semibold text-error">{res.error}</p>}
        {res && "differences" in res && (
          <div data-testid="verify-result">
            {!res.intact && <p role="alert" className="mb-3 rounded-xl bg-mist-50 px-3 py-2 text-sm font-semibold text-error">The archived record of {res.number} itself no longer matches its fingerprint. Tell the owner.</p>}
            {res.total === 0 ? (
              <p className="rounded-xl bg-[#8FE3B0]/10 px-4 py-3 font-medium text-[#8FE3B0] ring-1 ring-inset ring-[#8FE3B0]/30">Matches the server record of {res.number}.</p>
            ) : (
              <>
                <p className="mb-3 font-medium text-mist-50">{res.total} difference{res.total === 1 ? "" : "s"} from the server record of {res.number}{res.total > res.differences.length ? ` (first ${res.differences.length} shown)` : ""}.</p>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[40rem] text-sm">
                    <thead className="text-left text-xs uppercase tracking-[0.08em] text-mist-300">
                      <tr><th className="py-2 font-medium">Sheet</th><th className="py-2 font-medium">Row</th><th className="py-2 font-medium">Column</th><th className="py-2 font-medium">In the file</th><th className="py-2 font-medium">On the server</th></tr>
                    </thead>
                    <tbody>
                      {res.differences.map((d, i) => (
                        <tr key={i} className="border-t border-mist-50/[0.07] align-top">
                          <td className="py-2 text-mist-200">{d.sheet}</td>
                          <td className="py-2 font-mono text-mist-50">{d.key}</td>
                          <td className="py-2 text-mist-200">{d.column ?? KIND[d.kind]}</td>
                          <td className="py-2 tabular-nums text-[#FF9A8F]">{d.kind === "changed" ? (d.file ?? "(empty)") : ""}</td>
                          <td className="py-2 tabular-nums text-mist-50">{d.kind === "changed" ? (d.server ?? "(empty)") : ""}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
