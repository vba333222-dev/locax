import { formatDecimal } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { shareLabel, shares } from "./shares";

// amber is the payout, as on the board; the fees are white and mint
const tones = ["bg-orange-500", "bg-almond-50", "bg-almond-400"];

/** Where the converted value goes. The bar is decoration for the legend, which carries the numbers as text. */
export function FeeBar({ parts, locale }: { parts: ReadonlyArray<{ label: string; idr: string }>; locale: Locale }) {
  const pct = shares(parts.map((p) => p.idr));
  return (
    <div data-testid="fee-bar" className="mt-2.5">
      <div aria-hidden className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        {parts.map((p, i) => (
          // a fee too small to see keeps a 4px sliver
          <span key={p.label} className={`fee-seg ${tones[i]}`} style={{ flexGrow: pct[i], minWidth: pct[i] ? 4 : 0 }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 text-[0.8125rem]">
        {parts.map((p, i) => (
          <li key={p.label} className="flex items-center gap-2">
            <span aria-hidden className={`size-2.5 rounded-full ${tones[i]}`} />
            <span className="text-almond-400">{p.label}</span>
            <span className="font-semibold tabular-nums text-almond-50">{shareLabel(pct[i]!, (v) => formatDecimal(v, locale))}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
