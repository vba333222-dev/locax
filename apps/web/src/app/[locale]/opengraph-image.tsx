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
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#0D1210", padding: "40px 56px 56px" }}>
        {/* the truss and the two hangers */}
        <div style={{ height: 16, background: "#39403C", display: "flex" }} />
        <div style={{ display: "flex", justifyContent: "space-between", padding: "0 180px" }}>
          <div style={{ width: 10, height: 40, background: "#4A524D" }} />
          <div style={{ width: 10, height: 40, background: "#4A524D" }} />
        </div>
        <div style={{ flex: 1, display: "flex", padding: 8, borderRadius: 30, background: "#006A44" }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", border: "4px solid #FFFFFF", borderRadius: 24, padding: "44px 52px", color: "#FFFFFF" }}>
            <div style={{ fontSize: 48, fontWeight: 800, display: "flex" }}>LocaX</div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.02 }}>{h.title1}</div>
              <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.02, color: "#FFC20E" }}>{h.title2}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
