import type { Metadata } from "next";
import { CtaBand } from "@/components/layout/CtaBand";
import { Container } from "@/components/layout/Section";
import { Mood } from "@/components/home/Mood";
import { PageTransition } from "@/components/motion/PageTransition";
import { Shader } from "@/components/motion/Shader";
import { SplitText } from "@/components/motion/SplitText";
import { DeviceOrders } from "@/components/track/DeviceOrders";
import { LazyTrackAccountOrders } from "@/components/account/LazyTrackAccountOrders";
import { TrackForm } from "@/components/track/TrackForm";
import { getDictionary } from "@/i18n";
import { localeHref } from "@/i18n/config";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale).track;
  return pageMetadata(locale, "/track", t.metaTitle, t.metaText);
}

/** Find an order again: one field for the reference, the orders this browser remembers, and a way on. */
export default async function TrackPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  const t = dict.track;
  return (
    <PageTransition>
      <div data-surface="dark" className="relative isolate overflow-x-clip text-mist-50">
        <Shader fixed />
        <Mood />
        <section data-glow="0.45" data-warm="0.5" className="pb-10 pt-12 sm:pt-20 lg:pt-28">
          <Container>
            <SplitText as="h1" text={t.title} locale={locale} className="section-display max-w-3xl" onLoad />
            <p data-reveal="fade-load" className="mt-6 max-w-xl text-pretty text-lg text-mist-200 sm:text-xl">
              {t.intro}
            </p>
            <TrackForm locale={locale} t={t} />
            <p className="mt-8 max-w-xl text-sm text-mist-300">{t.noLookup}</p>
            <DeviceOrders locale={locale} t={t} statuses={dict.orderStatus.statuses} links={{ guide: dict.calc.guideLink, calculator: dict.nav.tryCalculator }} />
            <LazyTrackAccountOrders locale={locale} t={dict.account} statuses={dict.orderStatus.statuses} />
          </Container>
        </section>
        <CtaBand
          locale={locale}
          title={t.ctaTitle}
          text={t.ctaText}
          primary={{ href: `${localeHref(locale)}#calculator`, label: dict.nav.tryCalculator }}
          secondary={{ href: localeHref(locale, "/guide"), label: dict.cta.secondaryGuide }}
        />
      </div>
    </PageTransition>
  );
}
