import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, localeHref, locales, type Locale } from "@/i18n/config";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export type LocaleParams = { params: Promise<{ locale: string }> };

/** Resolve and validate the locale route param, 404 on anything else. */
export async function resolveLocale(params: LocaleParams["params"]): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

/** Page metadata with canonical + hreflang alternates. `path` starts with "/" or is "" for the home page. */
export function pageMetadata(locale: Locale, path: string, title: string, description: string, opts?: { noindex?: boolean }): Metadata {
  const languages = { ...Object.fromEntries(locales.map((l) => [l, localeHref(l, path)])), "x-default": localeHref("en", path) };
  return {
    title,
    description,
    alternates: { canonical: localeHref(locale, path), languages },
    openGraph: { title, description, url: localeHref(locale, path), siteName: "LocaX", locale: { en: "en_US", ru: "ru_RU", zh: "zh_CN", ja: "ja_JP" }[locale], type: "website" },
    robots: opts?.noindex ? { index: false, follow: false } : undefined,
  };
}
