import { audit, can, getFinanceReport } from "@locax/db";
import { currentAdmin } from "@/lib/server/admin";
import { json, sameOrigin } from "@/lib/server/http";
import { readReportNumber, verifyXlsx } from "@/lib/server/reports/verify";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX = 5 * 1024 * 1024;
const SHOWN = 500;
const NUMBER = /^LXF-\d{4}-\d{2}-\d{4}$/;

/** Compares an uploaded .xlsx with the archived report it names (Meta sheet) or the number typed in. */
export async function POST(req: Request): Promise<Response> {
  const a = await currentAdmin();
  if (!a || !can(a.user.role, "reports.verify")) return json({ error: "Forbidden." }, 403);
  if (!sameOrigin(req)) return json({ error: "Forbidden." }, 403);
  if (Number(req.headers.get("content-length") ?? "0") > MAX + 64 * 1024) return json({ error: "The file is larger than 5 MB." }, 413);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) return json({ error: "Choose the .xlsx file to check." }, 400);
  if (file.size > MAX) return json({ error: "The file is larger than 5 MB." }, 413);
  if (!/\.xlsx$/i.test(file.name)) return json({ error: "Only .xlsx files exported from LocaX can be checked. Check a PDF by its report number." }, 400);
  const buf = Buffer.from(await file.arrayBuffer());
  const typed = String(form?.get("number") ?? "").trim().toUpperCase();
  const number = (await readReportNumber(buf)) ?? (NUMBER.test(typed) ? typed : null);
  if (!number) return json({ error: "This file has no report number (its Meta sheet is missing). Type the number printed on the report and try again.", needNumber: true }, 400);
  const r = await getFinanceReport(a.db, number);
  if (!r) return json({ error: `No report ${number} on the server.` }, 404);
  let differences;
  try {
    differences = await verifyXlsx(buf, r);
  } catch {
    return json({ error: "This is not a readable .xlsx file." }, 400);
  }
  await audit(a.db, a.user.email, "report.verify", number, { file: file.name.slice(0, 120), differences: differences.length });
  return json({ number, sha256: r.sha256, intact: r.intact, total: differences.length, differences: differences.slice(0, SHOWN) });
}
