import { ImageResponse } from "next/og";
import { MARK } from "@/components/brand/Logo";
import { getDictionary } from "@/i18n";
import { resolveLocale, type LocaleParams } from "@/lib/page";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "LocaX: USDT to IDR cash delivered in Kuta and Denpasar, Bali";

export default async function OgImage({ params }: LocaleParams) {
  await resolveLocale(params);
  // shortcut: English for every locale, bundle Cyrillic and CJK font files to localise it.
  const h = getDictionary("en").hero;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          color: "#F4F1EA",
          backgroundColor: "#07090C",
          backgroundImage: "radial-gradient(circle at 85% 95%, rgba(255,138,61,0.55), transparent 45%), radial-gradient(circle at 15% 10%, rgba(43,138,138,0.45), transparent 50%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* the mark: two interlocking L shapes, ember over paper (solid fills: the OG renderer keeps it simple) */}
          <svg width="72" height="72" viewBox="0 0 100 100">
            <rect width="100" height="100" rx="24" fill="#0C1117" />
            <g transform="translate(13,11) scale(.78)">
              <path d={MARK.ember} fill="#FF8A3D" />
              <path d={MARK.paper} fill="#F4F1EA" />
            </g>
          </svg>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>
            Loca<span style={{ color: "#FF8A3D" }}>X</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 0.98, letterSpacing: -3 }}>{h.title1}</div>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 0.98, letterSpacing: -3, color: "#FFC58A" }}>{h.title2}</div>
        </div>
      </div>
    ),
    size,
  );
}
