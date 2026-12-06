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
import { fmt, getDictionary } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";
import { pageMetadata, SITE_URL } from "@/lib/page";
import { getRateMode } from "@/lib/rate-server";

export type AreaSlug = "kuta" | "denpasar";
export const AREA_SLUGS: AreaSlug[] = ["kuta", "denpasar"];

export function areaMetadata(locale: Locale, slug: AreaSlug): Metadata {
  const a = getDictionary(locale).area[slug];
  return pageMetadata(locale, `/${slug}`, a.metaTitle, a.metaText);
}

/**
 * A cash delivery area as its own page: the calculator with this area already chosen, then what is particular
 * about getting cash here. The local copy is the page's reason to exist; the rest is the one-page site's parts.
 */
export function AreaPage({ locale, slug }: { locale: Locale; slug: AreaSlug }) {
  const dict = getDictionary(locale);
  const t = dict.area;
  const a = t[slug];
  const name = dict.locations.items[slug].name;
  const other = AREA_SLUGS.find((s) => s !== slug)!;
  const otherName = dict.locations.items[other].name;
  const url = `${SITE_URL}${localeHref(locale, `/${slug}`)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: a.metaTitle,
        serviceType: "USDT to IDR exchange with cash delivery",
        description: a.metaText,
        url,
        provider: { "@type": "FinancialService", "@id": `${SITE_URL}/#business`, name: "LocaX", url: SITE_URL },
        areaServed: { "@type": "City", name: dict.locations.items[slug].name, containedInPlace: { "@type": "AdministrativeArea", name: "Bali, Indonesia" } },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t.home, item: `${SITE_URL}${localeHref(locale)}` },
          { "@type": "ListItem", position: 2, name: a.nav, item: url },
        ],
      },
      { "@type": "FAQPage", inLanguage: locale, mainEntity: a.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };

  return (
    <QuoteProvider locale={locale} dict={{ calc: dict.calc, home: dict.home, locations: dict.locations }} area={slug} continueHref={`${localeHref(locale)}#route`} orderHref={localeHref(locale, "/exchange/order")} rateMode={getRateMode()}>
      <PageTransition>
        <div data-surface="dark" className="relative isolate overflow-x-clip text-mist-50">
          <Shader fixed />
          <Mood />
          <section id="calculator" data-glow="0.9" data-warm="0.7" className="relative">
            <Container className="grid items-start gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:gap-14 lg:py-16">
              <div>
                <nav aria-label="Breadcrumb" data-reveal="fade-load" className="text-sm font-medium text-mist-300">
                  <Link href={localeHref(locale)} className="draw-link inline-flex min-h-11 items-center">
                    {t.home}
                  </Link>
                  <span aria-hidden className="px-2">/</span>
                  <span aria-current="page" className="text-ember-300">{name}</span>
                </nav>
                <SplitText as="h1" text={a.title} locale={locale} className="hero-display mt-4 font-dusk-display" onLoad />
                <p data-reveal="fade-load" className="mt-6 max-w-md text-pretty text-lg text-mist-200 sm:text-xl">
                  {a.intro}
                </p>
                <p data-reveal="fade-load" className="mt-4 max-w-md text-pretty text-mist-300">
                  {fmt(t.calcText, { area: name })}
                </p>
              </div>
              <div className="calc-panel rounded-[2rem] bg-night-900/80 p-5 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl sm:p-7">
                <Calculator />
              </div>
            </Container>
          </section>

          <section data-glow="0.5" data-warm="0.5" className="py-20 lg:py-28">
            <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
              <SplitText as="h2" text={a.aboutTitle} locale={locale} className="section-display" />
              <div className="grid max-w-2xl gap-6">
                {a.about.map((p) => (
                  <p key={p} data-reveal="fade" className="text-pretty text-lg text-mist-200">
                    {p}
                  </p>
                ))}
              </div>
            </Container>
          </section>

          <section data-glow="0.35" data-warm="0.4" className="py-20 lg:py-28">
            <Container>
              <SplitText as="h2" text={fmt(t.tipsTitle, { area: name })} locale={locale} className="section-display" />
              <ul className="mt-12 grid gap-4 sm:grid-cols-3">
                {a.tips.map((it, i) => (
                  <li key={it.title} data-reveal="fade" style={{ "--i": i } as React.CSSProperties} className="rounded-[1.5rem] bg-night-900/70 p-6 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl">
                    <h3 className="font-dusk-display text-xl font-semibold tracking-[-0.02em] text-mist-50">{it.title}</h3>
                    <p className="mt-2 text-pretty text-mist-200">{it.text}</p>
                  </li>
                ))}
              </ul>
            </Container>
          </section>

          <section id="faq" data-glow="0.22" data-warm="0.4" className="py-20 lg:py-28">
            <Container className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
              <SplitText as="h2" text={fmt(t.faqTitle, { area: name })} locale={locale} className="section-display" />
              <FaqList items={a.faq} />
            </Container>
          </section>

          <CtaBand
            locale={locale}
            title={fmt(t.other, { area: otherName })}
            text={t[other].intro}
            primary={{ href: localeHref(locale, `/${other}`), label: t[other].nav }}
            secondary={{ href: localeHref(locale, "/guide"), label: dict.cta.secondaryGuide }}
          />
        </div>
      </PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </QuoteProvider>
  );
}
