import type { MetadataRoute } from "next";
import { localeHref, locales } from "@/i18n/config";
import { PAGE_UPDATED, SITE_URL } from "@/lib/page";

const paths = ["", "/kuta", "/denpasar", "/rate", "/cash-in-bali", "/guide", "/track", "/terms", "/privacy", "/risk-disclosure"];
const priority: Record<string, number> = { "": 1, "/kuta": 0.8, "/denpasar": 0.8, "/rate": 0.8, "/cash-in-bali": 0.7, "/guide": 0.6, "/track": 0.4 };

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.flatMap((p) =>
    locales.map((l) => ({
      url: `${SITE_URL}${localeHref(l, p)}`,
      lastModified: PAGE_UPDATED[p],
      changeFrequency: p === "/rate" ? ("hourly" as const) : p === "" ? ("weekly" as const) : ("monthly" as const),
      priority: priority[p] ?? 0.3,
      alternates: { languages: { ...Object.fromEntries(locales.map((x) => [x, `${SITE_URL}${localeHref(x, p)}`])), "x-default": `${SITE_URL}${localeHref("en", p)}` } },
    })),
  );
}
