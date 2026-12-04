import { formatDecimal } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { shareLabel, shares } from "./shares";

// ember is the payout, as in the figure above; the rate spread a paler ember; the fees are paper and teal
const tones = ["bg-ember-500", "bg-ember-300", "bg-mist-100", "bg-dusk-300"];

/** Where the converted value goes. The bar is decoration for the legend, which carries the numbers as text. */
export function FeeBar({ parts, locale }: { parts: ReadonlyArray<{ label: string; idr: string; tone: number }>; locale: Locale }) {
  const pct = shares(parts.map((p) => p.idr));
  return (
    <div data-testid="fee-bar" className="mt-3.5">
      <div aria-hidden className="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
        {parts.map((p, i) => (
          // a fee too small to see keeps a 4px sliver. shortcut: flex-grow is a layout transition, fine on a 6px bar
          <span key={p.label} className={`fee-seg rounded-full ${tones[p.tone]}`} style={{ flexGrow: pct[i], minWidth: pct[i] ? 4 : 0 }} />
        ))}
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem]">
        {parts.map((p, i) => (
          <li key={p.label} className="flex items-center gap-1.5">
            <span aria-hidden className={`size-2 rounded-full ${tones[p.tone]}`} />
            <span className="text-mist-300">{p.label}</span>
            <span className="font-medium tabular-nums text-mist-50">{shareLabel(pct[i]!, (v) => formatDecimal(v, locale))}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
