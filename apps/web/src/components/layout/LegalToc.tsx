"use client";

import clsx from "clsx";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { spring } from "@/components/motion/tokens";

/** Table of contents with scroll-spy: the marker slides to the section being read. */
export function LegalToc({ items, label }: { items: ReadonlyArray<string>; label: string }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const els = items.map((_, i) => document.getElementById(`s${i}`)).filter((e): e is HTMLElement => e !== null);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number(e.target.id.slice(1)));
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label={label}>
      <ol className="relative border-l border-mist-50/10">
        {items.map((h, i) => (
          <li key={h} className="relative">
            {active === i && <motion.span layoutId="toc-marker" transition={spring} aria-hidden className="absolute -left-px top-0 h-full w-px bg-ember-500" />}
            <a href={`#s${i}`} aria-current={active === i ? "location" : undefined} className={clsx("block py-2 pl-5 text-[0.9375rem] leading-snug transition-colors duration-200", active === i ? "text-mist-50" : "text-mist-300 hover:text-mist-100")}>
              {h}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
