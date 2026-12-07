import { NextResponse } from "next/server";
import { countNewTransfers } from "@locax/db";
import { depositMonitoring } from "../status";
import { currentAdmin } from "@/lib/server/admin";

export const dynamic = "force-dynamic";
const headers = { "cache-control": "no-store" };

export async function GET() {
  const a = await currentAdmin();
  if (!a) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401, headers });
  const [n, m] = await Promise.all([countNewTransfers(a.db), depositMonitoring(a.db)]);
  return NextResponse.json({ new: n, down: m.down }, { headers });
}
