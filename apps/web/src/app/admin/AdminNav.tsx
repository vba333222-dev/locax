"use client";

import clsx from "clsx";
import { Activity, ArrowDownToLine, Banknote, Inbox, LayoutDashboard, MapPin, Network, ScrollText, Settings, ShieldCheck, Ticket, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONS = { customers: Users, withdrawals: Banknote, promos: Ticket, dashboard: LayoutDashboard, orders: Inbox, settings: Settings, networks: Network, locations: MapPin, audit: ScrollText, activity: Activity, finance: Wallet, deposits: ArrowDownToLine, admins: ShieldCheck };
export type NavItem = { href: string; label: string; icon: keyof typeof ICONS; badge?: number };

/** The admin sections. Active by path prefix (the dashboard only on its own path); badges count work waiting. */
export function AdminNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:p-0">
      {items.map((it) => {
        const on = it.href === "/admin" ? path === "/admin" : path.startsWith(it.href);
        const Icon = ICONS[it.icon];
        return (
          <Link
            key={it.href}
            href={it.href}
            prefetch={false}
            aria-current={on ? "page" : undefined}
            className={clsx(
              "flex min-h-11 shrink-0 items-center gap-3 rounded-full px-4 text-[0.9375rem] font-medium transition-colors duration-200",
              on ? "bg-mist-50/10 text-mist-50" : "text-mist-300 hover:bg-mist-50/[0.05] hover:text-mist-50",
            )}
          >
            <Icon aria-hidden className={clsx("size-4", on && "text-ember-500")} />
            {it.label}
            {!!it.badge && (
              <span className="ml-auto inline-flex min-w-6 items-center justify-center rounded-full bg-ember-500 px-1.5 text-xs font-semibold tabular-nums text-night-950" aria-label={`${it.badge} waiting`}>
                {it.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
