"use client";

import clsx from "clsx";
import { ArrowUpRight } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { PointerEvent } from "react";
import { exitArrow } from "./Calculator";
import { useQuote, type QuoteState } from "./QuoteProvider";
import { StatusBadge } from "./StatusBadge";
import { formatIdr } from "@/i18n";
import { demoLocations } from "@/lib/demo-config";

const tilt = { stiffness: 180, damping: 22, mass: 0.5 };

/** One cash area. Tilts towards the pointer (mouse and pen only) with a glow that follows it. */
function AreaCard({ s, slug, name, fee, index }: { s: QuoteState; slug: string; name: string; fee: string; index: number }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(px, [0, 1], [-5, 5]), tilt);
  const rotateX = useSpring(useTransform(py, [0, 1], [4, -4]), tilt);
  const Arrow = exitArrow[slug] ?? ArrowUpRight;
  const demo = demoLocations.find((d) => d.slug === slug);
  const active = s.method === "cash" && s.location?.slug === slug;
  const t = s.dict.locations;

  const move = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
    e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const leave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const choose = () => {
    s.setMethod("cash");
    s.setArea(slug);
    document.getElementById("calculator")?.scrollIntoView({ block: "start" });
    document.getElementById("calc-title")?.focus({ preventScroll: true });
  };

  // the reveal (CSS transition on transform) sits on a wrapper so it never fights the tilt springs
  return (
    <div data-reveal="fade" style={{ "--i": index } as React.CSSProperties}>
    <motion.article
      id={`exit-${slug}`}
      onPointerMove={move}
      onPointerLeave={leave}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      className={clsx("area-card group relative flex h-full flex-col overflow-clip rounded-[2rem] bg-night-900 p-7 ring-1 ring-inset sm:p-10", active ? "ring-ember-500/60" : "ring-mist-50/10")}
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="exit-name font-dusk-display text-[clamp(2.75rem,6vw,4.5rem)] font-semibold leading-[0.9] tracking-[-0.04em] text-mist-50">{name}</h3>
        <span aria-hidden className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-mist-50/[0.06] text-ember-500 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-1 group-hover:rotate-[-8deg] sm:size-16">
          <Arrow strokeWidth={2} className="size-7" />
        </span>
      </div>

      {/* an abstract route from the airport road to the area: drawn when the card arrives, the dot travels it on hover */}
      <svg aria-hidden viewBox="0 0 320 64" className="area-route mt-8 h-16 w-full overflow-visible" preserveAspectRatio="none">
        <path d={index % 2 ? "M4 52 C 90 52, 120 12, 200 18 S 290 30, 316 10" : "M4 12 C 80 10, 130 54, 210 46 S 290 40, 316 54"} pathLength={1} fill="none" stroke="var(--color-mist-400)" strokeWidth="1.5" strokeDasharray="0.012 0.012" vectorEffect="non-scaling-stroke" />
        <path className="area-route-ink" d={index % 2 ? "M4 52 C 90 52, 120 12, 200 18 S 290 30, 316 10" : "M4 12 C 80 10, 130 54, 210 46 S 290 40, 316 54"} pathLength={1} fill="none" stroke="var(--color-ember-500)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>

      <p className="mt-6 max-w-sm text-pretty text-mist-200">{(t.items as Record<string, { text: string } | undefined>)[slug]?.text}</p>
      <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-mist-50/10 pt-5">
        <div>
          <dt className="text-sm text-mist-300">{t.feeLabel}</dt>
          <dd className="mt-1 font-dusk-display text-2xl font-medium tabular-nums text-mist-50">{fee}</dd>
        </div>
        {demo && (
          <div>
            <dt className="text-sm text-mist-300">{t.timeLabel}</dt>
            <dd className="mt-1 font-dusk-display text-2xl font-medium text-mist-50">{demo.eta[s.locale]}</dd>
          </div>
        )}
      </dl>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        {demo && <StatusBadge status={demo.status} dict={t} />}
        <button
          type="button"
          aria-pressed={active}
          onClick={choose}
          className={clsx(
            "press inline-flex min-h-12 items-center rounded-full px-6 font-semibold ring-1 ring-inset transition-[background-color,color,box-shadow,transform] duration-200",
            active ? "bg-mist-50 text-night-950 ring-mist-50" : "text-mist-50 ring-mist-200 hover:bg-mist-50 hover:text-night-950",
          )}
        >
          {s.dict.home.chooseArea}
        </button>
      </div>
    </motion.article>
    </div>
  );
}

/** Kuta and Denpasar. Choosing one sets cash delivery to that area for the whole page and returns to the calculator. */
export function ExitBoards() {
  const s = useQuote();
  return (
    <div className="grid gap-5 md:grid-cols-2 md:gap-6 [perspective:1200px]">
      {s.deliveryAreas.map((l, i) => (
        <AreaCard key={l.slug} s={s} slug={l.slug} name={s.areaName(l.slug, l.name)} fee={formatIdr(l.courierFeeIdr, s.locale)} index={i} />
      ))}
    </div>
  );
}
