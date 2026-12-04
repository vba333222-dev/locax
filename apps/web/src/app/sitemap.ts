import type { MetadataRoute } from "next";
import { localeHref, locales } from "@/i18n/config";
import { SITE_URL } from "@/lib/page";

const paths = ["", "/terms", "/privacy", "/risk-disclosure"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.flatMap((p) =>
    locales.map((l) => ({
      url: `${SITE_URL}${localeHref(l, p)}`,
      changeFrequency: p === "" ? ("weekly" as const) : ("monthly" as const),
      priority: p === "" ? 1 : 0.3,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${SITE_URL}${localeHref(x, p)}`])) },
    })),
  );
}
