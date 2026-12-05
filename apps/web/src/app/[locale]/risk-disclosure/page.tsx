import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { getDictionary } from "@/i18n";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const l = getDictionary(locale).legal;
  return pageMetadata(locale, "/risk-disclosure", l.risk.title, l.risk.intro);
}

export default async function Page({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const l = getDictionary(locale).legal;
  return <LegalPage locale={locale} title={l.risk.title} intro={l.risk.intro} sections={l.risk.sections} />;
}
