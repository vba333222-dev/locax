"use client";

import { useEffect, useState, type PointerEvent, type ReactNode } from "react";
import { useConfig } from "@/hooks/useConfig";

const clamp = (n: number) => Math.max(-1, Math.min(1, n));

/** Where the pointer is over the button, -1 to 1 on each axis, as CSS variables (never React state): globals.css leans and lights the orb with them. */
function lean(e: PointerEvent<HTMLElement>) {
  if (e.pointerType === "touch") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", String(clamp(((e.clientX - r.left) / r.width) * 2 - 1)));
  e.currentTarget.style.setProperty("--y", String(clamp(((e.clientY - r.top) / r.height) * 2 - 1)));
}
function settle(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--x", "0");
  e.currentTarget.style.setProperty("--y", "0");
}

const handset = (
  <svg viewBox="0 0 24 24" fill="currentColor" className="fab-glyph">
    <path d="M12.051 21.785h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    <g className="fab-handset">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347" />
    </g>
  </svg>
);
const plane = (
  <svg viewBox="4.6 5.9 13.4 13.4" fill="currentColor" className="fab-glyph">
    <g className="fab-plane">
      <path d="M16.906 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </g>
  </svg>
);

/** The floating contact buttons on every page: one for each contact set in Admin. */
export function ContactButtons({ live, whatsappLabel, telegramLabel }: { live: boolean; whatsappLabel: string; telegramLabel: string }) {
  const support = useConfig(live).config?.support;
  if (!support?.telegram && !support?.whatsapp) return null;
  return (
    <div className="fab-stack print:hidden">
      {support.telegram ? <FloatingButton brand="telegram" href={`https://t.me/${support.telegram}`} label={telegramLabel} greets={!support.whatsapp} glyph={plane} /> : null}
      {/* the WhatsApp number stays on the server: the route redirects to the chat */}
      {support.whatsapp ? <FloatingButton brand="whatsapp" href="/api/whatsapp" label={whatsappLabel} greets glyph={handset} /> : null}
    </div>
  );
}

function FloatingButton({ brand, href, label, greets, glyph }: { brand: "whatsapp" | "telegram"; href: string; label: string; greets: boolean; glyph: ReactNode }) {
  // Once per visit one label opens by itself ("typing…", then the text): touch screens have no hover to discover it with.
  const [peek, setPeek] = useState(false);
  useEffect(() => {
    if (!greets) return;
    // not while a button is pointed at: its label is already open, and the dots would sit on top of the text
    const open = setTimeout(() => setPeek(!document.querySelector(".fab:is(:hover, :focus-within)")), 3500);
    const close = setTimeout(() => setPeek(false), 8500);
    return () => {
      clearTimeout(open);
      clearTimeout(close);
    };
  }, [greets]);

  return (
    <div className="fab" data-brand={brand} data-peek={peek || undefined} onPointerMove={lean} onPointerLeave={settle}>
      {/* a plain <a>: next/link would prefetch the redirect */}
      <a href={href} target="_blank" rel="noopener noreferrer nofollow" aria-label={label} className="fab-link">
        <span aria-hidden className="fab-label font-dusk-sans">
          <span className="fab-dots"><i /><i /><i /></span>
          <span className="fab-text">{label}</span>
        </span>
        <span aria-hidden className="fab-float">
          <span className="fab-halo" />
          <span className="fab-ring" />
          <span className="fab-orb">{glyph}</span>
        </span>
      </a>
    </div>
  );
}
