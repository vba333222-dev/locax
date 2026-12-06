import type { Metadata } from "next";
import Link from "next/link";
import { Calculator } from "@/components/calculator/Calculator";
import { QuoteProvider } from "@/components/calculator/QuoteProvider";
import { FaqList } from "@/components/faq/FaqList";
import { Mood } from "@/components/home/Mood";
import { CtaBand } from "@/components/layout/CtaBand";
import { Container } from "@/components/layout/Section";
import { PageTransition } from "@/components/motion/PageTransition";
import { Shader } from "@/components/motion/Shader";
import { SplitText } from "@/components/motion/SplitText";
import { fmt, formatIdr, getDictionary } from "@/i18n";
import { RateBoard } from "@/components/rate/RateBoard";
import { localeHref } from "@/i18n/config";
import { pageMetadata, resolveLocale, SITE_URL, type LocaleParams } from "@/lib/page";
import { getRateMode } from "@/lib/rate-server";
import { rateSnapshot } from "@/lib/server/rate-snapshot";

// Crawlers get a number at most a minute old; the calculator on the page follows the live price.
export const revalidate = 60;

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale).rate;
  return pageMetadata(locale, "/rate", t.metaTitle, t.metaText);
}

/** Today's USDT/IDR rate with real fees, server-rendered so search engines and AI answers can quote it. */
export default async function RatePage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  const t = dict.rate;
  const snap = await rateSnapshot();
  const url = `${SITE_URL}${localeHref(locale, "/rate")}`;
  const seed = snap && {
    rate: snap.rate,
    source: snap.source,
    at: snap.at,
    fee: snap.network.fee,
    rows: snap.examples.map((e) => ({ usdt: e.usdt, payoutIdr: e.quote?.payoutIdr ?? null })),
    note: fmt(t.tableNote, {
      network: `${snap.network.label} (${snap.network.standard})`,
      spread: snap.spreadPercent,
      service: snap.servicePercent ?? "0",
      couriers: snap.couriers.map((c) => `${dict.locations.items[c.slug as "kuta"]?.name ?? c.name} ${formatIdr(c.feeIdr, locale)}`).join(", "),
    }),
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: dict.area.home, item: `${SITE_URL}${localeHref(locale)}` },
          { "@type": "ListItem", position: 2, name: t.nav, item: url },
        ],
      },
      ...(snap
        ? [{ "@type": "ExchangeRateSpecification", "@id": `${url}#rate`, currency: "USDT", currentExchangeRate: { "@type": "UnitPriceSpecification", price: snap.rate, priceCurrency: "IDR" }, url }]
        : []),
      { "@type": "FAQPage", inLanguage: locale, mainEntity: t.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };

  return (
    <QuoteProvider locale={locale} dict={{ calc: dict.calc, home: dict.home, locations: dict.locations }} continueHref={`${localeHref(locale)}#route`} orderHref={localeHref(locale, "/exchange/order")} rateMode={getRateMode()}>
      <PageTransition>
        <div data-surface="dark" className="relative isolate overflow-x-clip text-mist-50">
          <Shader fixed />
          <Mood />
          <section id="calculator" data-glow="0.9" data-warm="0.7" className="relative">
            <Container className="grid items-start gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:gap-14 lg:py-16">
              <div>
                <nav aria-label="Breadcrumb" data-reveal="fade-load" className="text-sm font-medium text-mist-300">
                  <Link href={localeHref(locale)} className="draw-link inline-flex min-h-11 items-center">
                    {dict.area.home}
                  </Link>
                  <span aria-hidden className="px-2">/</span>
                  <span aria-current="page" className="text-ember-300">{t.nav}</span>
                </nav>
                <SplitText as="h1" text={t.title} locale={locale} className="hero-display mt-4 font-dusk-display" onLoad />
                <p data-reveal="fade-load" className="mt-6 max-w-md text-pretty text-lg text-mist-200 sm:text-xl">
                  {t.intro}
                </p>
                {seed ? <RateBoard seed={seed} t={t} /> : <p className="mt-8 max-w-md text-pretty text-mist-300">{t.unavailable}</p>}
              </div>
              <div id="rate-calc" className="calc-panel scroll-mt-24 rounded-[2rem] bg-night-900/80 p-5 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl sm:p-7">
                <p className="mb-4 text-pretty text-mist-300">{t.calcText}</p>
                <Calculator />
              </div>
            </Container>
          </section>

          <section data-glow="0.4" data-warm="0.45" className="py-20 lg:py-28">
            <Container>
              <SplitText as="h2" text={t.howTitle} locale={locale} className="section-display" />
              <ol className="mt-12 grid border-t border-mist-50/10 sm:grid-cols-3">
                {t.how.map((it, i) => (
                  <li key={it.title} data-reveal="fade" style={{ "--i": i } as React.CSSProperties} className="border-b border-mist-50/10 py-8 sm:border-b-0 sm:border-l sm:px-8 sm:first:border-l-0 sm:first:pl-0">
                    <h3 className="font-dusk-display text-2xl font-semibold tracking-[-0.02em] text-mist-50">{it.title}</h3>
                    <p className="mt-3 max-w-sm text-pretty text-mist-200">{it.text}</p>
                  </li>
                ))}
              </ol>
            </Container>
          </section>

          <section id="faq" data-glow="0.22" data-warm="0.4" className="py-20 lg:py-28">
            <Container className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
              <SplitText as="h2" text={t.faqTitle} locale={locale} className="section-display" />
              <FaqList items={t.faq} />
            </Container>
          </section>

          <CtaBand
            locale={locale}
            title={t.ctaTitle}
            text={t.ctaText}
            primary={{ href: localeHref(locale, "/cash-in-bali"), label: dict.cash.nav }}
            secondary={{ href: localeHref(locale, "/guide"), label: dict.cta.secondaryGuide }}
          />
        </div>
      </PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </QuoteProvider>
  );
}
