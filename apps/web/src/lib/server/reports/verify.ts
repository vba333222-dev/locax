import ExcelJS from "exceljs";
import type { StoredReport } from "@locax/db";
import { CASH_COLUMNS, ORDER_COLUMNS, summaryRows } from "./labels";
import { cashRow, orderRow } from "./xlsx";

export type Difference = { sheet: "Summary" | "Orders" | "Cash Book"; key: string; column: string | null; file: string | null; server: string | null; kind: "changed" | "missing" | "added" };

/** A cell's value as comparable text: numbers (also typed as "Rp1,000" text) as plain decimals, dates as days. */
export function norm(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "object") {
    const o = v as { result?: unknown; richText?: Array<{ text: string }>; text?: string };
    if ("result" in o) return norm(o.result);
    if (o.richText) return norm(o.richText.map((t) => t.text).join(""));
    if (typeof o.text === "string") return norm(o.text);
    return null;
  }
  if (typeof v === "number") return decimal(String(v));
  const s = String(v).trim();
  if (s === "") return null;
  const n = s.replace(/^(-?)\s*Rp\s*/i, "$1").replace(/[,\s]/g, "");
  return /^-?\d+(\.\d+)?$/.test(n) ? decimal(n) : s;
}
const decimal = (s: string) => (s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s).replace(/^-0$/, "0");

async function load(buf: Buffer): Promise<ExcelJS.Workbook | null> {
  try {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buf as never);
    return wb;
  } catch {
    return null;
  }
}

/** The report number written in the Meta sheet, or null when the file has none (or is not an xlsx file). */
export async function readReportNumber(buf: Buffer): Promise<string | null> {
  const wb = await load(buf);
  const v = norm(wb?.getWorksheet("Meta")?.getCell("B1").value);
  return v && /^LXF-\d{4}-\d{2}-\d{4}$/.test(v) ? v : null;
}

function compareSheet(ws: ExcelJS.Worksheet | undefined, sheet: "Orders" | "Cash Book", columns: readonly string[], server: unknown[][]): Difference[] {
  const out: Difference[] = [];
  const expected = new Map(server.map((r) => [String(r[0]), r.map(norm)]));
  const seen = new Set<string>();
  ws?.eachRow((row, n) => {
    if (n === 1) return;
    const cells = columns.map((_, i) => norm(row.getCell(i + 1).value));
    const key = cells[0];
    if (!key || key === "Total") return;
    const exp = expected.get(key);
    if (!exp || seen.has(key)) return void out.push({ sheet, key, column: null, file: null, server: null, kind: "added" });
    seen.add(key);
    columns.forEach((col, i) => {
      if (cells[i] !== exp[i]) out.push({ sheet, key, column: col, file: cells[i] ?? null, server: exp[i] ?? null, kind: "changed" });
    });
  });
  for (const key of expected.keys()) if (!seen.has(key)) out.push({ sheet, key, column: null, file: null, server: null, kind: "missing" });
  return out;
}

/** Every value in the file that differs from the archived report: rows by key, then the summary figures. */
export async function verifyXlsx(buf: Buffer, r: StoredReport): Promise<Difference[]> {
  const wb = await load(buf);
  if (!wb) throw new Error("This is not a readable .xlsx file.");
  const p = r.payload;
  const out = [...compareSheet(wb.getWorksheet("Orders"), "Orders", ORDER_COLUMNS, p.orders.map(orderRow)), ...compareSheet(wb.getWorksheet("Cash Book"), "Cash Book", CASH_COLUMNS, p.cash.map(cashRow))];
  const found = new Map<string, string | null>();
  wb.getWorksheet("Summary")?.eachRow((row) => {
    const label = norm(row.getCell(1).value);
    if (label && !found.has(label)) found.set(label, norm(row.getCell(2).value));
  });
  for (const [label, key] of summaryRows(p.summary)) {
    const server = norm(p.summary[key]);
    if (!found.has(label)) out.push({ sheet: "Summary", key: label, column: null, file: null, server: null, kind: "missing" });
    else if (found.get(label) !== server) out.push({ sheet: "Summary", key: label, column: "Value", file: found.get(label) ?? null, server, kind: "changed" });
  }
  return out;
}
