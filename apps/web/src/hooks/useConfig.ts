"use client";

import type { NetworkFee, PricingConfig } from "@locax/pricing";
import { useEffect, useState } from "react";
import { useLiveSeed } from "./liveSeed";

export interface PublicConfig {
  ordersOpen: boolean;
  pricing: PricingConfig;
  networks: { id: string; label: string; standard: string; fee: NetworkFee; orderable: boolean }[];
  locations: { slug: string; name: string; delivery: boolean; courierFeeIdr: string }[];
  /** Public support contact set in Admin; null = none shown. WhatsApp is only on or off here: the number stays on the server (/api/whatsapp). */
  support?: { telegram: string | null; whatsapp?: boolean };
  /** Customer accounts are on: ATM pays whole notes and the remainder goes to the balance. */
  accounts?: boolean;
  /** Banknote multiple of a cardless ATM withdrawal. */
  atmNoteIdr?: string;
  /** Payout methods switched on in Admin (absent from older servers: all on). */
  payoutMethods?: Record<"cash" | "bank" | "ewallet" | "atm", boolean>;
}

// One request serves every component that mounts together (calculator, Telegram card, footer): a fetch younger
// than 5 s is shared instead of repeated.
let shared: { at: number; p: Promise<PublicConfig> } | null = null;
function fetchConfig(): Promise<PublicConfig> {
  if (shared && Date.now() - shared.at < 5000) return shared.p;
  const p = fetch("/api/config", { cache: "no-store" }).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json() as Promise<PublicConfig>;
  });
  shared = { at: Date.now(), p };
  p.catch(() => (shared = null));
  return p;
}

/** Live-mode configuration from /api/config (admin-managed), starting from what the server rendered. Never falls back to demo values. */
export function useConfig(enabled: boolean): { state: "loading" | "ready" | "error"; config: PublicConfig | null } {
  const seed = useLiveSeed().config;
  const [s, setS] = useState<{ state: "loading" | "ready" | "error"; config: PublicConfig | null }>(() => (seed ? { state: "ready", config: seed } : { state: "loading", config: null }));
  useEffect(() => {
    if (!enabled) return;
    let closed = false;
    const load = async () => {
      try {
        const config = await fetchConfig();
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
