import { getPromo } from "@locax/db";
import { requireAdmin } from "@/lib/server/admin";

export const dynamic = "force-dynamic";

/** The promo's codes as CSV, for a spreadsheet or a mail merge. Staff only, like every admin page. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { db } = await requireAdmin("orders.read");
  const { id } = await ctx.params;
  const p = /^[0-9a-f-]{36}$/.test(id) ? await getPromo(db, id) : null;
  if (!p) return new Response("Not found", { status: 404 });
  const rows = [["code", "single_use", "used", "created_at"], ...p.codes.map((c) => [c.code, String(c.singleUse), String(c.used), c.createdAt.toISOString()])];
  const name = p.title.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "promo";
  return new Response(rows.map((r) => r.join(",")).join("\n") + "\n", {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${name}-codes.csv"`, "cache-control": "no-store" },
  });
}
