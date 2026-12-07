"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const COUNT_URL = "/admin/deposits/count"; // under /admin: the session cookie is scoped to that path
const PREFIX = /^\(\d+\) /;

/** Keeps the admin live: polls the NEW-deposit count while the tab is visible, refreshes the page when it rises or monitoring flips, and keeps the count in the tab title. */
export function DepositPulse({ initial, down }: { initial: number; down: boolean }) {
  const router = useRouter();
  const last = useRef({ n: initial, down });

  useEffect(() => {
    last.current = { n: initial, down };
    const apply = () => {
      const base = document.title.replace(PREFIX, "");
      const want = last.current.n > 0 ? `(${last.current.n}) ${base}` : base;
      if (document.title !== want) document.title = want;
    };
    apply();
    // Next rewrites <title> on navigation; put the count back each time.
    const obs = new MutationObserver(apply);
    obs.observe(document.head, { childList: true, subtree: true, characterData: true });

    let timer: ReturnType<typeof setInterval> | undefined;
    async function poll() {
      try {
        const r = await fetch(COUNT_URL, { cache: "no-store", redirect: "manual" });
        if (!r.ok) return;
        const d = (await r.json()) as { new: number; down: boolean };
        const prev = last.current;
        last.current = { n: d.new, down: d.down };
        apply();
        if (d.new > prev.n || d.down !== prev.down) router.refresh();
      } catch {
        // offline or signed out: the next tick tries again
      }
    }
    const start = () => {
      if (!timer && !document.hidden) timer = setInterval(poll, 20_000);
    };
    const stop = () => {
      clearInterval(timer);
      timer = undefined;
    };
    const onVisible = () => (document.hidden ? stop() : (void poll(), start()));
    start();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      obs.disconnect();
      stop();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [initial, down, router]);

  return null;
}
