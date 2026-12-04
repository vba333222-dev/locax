"use client";

import clsx from "clsx";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { EXAMPLE } from "./example";

type Phase = "idle" | "ends" | "scan" | "found";

function Line({ label, value, phase, note }: { label: string; value: string; phase: Phase; note: string }) {
  const on = phase !== "idle";
  return (
    <div>
      <p className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-mist-200">
        <span className="font-medium">{label}</span>
        <span className="rounded-full bg-mist-50/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-mist-100">{note}</span>
      </p>
      <p data-testid="example-address" translate="no" aria-hidden className="addr-line relative mt-2 select-none overflow-clip break-all rounded-2xl bg-night-950 p-4 font-mono text-[clamp(0.9rem,2.6vw,1.2rem)] leading-relaxed text-mist-200 ring-1 ring-inset ring-mist-50/10">
        {[...value].map((ch, i) => {
          const end = i < 4 || i >= value.length - 4;
          const diff = i === EXAMPLE.diffAt;
          return (
            <span
              key={i}
              style={{ "--i": end ? (i < 4 ? i : i - value.length + 8) : 0 } as React.CSSProperties}
              className={clsx("addr-char", on && end && "addr-end", phase === "found" && diff && "addr-diff")}
            >
              {ch}
            </span>
          );
        })}
        {phase === "scan" && <span aria-hidden className="addr-scan" />}
      </p>
    </div>
  );
}

/** Compare two addresses like a careful sender: the ends first, then the middle, where a swapped character hides. */
export function AddressCheck({ t }: { t: Dictionary["guide"]["address"] }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const reduce = useReducedMotion();

  useEffect(() => {
    if (phase === "ends") {
      const id = setTimeout(() => setPhase("scan"), 700);
      return () => clearTimeout(id);
    }
    if (phase === "scan") {
      const id = setTimeout(() => setPhase("found"), 950);
      return () => clearTimeout(id);
    }
  }, [phase]);

  const running = phase === "ends" || phase === "scan";
  // aria-disabled, not disabled: a disabled button would drop keyboard focus to the page while it runs
  const start = () => !running && setPhase(reduce ? "found" : "ends");

  return (
    <div data-testid="address-check" className="rounded-[2rem] bg-night-900/80 p-5 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl sm:p-7">
      <div className="grid gap-5">
        <Line label={t.onOrder} value={EXAMPLE.order} phase={phase} note={t.example} />
        <Line label={t.pasted} value={EXAMPLE.pasted} phase={phase} note={t.example} />
      </div>
      <button
        type="button"
        onClick={start}
        aria-disabled={running || undefined}
        className="press mt-6 inline-flex min-h-12 items-center rounded-full px-6 font-semibold text-mist-50 ring-1 ring-inset ring-mist-200 transition-[background-color,color,transform] duration-200 hover:bg-mist-50 hover:text-night-950 aria-disabled:opacity-60"
      >
        {phase === "found" ? t.again : t.compare}
      </button>
      <p role="status" className="mt-5 min-h-6 text-pretty">
        {phase === "found" && <span className="fade-in block rounded-2xl bg-mist-50 p-4 font-semibold text-error">{t.found}</span>}
      </p>
    </div>
  );
}
