import { Plus } from "lucide-react";

/** Native <details> accordion: keyboard and screen-reader friendly, works without JavaScript. Height animates in CSS. */
export function FaqList({ items }: { items: ReadonlyArray<{ q: string; a: string }> }) {
  return (
    <div className="faq border-t border-mist-50/10">
      {items.map((item, i) => (
        <details key={item.q} data-reveal="fade" style={{ "--i": i } as React.CSSProperties} className="group border-b border-mist-50/10">
          <summary className="flex min-h-20 cursor-pointer list-none items-center justify-between gap-6 py-5 text-left font-dusk-display text-xl font-medium leading-snug tracking-[-0.01em] text-mist-50 transition-colors duration-200 hover:text-ember-300 sm:text-2xl [&::-webkit-details-marker]:hidden">
            {item.q}
            <span aria-hidden className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-mist-50/[0.06] text-mist-50 transition-[transform,background-color,color] duration-500 ease-[var(--ease-out-expo)] group-hover:bg-mist-50/10 group-open:rotate-[135deg] group-open:bg-ember-500 group-open:text-night-950">
              <Plus strokeWidth={2} className="size-5" />
            </span>
          </summary>
          <p className="max-w-2xl pb-7 pr-14 text-pretty text-lg text-mist-200">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
