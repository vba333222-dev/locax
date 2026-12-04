"use client";

import clsx from "clsx";
import { motion, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { spring } from "@/components/motion/tokens";

type Item = { id: string; title: string };

/** The chapter under the middle of the viewport. */
function useActive(ids: string[]) {
  const [active, setActive] = useState(ids[0]!);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);
  return active;
}

/**
 * Desktop: a sticky contents rail with a sliding pill on the chapter being read and a progress line beside it.
 * Phones: a slim pill at the bottom with the chapter number, its name and the same progress.
 */
export function GuideRail({ items, contents, progressLabel, target }: { items: Item[]; contents: string; progressLabel: string; target: RefObject<HTMLElement | null> }) {
  const ids = items.map((i) => i.id);
  const active = useActive(ids);
  const index = Math.max(0, ids.indexOf(active));
  const { scrollYProgress } = useScroll({ target, offset: ["start 0.5", "end 0.6"] });
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });

  return (
    <>
      <nav aria-label={contents} className="sticky top-28 hidden self-start lg:block">
        <p className="text-sm font-medium text-mist-300">{contents}</p>
        <div className="relative mt-4 pl-4">
          <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-mist-50/10" />
          <motion.span aria-hidden style={{ scaleY: progress }} className="absolute inset-y-0 left-0 w-px origin-top bg-ember-500" />
          <ol className="flex flex-col gap-0.5">
            {items.map((it, i) => (
              <li key={it.id}>
                <a href={`#${it.id}`} aria-current={active === it.id ? "location" : undefined} className={clsx("relative flex min-h-11 items-center gap-3 rounded-full px-3 text-[0.9375rem] font-medium transition-colors duration-200", active === it.id ? "text-mist-50" : "text-mist-300 hover:text-mist-100")}>
                  {active === it.id && <motion.span layoutId="guide-active" transition={spring} className="absolute inset-0 rounded-full bg-mist-50/10" />}
                  <span className="relative tabular-nums text-ember-500">{String(i + 1).padStart(2, "0")}</span>
                  <span className="relative">{it.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      <div className="pointer-events-none fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 lg:hidden">
        <a href={`#${active}`} className="pointer-events-auto mx-auto flex max-w-md items-center gap-3 overflow-clip rounded-full bg-night-900/85 py-3 pl-4 pr-5 text-sm font-medium text-mist-50 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl">
          <span className="tabular-nums text-ember-500">
            {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
          <span key={active} className="fade-in min-w-0 truncate">
            {items[index]!.title}
          </span>
          <motion.span role="progressbar" aria-label={progressLabel} aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={index + 1} style={{ scaleX: progress }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-ember-500" />
        </a>
      </div>
    </>
  );
}

/** The rail beside the chapters; the chapters stay server-rendered children. */
export function GuideLayout({ items, contents, progressLabel, children }: { items: Item[]; contents: string; progressLabel: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="grid gap-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
      <GuideRail items={items} contents={contents} progressLabel={progressLabel} target={ref} />
      <div ref={ref} className="min-w-0">
        {children}
      </div>
    </div>
  );
}
