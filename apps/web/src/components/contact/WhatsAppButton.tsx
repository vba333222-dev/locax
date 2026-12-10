"use client";

import { useEffect, useState, type PointerEvent } from "react";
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

/** Floating WhatsApp button on every page, shown while Admin has a number set. The number stays on the server: /api/whatsapp redirects to it. */
export function WhatsAppButton({ live, label }: { live: boolean; label: string }) {
  const shown = useConfig(live).config?.support?.whatsapp === true;
  // Once per visit the label opens by itself ("typing…", then the text): touch screens have no hover to discover it with.
  const [peek, setPeek] = useState(false);
  useEffect(() => {
    if (!shown) return;
    // not while it is pointed at: the label is already open, and the dots would sit on top of its text
    const open = setTimeout(() => setPeek(!document.querySelector(".wa-fab:is(:hover, :focus-within)")), 3500);
    const close = setTimeout(() => setPeek(false), 8500);
    return () => {
      clearTimeout(open);
      clearTimeout(close);
    };
  }, [shown]);

  if (!shown) return null;
  return (
    <div className="wa-fab print:hidden" data-peek={peek || undefined} onPointerMove={lean} onPointerLeave={settle}>
      {/* a plain <a>: next/link would prefetch the redirect */}
      <a href="/api/whatsapp" target="_blank" rel="noopener noreferrer nofollow" aria-label={label} className="wa-link">
        <span aria-hidden className="wa-label font-dusk-sans">
          <span className="wa-dots"><i /><i /><i /></span>
          <span className="wa-text">{label}</span>
        </span>
        <span aria-hidden className="wa-float">
          <span className="wa-halo" />
          <span className="wa-ring" />
          <span className="wa-orb">
            <svg viewBox="0 0 24 24" fill="currentColor" className="wa-glyph">
              <path d="M12.051 21.785h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              <g className="wa-handset">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347" />
              </g>
            </svg>
          </span>
        </span>
      </a>
    </div>
  );
}
