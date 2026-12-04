"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

/** A destructive status change: the first click arms it ("Click again to confirm"), the second submits. Disarms after 4 s. */
export function ConfirmSubmit({ name, value, className, children, confirm }: { name: string; value: string; className: string; children: ReactNode; confirm: string }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(id);
  }, [armed]);
  return (
    <button
      name={name}
      value={value}
      className={className}
      aria-live="polite"
      onClick={(e) => {
        if (armed) return;
        e.preventDefault();
        setArmed(true);
      }}
    >
      {armed ? confirm : children}
    </button>
  );
}

/** Copies a value (deposit address, reference) and says so for a moment, also to screen readers. */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(id);
  }, [done]);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard?.writeText(value).then(() => setDone(true), () => {})}
      className="press inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-mist-200 ring-1 ring-inset ring-mist-400 transition-colors hover:bg-mist-50/10 hover:text-mist-50"
    >
      {done ? <Check aria-hidden className="size-3.5 text-dusk-300" /> : <Copy aria-hidden className="size-3.5" />}
      <span aria-live="polite">{done ? "Copied" : label}</span>
    </button>
  );
}
