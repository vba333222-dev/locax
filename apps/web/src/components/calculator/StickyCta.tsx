"use client";

import * as m from "motion/react-m";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { spring } from "@/components/motion/tokens";
import { formatIdr } from "@/i18n";
import { useQuote } from "./QuoteProvider";

// a Link, so continuing to the order form is a page transition, not a reload
const MotionLink = m.create(Link);
const typing = () => document.activeElement?.matches("input, select, textarea") ?? false;

/**
 * Phones, home only: once the calculator has scrolled away, a pill with the live payout brings you back to it (or on).
 * It steps aside for the calculator, the mid-page panel, the closing call to action and the footer, and whenever a field has focus.
 */
export function StickyCta() {
  const { q, href, locale, c } = useQuote();
  const [inView, setInView] = useState<Record<string, boolean>>({ calc: true });
  const [focus, setFocus] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const targets: [string, Element | null][] = [
      ["calc", document.getElementById("calculator")],
      ["cta", document.querySelector(".cta-band")],
      ["panel", document.querySelector('[data-testid="cta-panel"]')],
      ["foot", document.querySelector("footer")],
    ];
    const io = new IntersectionObserver((entries) => {
      setInView((prev) => {
        const next = { ...prev };
        for (const e of entries) {
          const key = targets.find(([, el]) => el === e.target)?.[0];
          if (key) next[key] = e.isIntersecting;
        }
        return next;
      });
    });
    targets.forEach(([, el]) => el && io.observe(el));
    const onFocus = () => setFocus(typing());
    document.addEventListener("focusin", onFocus, { passive: true });
    // focus moving between two fields passes through <body>: read it after the move settles
    const onBlur = () => setTimeout(onFocus, 0);
    document.addEventListener("focusout", onBlur, { passive: true });
    return () => {
      io.disconnect();
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onBlur);
    };
  }, []);

  const show = !Object.values(inView).some(Boolean) && !focus;
  const target = q ? href : "#calculator";

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 lg:hidden">
      <AnimatePresence>
        {show && (
          <MotionLink
            data-testid="sticky-cta"
            data-bottom-bar
            href={target}
            initial={reduce ? { opacity: 0 } : { y: "120%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { y: "120%", opacity: 0 }}
            transition={spring}
            className="press pointer-events-auto mx-auto flex min-h-14 max-w-md items-center justify-between gap-3 rounded-full bg-ember-500 py-2 pl-6 pr-2 font-semibold text-night-950 shadow-[0_12px_40px_-8px_rgb(255_138_61/0.55)]"
          >
            <span className="min-w-0 truncate tabular-nums">{q ? formatIdr(q.payoutIdr, locale) : c.stickySee}</span>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-night-950 px-4 py-2.5 text-mist-50">
              {c.stickyContinue}
              <ArrowRight aria-hidden strokeWidth={2.5} className="size-4" />
            </span>
          </MotionLink>
        )}
      </AnimatePresence>
    </div>
  );
}
