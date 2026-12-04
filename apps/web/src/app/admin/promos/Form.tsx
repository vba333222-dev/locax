"use client";

import clsx from "clsx";
import { useState } from "react";
import { inputCls } from "../_ui";

const seg = (on: boolean) => clsx("flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ember-500", on ? "bg-mist-50 text-night-950" : "text-mist-200 hover:text-mist-50");

/** Percent of the service fee, or a fixed IDR bonus: the value field follows the choice. */
export function KindFields() {
  const [kind, setKind] = useState<"percent" | "idr">("percent");
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1.5 text-sm font-medium text-mist-200">Value</legend>
      <div className="flex gap-1 rounded-full bg-night-950 p-1 ring-1 ring-inset ring-mist-50/10">
        <label className={seg(kind === "percent")}><input type="radio" name="kind" value="percent" checked={kind === "percent"} onChange={() => setKind("percent")} className="sr-only" />Percentage</label>
        <label className={seg(kind === "idr")}><input type="radio" name="kind" value="idr" checked={kind === "idr"} onChange={() => setKind("idr")} className="sr-only" />IDR</label>
      </div>
      <label className="relative block">
        <span className="sr-only">{kind === "percent" ? "Percent of the service fee" : "IDR bonus"}</span>
        {kind === "idr" && <span aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-300">IDR</span>}
        <input name="value" required inputMode={kind === "percent" ? "decimal" : "numeric"} autoComplete="off" placeholder={kind === "percent" ? "100" : "50000"} className={clsx(inputCls, kind === "idr" && "pl-12", kind === "percent" && "pr-10")} />
        {kind === "percent" && <span aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-mist-300">%</span>}
      </label>
      <p className="-mt-1 text-xs text-mist-300">{kind === "percent" ? "Share of the service fee given back. 100 = free service fee." : "Added to the payout, never more than the service fee plus spread of that order."}</p>
    </fieldset>
  );
}

/** One shared code (typed or random) or a batch of unique single-use codes. */
export function CodeModeFields() {
  const [mode, setMode] = useState<"shared" | "random" | "batch">("shared");
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1.5 text-sm font-medium text-mist-200">Codes</legend>
      <div className="flex gap-1 rounded-full bg-night-950 p-1 ring-1 ring-inset ring-mist-50/10">
        {([["shared", "My code"], ["random", "Random code"], ["batch", "Unique codes"]] as const).map(([m, l]) => (
          <label key={m} className={seg(mode === m)}><input type="radio" name="codeMode" value={m} checked={mode === m} onChange={() => setMode(m)} className="sr-only" />{l}</label>
        ))}
      </div>
      {mode === "shared" && (
        <label className="block">
          <span className="sr-only">Code</span>
          <input name="sharedCode" required pattern="[A-Za-z0-9\-]{4,20}" autoComplete="off" spellCheck={false} placeholder="WELCOME" className={`${inputCls} font-mono uppercase`} />
        </label>
      )}
      {mode === "batch" && (
        <label className="block">
          <span className="sr-only">How many codes</span>
          <input name="batch" required inputMode="numeric" defaultValue="50" autoComplete="off" className={inputCls} />
        </label>
      )}
      <p className="-mt-1 text-xs text-mist-300">
        {mode === "shared" ? "One code everyone can use, 4 to 20 letters or digits." : mode === "random" ? "One shared code like 7KQ2-M9XP." : "1 to 500 codes like 7KQ2-M9XP, each usable once. Copy or download them after."}
      </p>
    </fieldset>
  );
}
