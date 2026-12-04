"use client";

import type { NetworkFee, PricingConfig } from "@locax/pricing";
import { useEffect, useState } from "react";

export interface PublicConfig {
  ordersOpen: boolean;
  pricing: PricingConfig;
  networks: { id: string; label: string; standard: string; fee: NetworkFee; orderable: boolean }[];
  locations: { slug: string; name: string; delivery: boolean; courierFeeIdr: string }[];
}

/** Live-mode configuration from /api/config (admin-managed). Never falls back to demo values. */
export function useConfig(enabled: boolean): { state: "loading" | "ready" | "error"; config: PublicConfig | null } {
  const [s, setS] = useState<{ state: "loading" | "ready" | "error"; config: PublicConfig | null }>({ state: "loading", config: null });
  useEffect(() => {
    if (!enabled) return;
    let closed = false;
    const load = async () => {
      try {
        const r = await fetch("/api/config", { cache: "no-store" });
        if (!r.ok) throw new Error(String(r.status));
        const config = (await r.json()) as PublicConfig;
        if (!closed) setS({ state: "ready", config });
      } catch {
        if (!closed) setS((p) => (p.config ? p : { state: "error", config: null }));
      }
    };
    void load();
    const t = setInterval(load, 60_000);
    return () => {
      closed = true;
      clearInterval(t);
    };
  }, [enabled]);
  return enabled ? s : { state: "ready", config: null };
}
