"use client";

import * as m from "motion/react-m";
import { useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { spring } from "./tokens";

/**
 * Pulls its child a little towards the pointer and springs back on leave. Mouse and pen only:
 * touch has no hover, and the pull would fight the tap. Pointer positions live in motion values, never React state.
 */
export function Magnetic({ children, strength = 0.3, className }: { children: ReactNode; strength?: number; className?: string }) {
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);

  const move = (e: PointerEvent<HTMLSpanElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const leave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <m.span className={className ?? "inline-flex"} style={{ x, y }} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </m.span>
  );
}
