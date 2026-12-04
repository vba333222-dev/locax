import type { ReactNode } from "react";
import { SplitText } from "@/components/motion/SplitText";

/** One chapter of the guide: its own light on the current (glow, warm), an index, a rising headline. */
export function Chapter({ id, index, title, locale, glow, warm, children }: { id: string; index: number; title: string; locale: string; glow: number; warm: number; children: ReactNode }) {
  return (
    <section id={id} aria-label={title} data-glow={glow} data-warm={warm} className="guide-chapter scroll-mt-28 border-t border-mist-50/10 py-16 first:border-t-0 first:pt-0 lg:py-24">
      <p aria-hidden className="section-index">{String(index).padStart(2, "0")}</p>
      <SplitText as="h2" text={title} locale={locale} className="section-display mt-4 max-w-2xl" />
      <div className="mt-8">{children}</div>
    </section>
  );
}
