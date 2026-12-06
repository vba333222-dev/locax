import clsx from "clsx";
import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/faq/FaqList";
import { Mood } from "@/components/home/Mood";
import { CtaBand } from "@/components/layout/CtaBand";
import { Container } from "@/components/layout/Section";
import { PageTransition } from "@/components/motion/PageTransition";
import { Shader } from "@/components/motion/Shader";
import { SplitText } from "@/components/motion/SplitText";
import { fmt, formatIdr, getDictionary } from "@/i18n";
import { localeHref } from "@/i18n/config";
import { pageMetadata, resolveLocale, SITE_URL, type LocaleParams } from "@/lib/page";
import { rateSnapshot } from "@/lib/server/rate-snapshot";

// The worked example uses today's rate and fees.
export const revalidate = 300;

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale).cash;
  return pageMetadata(locale, "/cash-in-bali", t.metaTitle, t.metaText);
}

/** USDT to rupiah cash in Bali: four ways side by side, honest about when LocaX is not the best choice. */
export default async function CashInBaliPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  const t = dict.cash;
  const snap = await rateSnapshot();
  const example = snap?.examples.find((e) => e.usdt === "500")?.quote;
  const courier = snap?.couriers[0];
  const url = `${SITE_URL}${localeHref(locale, "/cash-in-bali")}`;
  const cols = ["need", "cost", "time", "watch"] as const;
  const last = t.rows.length - 1;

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
      { "@type": "FAQPage", inLanguage: locale, mainEntity: t.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };

  return (
    <PageTransition>
      <div data-surface="dark" className="relative isolate overflow-x-clip text-mist-50">
        <Shader fixed />
        <Mood />
        <section data-glow="0.8" data-warm="0.65" className="relative">
          <Container className="py-10 lg:py-16">
            <nav aria-label="Breadcrumb" data-reveal="fade-load" className="text-sm font-medium text-mist-300">
              <Link href={localeHref(locale)} className="draw-link inline-flex min-h-11 items-center">
                {dict.area.home}
              </Link>
              <span aria-hidden className="px-2">/</span>
              <span aria-current="page" className="text-ember-300">{t.nav}</span>
            </nav>
            <SplitText as="h1" text={t.title} locale={locale} className="hero-display mt-4 max-w-4xl font-dusk-display" onLoad />
            <p data-reveal="fade-load" className="mt-6 max-w-2xl text-pretty text-lg text-mist-200 sm:text-xl">
              {t.intro}
            </p>

            <div data-reveal="fade-load" className="mt-12 overflow-x-auto rounded-[1.5rem] bg-night-900/70 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl">
              <table className="w-full min-w-[56rem] text-left">
                <thead className="text-sm text-mist-300">
                  <tr>
                    <th scope="col" className="p-5 font-medium">{t.cols.way}</th>
                    {cols.map((c) => (
                      <th key={c} scope="col" className="p-5 font-medium">{t.cols[c]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="align-top text-mist-200">
                  {t.rows.map((r, i) => (
                    <tr key={r.name} className={clsx("border-t border-mist-50/10", i === last && "bg-ember-500/[0.08]")}>
                      <th scope="row" className={clsx("p-5 font-dusk-display text-lg font-semibold", i === last ? "text-ember-300" : "text-mist-50")}>{r.name}</th>
                      {cols.map((c) => (
                        <td key={c} className="p-5 text-pretty">{r[c]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {example && courier ? (
              <div data-reveal="fade" className="mt-8 max-w-2xl rounded-[1.5rem] bg-night-900/70 p-6 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl">
                <h2 className="font-dusk-display text-xl font-semibold text-mist-50">{t.exampleTitle}</h2>
                <p className="mt-2 text-pretty text-mist-200">
                  {fmt(t.example, { payout: formatIdr(example.payoutIdr, locale), area: dict.locations.items[courier.slug as "kuta"]?.name ?? courier.name, courier: formatIdr(courier.feeIdr, locale) })}
                </p>
                <Link href={localeHref(locale, "/rate")} className="draw-link mt-3 inline-flex min-h-11 items-center font-medium text-ember-300">
                  {t.exampleLink} →
                </Link>
              </div>
            ) : null}
          </Container>
        </section>

        <section data-glow="0.4" data-warm="0.45" className="py-20 lg:py-28">
          <Container>
            <SplitText as="h2" text={t.notBestTitle} locale={locale} className="section-display" />
            <ul className="mt-12 grid gap-4 sm:grid-cols-3">
              {t.notBest.map((it, i) => (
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
            <SplitText as="h2" text={t.faqTitle} locale={locale} className="section-display" />
            <FaqList items={t.faq} />
          </Container>
        </section>

        <CtaBand
          locale={locale}
          title={t.ctaTitle}
          text={t.ctaText}
          primary={{ href: localeHref(locale, "/rate"), label: dict.rate.nav }}
          secondary={{ href: localeHref(locale, "/kuta"), label: dict.area.kuta.nav }}
        />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </PageTransition>
  );
}
