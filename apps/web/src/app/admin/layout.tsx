import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { count, eq, inArray } from "drizzle-orm";
import { can, countNewTransfers, getSetting, orders, withdrawals } from "@locax/db";
import { Logo } from "@/components/brand/Logo";
import { currentAdmin } from "@/lib/server/admin";
import { fontClass } from "@/lib/fonts";
import { logoutAction } from "./actions";
import { AdminNav, type NavItem } from "./AdminNav";
import { ATTENTION, when } from "./_ui";
import { DepositPulse } from "./DepositPulse";
import { depositMonitoring } from "./deposits/status";
import "../globals.css";

export const metadata: Metadata = { title: { default: "LocaX admin", template: "%s · LocaX admin" }, robots: { index: false, follow: false }, referrer: "no-referrer" };
export const viewport: Viewport = { themeColor: "#07090C", colorScheme: "dark" };
export const dynamic = "force-dynamic";

/** Admin shell: the same night as the public site. Sidebar on wide screens, a scrolling bar of sections on phones. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const a = await currentAdmin();
  const [waiting, switchOn, wdWaiting, newDeposits, mon] = a
    ? await Promise.all([
        a.db.select({ n: count() }).from(orders).where(inArray(orders.status, ATTENTION)).then((r) => r[0]?.n ?? 0),
        getSetting(a.db, "orders_enabled"),
        a.db.select({ n: count() }).from(withdrawals).where(eq(withdrawals.status, "REQUESTED")).then((r) => r[0]?.n ?? 0),
        countNewTransfers(a.db),
        depositMonitoring(a.db),
      ])
    : [0, false, 0, 0, null];
  const open = switchOn && process.env.ORDERS_ENABLED === "true";
  const items: NavItem[] = a
    ? [
        { href: "/admin", label: "Dashboard", icon: "dashboard" },
        { href: "/admin/orders", label: "Orders", icon: "orders", badge: waiting },
        { href: "/admin/deposits", label: "Deposits", icon: "deposits", badge: newDeposits },
        { href: "/admin/withdrawals", label: "Withdrawals", icon: "withdrawals", badge: wdWaiting },
        { href: "/admin/customers", label: "Customers", icon: "customers" },
        { href: "/admin/promos", label: "Promos", icon: "promos" },
        ...(can(a.user.role, "finance.read") ? [{ href: "/admin/finance", label: "Finance", icon: "finance" } as NavItem] : []),
        ...(can(a.user.role, "settings.write")
          ? ([
              { href: "/admin/settings", label: "Settings", icon: "settings" },
              { href: "/admin/networks", label: "Networks", icon: "networks" },
              { href: "/admin/locations", label: "Locations", icon: "locations" },
              { href: "/admin/users", label: "Admins", icon: "admins" },
            ] as NavItem[])
          : []),
        { href: "/admin/audit", label: "Audit", icon: "audit" },
      ]
    : [];

  return (
    <html lang="en" className={`${fontClass} bg-night-950 text-mist-50`}>
      <body data-surface="dark" className="min-h-dvh font-dusk-sans antialiased">
        {a ? (
          <div className="lg:grid lg:min-h-dvh lg:grid-cols-[16rem_minmax(0,1fr)]">
            <aside className="sticky top-0 z-30 border-b border-mist-50/10 bg-night-950/90 px-4 pb-3 pt-3 backdrop-blur-xl lg:flex lg:h-dvh lg:flex-col lg:border-b-0 lg:border-r lg:px-4 lg:py-6">
              <div className="flex items-center justify-between gap-3 lg:mb-8 lg:px-2">
                <Link href="/admin" aria-label="LocaX admin home" className="flex items-center gap-2.5 rounded-full">
                  <Logo variant="icon" className="size-8" />
                  <span className="font-dusk-display text-lg font-semibold tracking-[-0.02em]">
                    LocaX <span className="font-medium text-mist-300">admin</span>
                  </span>
                </Link>
                <OrderingPill open={open} className="lg:hidden" />
              </div>
              <div className="mt-3 lg:mt-0">
                <AdminNav items={items} />
              </div>
              <div className="hidden lg:mt-auto lg:block lg:space-y-4 lg:px-2">
                <OrderingPill open={open} />
                <form action={logoutAction} className="border-t border-mist-50/10 pt-4">
                  <p data-testid="admin-user" className="truncate text-sm text-mist-200" title={a.user.email}>
                    {a.user.email} ({a.user.role})
                  </p>
                  <button className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full text-sm font-medium text-mist-300 transition-colors hover:text-mist-50">
                    <LogOut aria-hidden className="size-4" /> Log out
                  </button>
                </form>
              </div>
            </aside>
            <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
              <DepositPulse initial={newDeposits} down={mon?.down ?? false} />
              {mon?.down && (
                <p role="alert" data-testid="monitoring-down" className="mb-5 rounded-2xl bg-[#FF9A8F]/15 px-4 py-3 text-sm font-semibold text-[#FF9A8F] ring-1 ring-inset ring-[#FF9A8F]/40">
                  {mon.since
                    ? `Deposit monitoring stopped since ${when(mon.since)} for ${mon.labels.join(", ")}. New USDT may not appear here.`
                    : `Deposit monitoring has not started for ${mon.labels.join(", ")}. New USDT may not appear here.`}
                </p>
              )}
              {children}
              <form action={logoutAction} className="mt-12 flex items-center justify-between gap-3 border-t border-mist-50/10 pt-4 text-sm lg:hidden">
                <span className="truncate text-mist-300">{a.user.email}</span>
                <button className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-medium text-mist-200 ring-1 ring-inset ring-mist-400">
                  <LogOut aria-hidden className="size-4" /> Log out
                </button>
              </form>
            </main>
          </div>
        ) : (
          <main className="grid min-h-dvh place-items-center px-4 py-10">{children}</main>
        )}
      </body>
    </html>
  );
}

/** Whether customers can order right now, always in view: the one fact an operator must never be unsure of. */
function OrderingPill({ open, className }: { open: boolean; className?: string }) {
  return (
    <Link href="/admin/settings" className={`inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-xs font-semibold ring-1 ring-inset ${open ? "bg-dusk-300/10 text-dusk-300 ring-dusk-300/30" : "bg-mist-50/[0.05] text-mist-200 ring-mist-50/15"} ${className ?? ""}`}>
      <span aria-hidden className={`size-2 rounded-full ${open ? "animate-pulse bg-dusk-300" : "bg-mist-400"}`} />
      {open ? "Ordering open" : "Ordering closed"}
    </Link>
  );
}
