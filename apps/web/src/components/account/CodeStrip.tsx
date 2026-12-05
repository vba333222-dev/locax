"use client";

import clsx from "clsx";
import { useEffect, useState, type CSSProperties, type Ref } from "react";

/**
 * The sign-in code as a strip of six slots, the same object as the track page's reference strip.
 * One real input sits over the slots (its own text transparent), so typing, paste, one-time-code autofill and screen readers just work.
 */
export function CodeStrip({ id, label, value, onChange, error, inputRef }: { id: string; label: string; value: string; onChange: (v: string) => void; error?: string; inputRef?: Ref<HTMLInputElement> }) {
  const [stagger, setStagger] = useState(0);
  const [shake, setShake] = useState(false);

  // a new error shakes the strip once
  useEffect(() => {
    if (!error) return;
    setShake(false);
    const raf = requestAnimationFrame(() => setShake(true));
    const t = setTimeout(() => setShake(false), 340);
    return () => (cancelAnimationFrame(raf), clearTimeout(t));
  }, [error]);

  const set = (raw: string) => {
    const next = raw.replace(/\D/g, "").slice(0, 6);
    // a jump of more than one digit is a paste or autofill: the slots fill in a quick run
    setStagger(next.length - value.length > 1 ? 1 : 0);
    onChange(next);
  };

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-mist-200">
        {label}
      </label>
      <div className={clsx("ref-strip relative mt-3 rounded-[1.5rem] bg-night-950/60 p-2.5 ring-1 ring-inset sm:p-3", error ? "ring-error/70" : "ring-mist-50/10", shake && "shake")}>
        <div aria-hidden translate="no" className="grid grid-cols-6 gap-1.5 font-dusk-display text-[clamp(1.5rem,6vw,2rem)] font-semibold tabular-nums sm:gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <span
              key={i}
              data-filled={value[i] ? "" : undefined}
              data-next={i === value.length ? "" : undefined}
              style={{ "--i": stagger ? i : 0 } as CSSProperties}
              className="ref-slot relative inline-flex aspect-[4/5] items-center justify-center rounded-xl bg-mist-50/[0.04] text-mist-50 ring-1 ring-inset ring-mist-50/10"
            >
              <span className="ref-char">{value[i] ?? ""}</span>
            </span>
          ))}
        </div>
        <input
          ref={inputRef}
          id={id}
          name="code"
          value={value}
          onChange={(e) => set(e.target.value)}
          // the slots fill from the left, so the caret always lives at the end
          onSelect={(e) => {
            const el = e.currentTarget;
            if (el.selectionStart !== el.value.length) el.setSelectionRange(el.value.length, el.value.length);
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className="absolute inset-0 size-full cursor-text rounded-[1.5rem] bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent"
        />
      </div>
      <p id={`${id}-err`} role="alert" className="min-h-6 text-sm font-medium">
        {error && <span className="err-in mt-2 inline-block rounded-2xl bg-mist-50 px-3 py-1 text-error">{error}</span>}
      </p>
    </div>
  );
}
