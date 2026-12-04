import type { Metadata } from "next";
import { Calculator } from "@/components/calculator/Calculator";
import { ExitBoards } from "@/components/calculator/ExitBoards";
import { FeeBoard } from "@/components/calculator/FeeBoard";
import { QuoteProvider } from "@/components/calculator/QuoteProvider";
import { FaqList } from "@/components/faq/FaqList";
import { WhenOpen } from "@/components/layout/OrderingStatus";
import { Container } from "@/components/layout/Section";
import { PageTransition } from "@/components/motion/PageTransition";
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

/** LocaX is one page: a drive under the gantry. Calculator, fee board, route, the two exits, a rest stop, the close. */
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
    <div data-surface="dark" className="overflow-x-clip bg-cypress-950 text-almond-50">
        {/* The gantry: a steel truss across the road, the board hung from it. */}
        <section id="calculator" className="relative overflow-clip pb-20 lg:pb-24">
          <div aria-hidden className="truss gantry-drop absolute inset-x-0 top-0" />
          <div aria-hidden className="post gantry-drop absolute inset-y-0 left-3 hidden md:block" />
          <div aria-hidden className="post gantry-drop absolute inset-y-0 right-3 hidden md:block" />
          <Container className="relative pt-14">
            <div aria-hidden className="hanger gantry-drop absolute top-9 left-[18%] h-5" />
            <div aria-hidden className="hanger gantry-drop absolute top-9 right-[18%] h-5" />
            <div className="sign sign-sweep pass-under grid gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_3px_minmax(0,1.05fr)] lg:gap-10 lg:px-12 lg:py-7">
              <div className="hero-in flex flex-col justify-center">
                <h1 className="hero-title">
                  {h.title1} <span className="text-orange-500">{h.title2}</span>
                </h1>
                <p className="mt-5 max-w-md text-lg text-almond-200 max-sm:hidden">{h.sub}</p>
              </div>
              <span aria-hidden className="hidden rounded-full bg-almond-50 lg:block" />
              <Calculator />
            </div>
          </Container>
          <div aria-hidden className="lane-dash absolute inset-x-0 bottom-8" />
        </section>

        <section id="fees" className="py-20 lg:py-28">
          <Container className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div>
              <h2 className="section-title"><span aria-hidden className="km-post">KM 1</span>{t.feesTitle}</h2>
              <p className="mt-5 max-w-md text-lg text-almond-400">{t.courierLine}</p>
            </div>
            <FeeBoard />
          </Container>
        </section>

        <div aria-hidden className="lane-center" />

        <section id="route" className="route py-20 lg:py-28">
          <Container>
            <h2 className="section-title max-w-3xl"><span aria-hidden className="km-post">KM 2</span>{how.title}</h2>
            <p className="mt-4 max-w-xl text-lg text-almond-400">{how.intro}</p>
            <div className="relative mt-14">
              {/* phones: one road down the left, its centre line drawn as you scroll */}
              <div aria-hidden className="absolute inset-y-0 left-0 w-12 rounded-full bg-[#171d1a] lg:hidden">
                <span className="route-line absolute inset-y-4 left-1/2 w-1 -translate-x-1/2 rounded-full bg-orange-500" />
              </div>
              <ol className="relative grid gap-10 max-lg:pl-20 lg:grid-cols-4 lg:grid-rows-[auto_auto_auto] lg:gap-x-6 lg:gap-y-0">
                {how.steps.map((s, i) => (
                  <li key={s.title} className="route-stop lg:row-span-3 lg:grid lg:grid-rows-subgrid">
                    <div className="sign p-5 lg:h-full">
                      <span className="sign-tab">{i + 1}</span>
                      <h3 className="mt-3 font-display text-xl font-extrabold leading-snug">{s.title}</h3>
                    </div>
                    {/* wide screens: each stop draws its own stretch of road; the centre line lights stretch by stretch */}
                    <div aria-hidden className="relative hidden h-[4.25rem] lg:block">
                      <span className="hanger absolute left-1/2 top-0 h-5 -translate-x-1/2" />
                      <span className={`absolute top-5 h-12 bg-[#171d1a] ${i === 0 ? "left-0 rounded-l-full" : "-left-3"} ${i === how.steps.length - 1 ? "right-0 rounded-r-full" : "-right-3"}`}>
                        <span className={`route-seg absolute top-1/2 h-1 -translate-y-1/2 bg-orange-500 ${i === 0 ? "left-6 right-0" : "inset-x-0"} ${i === how.steps.length - 1 ? "right-6" : ""}`} style={{ "--seg": i } as React.CSSProperties} />
                      </span>
                    </div>
                    <p className="mt-4 text-almond-400">{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Container>
        </section>

        <div aria-hidden className="lane-dash" />

        <section id="exits" className="py-20 lg:py-28">
          <Container>
            <h2 className="section-title max-w-3xl"><span aria-hidden className="km-post">KM 3</span>{t.deliveryTitle}</h2>
            <p className="mt-4 max-w-xl text-lg text-almond-400">
              <WhenOpen open={dict.locations.intro} closed={t.deliveryClosed} />
            </p>
            <div className="mt-12">
              <ExitBoards />
            </div>
            <p className="mt-6 max-w-2xl text-sm text-almond-400">{dict.locations.disclaimer}</p>
          </Container>
        </section>

        <div aria-hidden className="lane-center" />

        <section id="faq" className="py-20 lg:py-28">
          <Container className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div className="sign sign-brown approach p-7 sm:p-9 lg:sticky lg:top-28">
              <h2 className="section-title"><span aria-hidden className="km-post">KM 4</span>{faqPage.title}</h2>
              <p className="mt-4 text-almond-200">{faqPage.intro}</p>
            </div>
            <FaqList items={faq} />
          </Container>
        </section>

        <section className="pb-24 pt-4">
          <Container>
            <div className="sign sign-sweep-in approach flex flex-col items-start gap-8 p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="section-title">{dict.cta.title}</h2>
                <p className="mt-4 max-w-xl text-lg text-almond-200">{dict.cta.text}</p>
              </div>
              <ButtonLink href="#calculator" variant="primary" size="lg" className="shrink-0">
                <WhenOpen open={dict.cta.button} closed={dict.nav.tryCalculator} />
              </ButtonLink>
            </div>
          </Container>
        </section>
      </div>
      </PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </QuoteProvider>
  );
}
