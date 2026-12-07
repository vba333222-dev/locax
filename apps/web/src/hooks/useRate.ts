"use client";

import { useEffect, useRef, useState } from "react";
import { useLiveSeed } from "./liveSeed";

export type PublicRate = {
  status: "ok" | "degraded" | "unavailable";
  unavailableReason: string | null;
  degradedReason: "BACKUP_SOURCE" | "REST_FALLBACK" | null;
  rate: string | null;
  source: "indodax" | "tokocrypto" | null;
  transport: "ws" | "rest" | null;
  ageMs: number | null;
  staleMs: number;
};

/**
 * live        fresh price over the primary path
 * delayed     fresh enough to quote, but from a backup source or REST polling
 * connecting  nothing received yet
 * unavailable no usable price: quotes must be paused
 */
export type RateView =
  | { state: "connecting"; rate: null }
  | { state: "unavailable"; rate: null }
  | { state: "live" | "delayed"; rate: string; source: "indodax" | "tokocrypto"; ageSec: number };

const POLL_MS = 5000;
const TICK_MS = 1000;

/** Pure: turns the last payload and the time since it arrived into what the UI may show. Exported for tests. */
export function deriveView(p: PublicRate | null, receivedAt: number, now: number): RateView {
  if (!p) return { state: "connecting", rate: null };
  if (p.status === "unavailable" || !p.rate || !p.source || p.ageMs === null) return { state: "unavailable", rate: null };
  // Age is measured again on the client, so a frozen connection cannot keep a "live" badge on screen.
  const ageMs = p.ageMs + Math.max(0, now - receivedAt);
  if (ageMs > p.staleMs) return { state: "unavailable", rate: null };
  const delayed = p.status === "degraded" || p.transport === "rest";
  return { state: delayed ? "delayed" : "live", rate: p.rate, source: p.source, ageSec: Math.floor(ageMs / 1000) };
}

export function useRate(enabled: boolean): RateView {
  const seed = useLiveSeed().rate;
  // The server's price starts the page (crawlers see a number); the stream replaces it within seconds.
  // shortcut: a cached page (ISR, up to 60 s) shows that price as fresh until the stream answers, which is display only (orders re-price on the server).
  const [payload, setPayload] = useState<{ p: PublicRate; at: number } | null>(() => (seed ? { p: seed, at: Date.now() } : null));
  const [now, setNow] = useState(() => Date.now());
  const pollTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let closed = false;
    let es: EventSource | null = null;

    const accept = (p: PublicRate) => {
      if (!closed) setPayload({ p, at: Date.now() });
    };
    const poll = async () => {
      try {
        const r = await fetch("/api/rate", { cache: "no-store" });
        if (r.ok) accept((await r.json()) as PublicRate);
      } catch {
        /* keep last payload; deriveView ages it out */
      }
    };
    const startPolling = () => {
      if (pollTimer.current) return;
      void poll();
      pollTimer.current = setInterval(poll, POLL_MS);
    };
    const stopPolling = () => {
      if (pollTimer.current) clearInterval(pollTimer.current);
      pollTimer.current = null;
    };

    if (typeof EventSource === "undefined") startPolling();
    else {
      es = new EventSource("/api/rate/stream");
      es.addEventListener("rate", (ev) => {
        stopPolling();
        try {
          accept(JSON.parse((ev as MessageEvent<string>).data) as PublicRate);
        } catch {
          /* ignore malformed frame */
        }
      });
      // EventSource retries by itself; meanwhile polling keeps the number honest.
      es.onerror = () => startPolling();
    }

    const clock = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => {
      closed = true;
      es?.close();
      stopPolling();
      clearInterval(clock);
    };
  }, [enabled]);

  if (!enabled) return { state: "unavailable", rate: null };
  return deriveView(payload?.p ?? null, payload?.at ?? 0, now);
}
