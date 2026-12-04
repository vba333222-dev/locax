"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useConfig } from "@/hooks/useConfig";

const OrdersOpen = createContext(false);

/** One config poll for the whole page. Demo builds never fetch, so ordering reads as closed. */
export function OrderingStatusProvider({ live, children }: { live: boolean; children: ReactNode }) {
  const { config } = useConfig(live);
  return <OrdersOpen.Provider value={live && !!config?.ordersOpen}>{children}</OrdersOpen.Provider>;
}

/** Copy that is only true while orders are accepted. The static page shows `closed` until the server says otherwise. */
export function WhenOpen({ open, closed }: { open: ReactNode; closed: ReactNode }) {
  return <>{useContext(OrdersOpen) ? open : closed}</>;
}
