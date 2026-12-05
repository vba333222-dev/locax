import { audit, can, getFinanceReport } from "@locax/db";
import { currentAdmin } from "@/lib/server/admin";
import { reportPdf } from "@/lib/server/reports/pdf";
import { reportXlsx } from "@/lib/server/reports/xlsx";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TYPES = { xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pdf: "application/pdf" } as const;

/** An archived report as Excel or PDF, always rendered from the frozen figures. */
export async function GET(_req: Request, ctx: { params: Promise<{ number: string; format: string }> }): Promise<Response> {
  const a = await currentAdmin();
  if (!a || !can(a.user.role, "finance.read")) return new Response("Forbidden", { status: 403 });
  const { number, format } = await ctx.params;
  if (format !== "xlsx" && format !== "pdf") return new Response("Not found", { status: 404 });
  const r = /^LXF-\d{4}-\d{2}-\d{4}$/.test(number) ? await getFinanceReport(a.db, number) : null;
  if (!r) return new Response("Not found", { status: 404 });
  const body = format === "xlsx" ? await reportXlsx(r) : await reportPdf(r);
  await audit(a.db, a.user.email, "report.download", number, { format });
  return new Response(new Uint8Array(body), {
    headers: { "Content-Type": TYPES[format], "Content-Disposition": `attachment; filename="${number}.${format}"`, "Cache-Control": "no-store" },
  });
}
