"use client";

import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, ViewTransition, type CSSProperties, type FormEvent } from "react";
import { Magnetic } from "@/components/motion/Magnetic";
import { localeHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { rememberOrder } from "@/lib/device-orders";
import { normalizeReference, pastedReference, REFERENCE } from "@/lib/reference";

type Err = "notFound" | "incomplete" | "rateLimited" | null;

/**
 * The reference as a ticket strip: LX- printed, ten slots that fill as you type or paste.
 * One real input sits over the strip (its own text transparent), so typing, paste, autofill and screen readers all just work.
 */
export function TrackForm({ locale, t }: { locale: Locale; t: Dictionary["track"] }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [err, setErr] = useState<Err>(null);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);
  const [stagger, setStagger] = useState(0);
  const fromL = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  // the strip only grows and shrinks at its end, so the caret lives there too: no edits inside the printed prefix
  const toEnd = () => requestAnimationFrame(() => input.current?.setSelectionRange(input.current.value.length, input.current.value.length));

  const body = value.replace(/^LX-?/, "").replace("-", "");
  const ready = REFERENCE.test(value);

  const set = (next: string, rawLength = next.length) => {
    // a jump of more than one character is a paste: the slots fill in a quick run instead of all at once
    setStagger(next.length - value.length > 1 ? 1 : 0);
    // deleting into the bare prefix clears the field
    setValue(next === "LX-" && rawLength < value.length ? "" : next);
    setErr(null);
    toEnd();
  };

  const onChange = (raw: string) => {
    // "L" became the printed prefix; the X typed next belongs to it, not to the reference
    if (fromL.current && raw.toUpperCase() === "LX-X") {
      fromL.current = false;
      return;
    }
    fromL.current = raw.trim().toUpperCase() === "L";
    set(raw.trim() === "" ? "" : normalizeReference(raw), raw.length);
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return fail("incomplete");
    setBusy(true);
    try {
      const r = await fetch(`/api/orders/${value}`, { cache: "no-store" });
      if (r.status === 404) return fail("notFound");
      if (r.status === 429) return fail("rateLimited");
      if (r.ok) rememberOrder(value);
    } catch {
      /* offline or server error: the status page has its own error state */
    }
    router.push(localeHref(locale, `/order/${value}`));
  }

  function fail(kind: Exclude<Err, null>) {
    setBusy(false);
    setErr(kind);
    input.current?.focus();
    // off, then on in the next frame, so a second miss shakes again
    setShake(false);
    requestAnimationFrame(() => setShake(true));
  }

  useEffect(() => {
    if (!shake) return;
    const id = setTimeout(() => setShake(false), 320);
    return () => clearTimeout(id);
  }, [shake]);

  return (
    <form onSubmit={submit} noValidate className="mt-10 max-w-2xl">
      <label htmlFor="ref" className="text-sm font-medium text-mist-200">
        {t.label}
      </label>
      {/* morphs into the reference on the status page */}
      <ViewTransition name="order-ref" share="morph" default="none">
      <div className={clsx("ref-strip relative mt-3 rounded-[1.75rem] bg-night-900/80 p-3 ring-1 ring-inset backdrop-blur-xl sm:p-4", err ? "ring-error/70" : "ring-mist-50/10", shake && "shake")}>
        <div aria-hidden translate="no" className="flex items-center gap-1 font-dusk-display text-[clamp(1.25rem,5.2vw,2.25rem)] font-semibold tabular-nums sm:gap-1.5">
          <span className="px-1 text-ember-300">LX</span>
          <span className="text-mist-400">-</span>
          {Array.from({ length: 10 }, (_, i) => {
            const ch = body[i];
            const next = i === body.length;
            return (
              <span key={i} className="contents">
                {i === 5 && <span className="text-mist-400">-</span>}
                <span
                  data-filled={ch ? "" : undefined}
                  data-next={next ? "" : undefined}
                  style={{ "--i": stagger ? i : 0 } as CSSProperties}
                  className="ref-slot relative inline-flex aspect-[3/4] min-w-0 flex-1 items-center justify-center rounded-lg bg-mist-50/[0.04] ring-1 ring-inset ring-mist-50/10"
                >
                  <span className="ref-char">{ch ?? ""}</span>
                </span>
              </span>
            );
          })}
        </div>
        <input
          ref={input}
          id="ref"
          name="reference"
          onFocus={toEnd}
          onClick={toEnd}
          onKeyDown={(e) => {
            // synchronously, before the key acts: wherever a tap put the caret, the edit happens at the end
            const el = e.currentTarget;
            if (el.selectionStart !== el.value.length || el.selectionEnd !== el.value.length) el.setSelectionRange(el.value.length, el.value.length);
          }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            e.preventDefault();
            set(pastedReference(value, text));
          }}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          inputMode="text"
          maxLength={20}
          aria-invalid={err ? true : undefined}
          aria-describedby="ref-help ref-err"
          className="ref-input absolute inset-0 size-full cursor-text rounded-[1.75rem] bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent"
        />
      </div>
      </ViewTransition>
      <p id="ref-help" className="mt-3 text-sm text-mist-300">
        {t.help}
      </p>
      <p id="ref-err" role="alert" className="min-h-6 text-sm font-medium">
        {err && <span className="err-in mt-2 inline-block rounded-full bg-mist-50 px-3 py-1 text-error">{t[err]}</span>}
      </p>
      <div className="mt-4">
        <Magnetic>
          <button
            type="submit"
            disabled={busy}
            data-ready={ready || undefined}
            className="track-submit press inline-flex min-h-14 items-center gap-3 rounded-full px-8 text-lg font-semibold ring-1 ring-inset transition-[background-color,color,box-shadow,transform] duration-300"
          >
            {busy ? t.checking : t.submit}
            <ArrowRight aria-hidden strokeWidth={2.5} className="size-5" />
          </button>
        </Magnetic>
      </div>
    </form>
  );
}
