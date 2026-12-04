import type { Metadata } from "next";
import { ViewTransition } from "react";
import { Calculator } from "@/components/calculator/Calculator";
import { ExitBoards } from "@/components/calculator/ExitBoards";
import { FeeBoard } from "@/components/calculator/FeeBoard";
import { QuoteProvider } from "@/components/calculator/QuoteProvider";
import { FaqList } from "@/components/faq/FaqList";
import { Mood } from "@/components/home/Mood";
import { RouteTrack } from "@/components/home/RouteTrack";
import { WhenOpen } from "@/components/layout/OrderingStatus";
import { Container } from "@/components/layout/Section";
import { Magnetic } from "@/components/motion/Magnetic";
import { PageTransition } from "@/components/motion/PageTransition";
import { Shader } from "@/components/motion/Shader";
import { SplitText } from "@/components/motion/SplitText";
import { ButtonLink } from "@/components/ui/Button";
import { localeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";
import { getRateMode } from "@/lib/rate-server";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  return pageMetadata(locale, "", `${dict.hero.title1} ${dict.hero.title2}`, dict.hero.sub);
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
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <QuoteProvider locale={locale} dict={dict} continueHref="#route" orderHref={localeHref(locale, "/exchange/order")} rateMode={getRateMode()}>
      <PageTransition>
        <div data-surface="dark" className="home relative isolate overflow-x-clip text-mist-50">
          {/* one current behind the whole page; each section sets its light (data-glow / data-warm) */}
          <Shader fixed />
          <Mood />
          {/* Hero: slides under the transparent header. The calculator panel is readable from the first frame. */}
          <section id="calculator" data-glow="1" data-warm="0.7" className="relative -mt-16 overflow-clip pt-16">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(7_9_12/0.55),transparent_30%)]" />
            <Container className="relative grid min-h-[calc(100svh-4rem)] items-center gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:gap-14 lg:py-16">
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

          <RouteTrack title={how.title} intro={how.intro} steps={how.steps} locale={locale} />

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
              </div>
              <FaqList items={faq} />
            </Container>
          </section>

          {/* The close: the current returns, one line, one way back to the calculator. */}
          <section data-glow="1" data-warm="0.75" className="relative overflow-clip py-32 lg:py-48">
            <Container className="relative flex flex-col items-center text-center">
              <SplitText as="h2" text={dict.cta.title} locale={locale} className="cta-display max-w-4xl" />
              <p data-reveal="fade" className="mt-6 max-w-xl text-pretty text-lg text-mist-100 sm:text-xl">
                {dict.cta.text}
              </p>
              <div data-reveal="fade" style={{ "--i": 1 } as React.CSSProperties} className="mt-10">
                <Magnetic>
                  <ButtonLink href="#calculator" variant="primary" size="lg" className="px-10">
                    <WhenOpen open={dict.cta.button} closed={dict.nav.tryCalculator} />
                  </ButtonLink>
                </Magnetic>
              </div>
            </Container>
          </section>
        </div>
      </PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </QuoteProvider>
  );
}
