"use client";

import * as m from "motion/react-m";
import { useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SplitText } from "@/components/motion/SplitText";

type Step = { title: string; text: string };

/**
 * How it works. Wide screens: the section pins and the four steps travel sideways as you scroll down
 * (vertical scroll in, horizontal motion out, so wheel, keys and scrollbar all still work). Each step's number
 * lights when it reaches the middle. Phones and reduced motion: a plain vertical list, nothing pinned.
 */
export function RouteTrack({ title, intro, steps, locale }: { title: string; intro: string; steps: ReadonlyArray<Step>; locale: string }) {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const distance = useRef(0);
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(false);
  const pinned = wide && !reduce;

  useEffect(() => {
    const m = matchMedia("(min-width: 1024px)");
    const sync = () => setWide(m.matches);
    sync();
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);

  // how far the track must travel: its overflow past the viewport, re-measured on resize (never during render)
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(() => (distance.current = Math.max(0, el.scrollWidth - document.documentElement.clientWidth + 48)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, (v) => (pinned ? -v * distance.current : 0));
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (pinned) ref.current?.style.setProperty("--p", v.toFixed(3));
  });

  return (
    <section ref={ref} id="route" data-glow="0.55" data-warm="0.1" data-pinned={pinned || undefined} className="route relative">
      <div className="route-stage overflow-clip">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <p aria-hidden className="section-index">02</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <SplitText as="h2" text={title} locale={locale} className="section-display max-w-2xl" />
            <p data-reveal="fade" className="max-w-sm text-pretty text-lg text-mist-200">
              {intro}
            </p>
          </div>
        </div>

        <div className="relative mt-12 lg:mt-16">
          {/* the road the steps travel along; it fills as you go */}
          <div aria-hidden className="mx-auto w-full max-w-6xl px-4 sm:px-6 max-lg:hidden">
            <div className="h-px bg-mist-50/10">
              <m.div style={{ scaleX: pinned ? scrollYProgress : 1 }} className="h-px origin-left bg-ember-500" />
            </div>
          </div>
          <m.ol ref={track} style={{ x }} className="route-track relative mt-8 grid gap-4 px-4 sm:px-6 lg:mt-10 lg:flex lg:w-max lg:gap-6 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]">
            {steps.map((s, i) => (
              <li key={s.title} data-reveal="fade" style={{ "--k": i, "--i": i } as React.CSSProperties} className="route-step relative flex flex-col overflow-clip rounded-[2rem] bg-night-900 p-7 ring-1 ring-inset ring-mist-50/10 sm:p-9 lg:min-h-[26rem] lg:w-[min(30rem,38vw)]">
                <span aria-hidden className="route-num font-dusk-display text-[clamp(5rem,9vw,8.5rem)] font-semibold leading-[0.8] tracking-[-0.06em] tabular-nums">
                  0{i + 1}
                </span>
                <h3 className="mt-auto pt-10 font-dusk-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-mist-50 sm:text-[1.75rem]">{s.title}</h3>
                <p className="mt-3 text-pretty text-mist-200">{s.text}</p>
              </li>
            ))}
          </m.ol>
        </div>
      </div>
    </section>
  );
}
