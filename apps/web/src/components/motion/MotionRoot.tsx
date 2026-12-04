"use client";

import Lenis from "lenis";
import { LazyMotion, MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";

/**
 * Mounted once in the locale layout:
 * - MotionConfig makes every motion component follow the OS reduced-motion setting.
 * - LazyMotion: components are the light `m` ones; the animation features load after first paint (strict: a stray
 *   full `motion` component inside would throw, so the saving cannot silently regress).
 * - Lenis smooths wheel scrolling only (touch stays native, syncTouch is off) and handles #hash links. Off under reduced motion.
 * - One IntersectionObserver reveals every [data-reveal] element (CSS in globals.css does the animating).
 */
const loadFeatures = () => import("./features").then((f) => f.default);

export function MotionRoot({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: { offset: -80 }, lerp: 0.12 });
    return () => lenis.destroy();
  }, []);

  // Re-scan on navigation; the MutationObserver catches reveal targets that client state adds later.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-revealed", "");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    const scan = (root: ParentNode) => root.querySelectorAll("[data-reveal]:not([data-revealed])").forEach((el) => io.observe(el));
    scan(document);
    const mo = new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach((n) => n instanceof Element && (n.matches("[data-reveal]") ? io.observe(n) : scan(n)));
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
