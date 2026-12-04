import { ImageResponse } from "next/og";
import { getDictionary } from "@/i18n";
import { resolveLocale, type LocaleParams } from "@/lib/page";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "LocaX";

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
          {/* the mark: X marks the spot */}
          <svg width="72" height="72" viewBox="0 0 48 48">
            <rect width="48" height="48" rx="13" fill="#0C1117" />
            <path d="M13 13 35 35" stroke="#F4F1EA" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M13 35C18 34 21 28 24 24S30 14 35 13" stroke="#0C1117" strokeWidth="10" strokeLinecap="round" fill="none" />
            <path d="M13 35C18 34 21 28 24 24S30 14 35 13" stroke="#FF8A3D" strokeWidth="5" strokeLinecap="round" fill="none" />
            <circle cx="24" cy="24" r="5.6" fill="#0C1117" />
            <circle cx="24" cy="24" r="3.8" fill="#FFC58A" />
          </svg>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>
            LocaX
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
