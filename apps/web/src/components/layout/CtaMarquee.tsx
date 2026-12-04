import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Magnetic } from "@/components/motion/Magnetic";

/**
 * Mid-page call to action: a line of what LocaX does runs across the screen, and one round button cuts through it.
 * The running line is decoration (aria-hidden, stops under reduced motion and on hover); the button is the action.
 */
export function CtaMarquee({ text, label, href }: { text: string; label: string; href: string }) {
  const run = (
    <span className="marquee-run flex shrink-0 items-center gap-[0.4em] pr-[0.4em]">
      {text.split(" · ").map((part, i) => (
        <span key={i} className="flex items-center gap-[0.4em]">
          <span>{part.replace(/ ·$/, "")}</span>
          <span className="text-ember-500">✕</span>
        </span>
      ))}
    </span>
  );
  return (
    <section data-testid="cta-marquee" data-glow="0.9" data-warm="0.85" className="cta-marquee relative overflow-clip border-y border-mist-50/10 py-16 sm:py-24">
      <div aria-hidden className="marquee flex w-max font-dusk-display text-[clamp(3rem,9vw,8rem)] font-semibold leading-none tracking-[-0.04em] text-mist-50/90">
        {run}
        {run}
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <Magnetic strength={0.4}>
          <Link
            href={href}
            className="marquee-cta press group flex size-36 flex-col items-center justify-center gap-2 rounded-full bg-ember-500 text-center text-base font-semibold leading-tight text-night-950 shadow-[0_20px_60px_-12px_rgb(255_138_61/0.6)] transition-[transform,background-color] duration-300 hover:bg-ember-600 sm:size-44 sm:text-lg"
          >
            <span className="max-w-[7rem] text-balance">{label}</span>
            <ArrowRight aria-hidden strokeWidth={2.5} className="size-5 transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-1" />
          </Link>
        </Magnetic>
      </div>
    </section>
  );
}
