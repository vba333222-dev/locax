import { Plus } from "lucide-react";

/** Native <details> accordion on the asphalt: keyboard and screen-reader friendly, works without JavaScript. */
export function FaqList({ items }: { items: ReadonlyArray<{ q: string; a: string }> }) {
  return (
    <div className="faq border-y-2 border-almond-50/15">
      {items.map((item) => (
        <details key={item.q} className="group border-b-2 border-almond-50/15 last:border-b-0">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-left font-display text-xl font-bold transition-colors hover:text-orange-500 [&::-webkit-details-marker]:hidden">
            {item.q}
            <span aria-hidden className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-current transition-transform duration-300 group-open:rotate-45">
              <Plus strokeWidth={3} className="size-5" />
            </span>
          </summary>
          <p className="max-w-2xl pb-6 text-lg text-almond-200">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
