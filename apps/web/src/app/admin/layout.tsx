import type { Metadata } from "next";
import Link from "next/link";
import { can } from "@locax/db";
import { currentAdmin } from "@/lib/server/admin";
import { logoutAction } from "./actions";
import { btnGhostCls } from "./_ui";
import { adminFontClass } from "@/lib/fonts-admin";
import "../globals.css";

export const metadata: Metadata = { title: "LocaX admin", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const a = await currentAdmin();
  return (
    <html lang="en" className={adminFontClass}>
      <body>
        <header className="border-b-2 border-almond-400 bg-cypress-900 text-almond-200">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <span className="font-display text-xl font-bold text-almond-50">LocaX admin</span>
            {a && (
              <>
                <nav className="flex flex-wrap gap-4 text-sm font-semibold" aria-label="Admin">
                  <Link href="/admin">Dashboard</Link>
                  <Link href="/admin/orders">Orders</Link>
                  {can(a.user.role, "settings.write") && (
                    <>
                      <Link href="/admin/settings">Settings</Link>
                      <Link href="/admin/networks">Networks</Link>
                      <Link href="/admin/locations">Locations</Link>
                    </>
                  )}
                  <Link href="/admin/audit">Audit</Link>
                </nav>
                <form action={logoutAction} className="ml-auto flex items-center gap-3 text-sm">
                  <span data-testid="admin-user">{a.user.email} ({a.user.role})</span>
                  <button className={btnGhostCls + " !border-almond-200 !text-almond-200"}>Log out</button>
                </form>
              </>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
