import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { Calculator } from "@/components/calculator/Calculator";
import { ExitBoards } from "@/components/calculator/ExitBoards";
import { FeeBoard } from "@/components/calculator/FeeBoard";
import { QuoteProvider } from "@/components/calculator/QuoteProvider";
import { StickyCta } from "@/components/calculator/StickyCta";
import { FaqList } from "@/components/faq/FaqList";
import { Mood } from "@/components/home/Mood";
import { RouteTrack } from "@/components/home/RouteTrack";
import { WhenOpen } from "@/components/layout/OrderingStatus";
import { CtaBand } from "@/components/layout/CtaBand";
import { CtaPanel } from "@/components/layout/CtaPanel";
import { Container } from "@/components/layout/Section";
import { PageTransition } from "@/components/motion/PageTransition";
import { Shader } from "@/components/motion/Shader";
import { SplitText } from "@/components/motion/SplitText";
import { localeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { pageMetadata, resolveLocale, SITE_URL, type LocaleParams } from "@/lib/page";
import { getRateMode } from "@/lib/rate-server";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  return pageMetadata(locale, "", dict.hero.metaTitle, dict.hero.metaText);
}

// The questions a first-timer asks before sending money, in the order they ask them (indexes into dict.faq).
const restStop = [0, 2, 9, 5, 8, 7];

/**
 * LocaX is one page, built around the calculator: the hero over the dusk current, the fees written out as a sum,
 * the four steps, the two cash areas, the questions, and a last call back to the calculator.
 */
export default async function Home({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  const { hero: h, home: t, how, faqPage } = dict;
  const faq = restStop.map((i) => dict.faq[i]!);
  // Structured data mirrors exactly the questions visible on the page.
  // The business itself: no storefront address (cash is delivered), so the service area carries the place.
  const area = (name: string) => ({ "@type": "City", name, containedInPlace: { "@type": "AdministrativeArea", name: "Bali, Indonesia" } });
  const sameAs = (process.env.NEXT_PUBLIC_SAME_AS ?? "").split(",").map((u) => u.trim()).filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FinancialService",
        "@id": `${SITE_URL}/#business`,
        name: "LocaX",
        url: `${SITE_URL}${localeHref(locale, "")}`,
        logo: `${SITE_URL}/brand/logo.svg`,
        image: `${SITE_URL}${localeHref(locale, "")}/opengraph-image`,
        description: h.metaText,
        areaServed: [area("Kuta"), area("Denpasar")],
        currenciesAccepted: "USDT",
        knowsLanguage: ["en", "ru", "zh", "ja"],
        // Real public profiles only, set per deploy; omitted when none are listed.
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "FAQPage",
        inLanguage: locale,
        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <QuoteProvider locale={locale} dict={{ calc: dict.calc, home: dict.home, locations: dict.locations }} continueHref="#route" orderHref={localeHref(locale, "/exchange/order")} rateMode={getRateMode()}>
      <PageTransition>
        <div data-surface="dark" className="home relative isolate overflow-x-clip text-mist-50">
          {/* one current behind the whole page; each section sets its light (data-glow / data-warm) */}
          <Shader fixed />
          <Mood />
          {/* Hero: slides under the transparent header. The calculator panel is readable from the first frame. */}
          <section id="calculator" data-glow="1" data-warm="0.7" className="relative -mt-16 overflow-clip pt-16">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(7_9_12/0.55),transparent_30%)]" />
            <Container className="relative grid min-h-[calc(100svh-4rem)] items-center gap-10 lg:items-start py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:gap-14 lg:py-16">
              <div className="hero-copy">
                <h1 className="hero-display font-dusk-display">
                  <SplitText text={h.title1} locale={locale} className="block" onLoad />
                  <SplitText text={h.title2} locale={locale} delay={5} className="block text-ember-300" onLoad />
                </h1>
                <p data-reveal="fade-load" className="mt-6 max-w-md text-pretty text-lg text-mist-200 sm:text-xl">
                  {h.sub}
                </p>
              </div>
              {/* morphs into the order form's ticket when Continue opens it */}
              <ViewTransition name="quote-ticket" share="morph" default="none">
                <div className="calc-panel rounded-[2rem] bg-night-900/80 p-5 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl sm:p-7">
                  <Calculator />
                </div>
              </ViewTransition>
            </Container>
            <span aria-hidden className="scroll-cue absolute bottom-6 left-1/2 hidden h-12 w-px -translate-x-1/2 overflow-clip bg-mist-50/15 lg:block" />
          </section>

          <FeeBoard />
          <StickyCta />

          <RouteTrack title={how.title} intro={how.intro} steps={how.steps} locale={locale} />

          <CtaPanel locale={locale} cta={dict.cta} contact={dict.contact} live={getRateMode() === "live"} />

          <section id="exits" data-glow="0.6" data-warm="0.9" className="py-24 lg:py-36">
            <Container>
              <p aria-hidden className="section-index">03</p>
              <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
                <SplitText as="h2" text={t.deliveryTitle} locale={locale} className="section-display max-w-2xl" />
                <p data-reveal="fade" className="max-w-sm text-pretty text-lg text-mist-200">
                  <WhenOpen open={dict.locations.intro} closed={t.deliveryClosed} />
                </p>
              </div>
              <div className="mt-12 lg:mt-16">
                <ExitBoards />
              </div>
              <p className="mt-8 max-w-2xl text-pretty text-sm text-mist-300">{dict.locations.disclaimer}</p>
            </Container>
          </section>

          <section id="faq" data-glow="0.22" data-warm="0.4" className="py-24 lg:py-36">
            <Container className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
              <div className="lg:sticky lg:top-28">
                <p aria-hidden className="section-index">04</p>
                <SplitText as="h2" text={faqPage.title} locale={locale} className="section-display mt-4" />
                <p data-reveal="fade" className="mt-6 max-w-sm text-pretty text-lg text-mist-200">
                  {faqPage.intro}
                </p>
                <Link href={localeHref(locale, "/guide")} className="draw-link mt-4 inline-flex min-h-11 items-center font-medium text-ember-300">
                  {dict.calc.guideLink}
                </Link>
              </div>
              <FaqList items={faq} />
            </Container>
          </section>

          {/* The close: the current returns, one line, one way back to the calculator. */}
          <CtaBand
            locale={locale}
            title={dict.cta.title}
            text={dict.cta.text}
            primary={{ href: "#calculator", label: <WhenOpen open={dict.cta.button} closed={dict.nav.tryCalculator} /> }}
            secondary={{ href: localeHref(locale, "/guide"), label: dict.cta.secondaryGuide }}
          />
        </div>
      </PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </QuoteProvider>
  );
}
