"use client";

import clsx from "clsx";
import { Check } from "lucide-react";
import type { PayoutOption } from "@/lib/payout";

/** A choice of bank or e-wallet as logo tiles. Real radios underneath, so keyboard, forms and screen readers just work. */
export function LogoChoice({ name, label, options, value, onChange, error }: { name: string; label: string; options: readonly PayoutOption[]; value: string; onChange: (v: string) => void; error?: string }) {
  return (
    <div>
      <p id={`${name}-label`} className="mb-2 text-sm font-medium text-mist-200">
        {label}
      </p>
      <div role="radiogroup" aria-labelledby={`${name}-label`} aria-invalid={error ? true : undefined} tabIndex={error ? -1 : undefined} className="grid grid-cols-3 gap-2 outline-none">
        {options.map((o) => {
          const on = o.name === value;
          return (
            <label key={o.name} className={clsx("logo-choice press group relative flex cursor-pointer flex-col items-center gap-2 rounded-2xl p-2 pb-2.5 ring-1 ring-inset transition-[box-shadow,background-color,transform] duration-200", on ? "bg-mist-50/[0.07] ring-2 ring-ember-500" : error ? "ring-2 ring-mist-50" : "ring-mist-50/10 hover:ring-mist-50/30")}>
              <input type="radio" name={name} value={o.name} checked={on} onChange={() => onChange(o.name)} className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0" />
              <span className="flex h-12 w-full items-center justify-center rounded-xl bg-white px-3 transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-[1.02] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ember-500">
                {/* eslint-disable-next-line @next/next/no-img-element -- small local SVG logos; next/image adds nothing here */}
                <img src={o.logo} alt="" width={96} height={28} className="max-h-7 w-auto max-w-full" />
              </span>
              <span className="text-sm font-semibold text-mist-50">{o.name}</span>
              <span aria-hidden className={clsx("absolute -right-1.5 -top-1.5 inline-flex size-5 items-center justify-center rounded-full bg-ember-500 text-night-950 transition-[opacity,transform] duration-300 ease-[var(--ease-out-expo)]", on ? "scale-100 opacity-100" : "scale-50 opacity-0")}>
                <Check strokeWidth={3} className="size-3" />
              </span>
            </label>
          );
        })}
      </div>
      {error && <p className="err-in mt-2 rounded-xl bg-mist-50 px-3 py-2 text-sm font-medium text-error">{error}</p>}
    </div>
  );
}
