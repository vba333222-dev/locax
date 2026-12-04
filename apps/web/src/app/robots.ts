import { locales } from "@/i18n/config";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/page";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", ...locales.flatMap((l) => [`/${l}/design`, `/${l}/order/`, `/${l}/exchange/order`])] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
