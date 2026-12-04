"use client";

import { useEffect } from "react";
import { glow, warmth } from "@/components/motion/flow";

/**
 * Sets the shader's mood from the section crossing the middle of the viewport: each section carries
 * data-glow and data-warm (0..1). The shader eases towards them, so the page's light changes as one continuous current.
 */
export function Mood() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          glow.set(Number(el.dataset.glow ?? 1));
          warmth.set(Number(el.dataset.warm ?? 0.5));
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    document.querySelectorAll("[data-glow]").forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      // leaving the page: other shaders (404, error) start at full light
      glow.set(1);
      warmth.set(0.5);
    };
  }, []);
  return null;
}
