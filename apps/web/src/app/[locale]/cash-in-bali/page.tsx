import clsx from "clsx";
import { ArrowRight, Check, ChevronDown, Minus, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/faq/FaqList";
import { Mood } from "@/components/home/Mood";
import { CtaBand } from "@/components/layout/CtaBand";
import { Container } from "@/components/layout/Section";
import { PageTransition } from "@/components/motion/PageTransition";
import { Shader } from "@/components/motion/Shader";
import { SplitText } from "@/components/motion/SplitText";
import { ButtonLink } from "@/components/ui/Button";
import { fmt, formatIdr, getDictionary } from "@/i18n";
import { localeHref } from "@/i18n/config";
import { pageMetadata, resolveLocale, SITE_URL, type LocaleParams } from "@/lib/page";
import { rateSnapshot } from "@/lib/server/rate-snapshot";

// The hero example uses today's rate and fees.
export const revalidate = 300;

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale).cash;
  return pageMetadata(locale, "/cash-in-bali", t.metaTitle, t.metaText);
}

type Mark = "y" | "n" | "p";
/** Rows follow `cash.criteria`, columns follow `cash.methods` (ATM, money changer, app/P2P, LocaX). Facts, not marketing: see `cash.rows`. */
const MATRIX: Mark[][] = [
  ["n", "n", "y", "y"], // takes USDT directly
  ["y", "y", "n", "y"], // no Indonesian bank account
  ["n", "n", "n", "y"], // cash brought to you
  ["p", "p", "y", "y"], // every fee shown before you commit
  ["y", "y", "p", "y"], // works on a short visit
];
const LOCAX = 3;
// LocaX first, so it is never the column a phone scrolls out of view.
const ORDER = [LOCAX, 0, 1, 2];

function MarkIcon({ mark, hero, label }: { mark: Mark; hero: boolean; label: string }) {
  const Icon = mark === "y" ? Check : mark === "n" ? X : Minus;
  return (
    <span className="inline-flex flex-col items-center gap-1">
      <span
        aria-hidden
        className={clsx(
          "inline-flex size-8 items-center sm:size-9 justify-center rounded-full",
          mark === "y" ? (hero ? "bg-ember-500 text-night-950" : "bg-mist-50/10 text-mist-50") : mark === "p" ? "bg-mist-50/[0.05] text-mist-300" : "text-mist-300/70",
        )}
      >
        <Icon className="size-[1.125rem]" strokeWidth={2.5} />
      </span>
      <span className={clsx("sr-only text-xs sm:not-sr-only", hero && mark === "y" ? "text-ember-300" : "text-mist-300")}>{label}</span>
    </span>
  );
}

/** USDT to rupiah cash in Bali: the benefit first, then a plain yes/no comparison, then the honest exceptions. */
export default async function CashInBaliPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  const t = dict.cash;
  const snap = await rateSnapshot();
  const example = snap?.examples.find((e) => e.usdt === "500")?.quote;
  const courier = snap?.couriers[0];
  const areaName = courier ? (dict.locations.items[courier.slug as "kuta"]?.name ?? courier.name) : "";
  const url = `${SITE_URL}${localeHref(locale, "/cash-in-bali")}`;
  const cols = ["need", "cost", "time", "watch"] as const;
  const markLabel = { y: t.yes, n: t.no, p: t.partly };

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
        <section data-glow="0.9" data-warm="0.75" className="relative">
          <Container className="grid items-end gap-10 py-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16 lg:py-16">
            <div>
              <nav aria-label="Breadcrumb" data-reveal="fade-load" className="text-sm font-medium text-mist-300">
                <Link href={localeHref(locale)} className="draw-link inline-flex min-h-11 items-center">
                  {dict.area.home}
                </Link>
                <span aria-hidden className="px-2">/</span>
                <span aria-current="page" className="text-ember-300">{t.nav}</span>
              </nav>
              <SplitText as="h1" text={t.title} locale={locale} className="hero-display mt-4 font-dusk-display" onLoad />
              <p data-reveal="fade-load" className="mt-6 max-w-xl text-pretty text-lg text-mist-200 sm:text-xl">
                {t.intro}
              </p>
            </div>

            <div data-reveal="fade-load" className="rounded-[2rem] bg-night-900/80 p-6 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl sm:p-8">
              {example && courier ? (
                <>
                  <p className="text-sm font-medium text-mist-200">{t.heroLabel}</p>
                  <p className="mt-3 font-dusk-display text-[clamp(2.5rem,5.5vw,4rem)] font-semibold leading-none tracking-[-0.035em] text-ember-300 tabular-nums">{formatIdr(example.payoutIdr, locale)}</p>
                  <p className="mt-3 text-lg text-mist-100">{fmt(t.heroGet, { area: areaName })}</p>
                  <p className="mt-1 text-sm text-mist-300">{fmt(t.heroCourier, { area: areaName, courier: formatIdr(courier.feeIdr, locale) })}</p>
                </>
              ) : (
                <p className="text-pretty text-lg text-mist-100">{t.heroNoRate}</p>
              )}
              <ButtonLink href={localeHref(locale, "/rate")} variant="primary" size="lg" className="mt-7 w-full">
                {t.heroCta}
                <ArrowRight aria-hidden className="size-5" strokeWidth={2.25} />
              </ButtonLink>
            </div>
          </Container>
        </section>

        <section data-glow="0.55" data-warm="0.5" className="py-20 lg:py-28">
          <Container>
            <SplitText as="h2" text={t.matrixTitle} locale={locale} className="section-display max-w-3xl" />
            <div data-reveal="fade" className="matrix mt-12">
              <table className="w-full table-fixed border-separate border-spacing-0 text-center">
                <thead>
                  <tr>
                    <td className="w-[30%] sm:w-[34%]" />
                    {ORDER.map((i) => (
                      <th
                        key={i}
                        scope="col"
                        className={clsx("px-1 pb-4 pt-4 align-bottom font-dusk-display text-[0.8125rem] font-semibold leading-tight hyphens-auto sm:px-2 sm:pb-5 sm:pt-5 sm:text-base", i === LOCAX ? "rounded-t-[1.5rem] bg-ember-500/[0.1] text-mist-50" : "text-mist-200")}
                      >
                        {i === LOCAX ? <span className="mb-2 inline-block rounded-full bg-ember-500 px-2 py-1 font-dusk-sans text-[0.6875rem] font-bold leading-tight text-night-950 sm:px-3 sm:text-xs">{t.best}</span> : null}
                        <span className="block sm:hidden">{t.methodsShort[i]}</span>
                        <span className="hidden sm:block">{t.methods[i]}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.criteria.map((c, r) => (
                    <tr key={c} className="matrix-row">
                      <th scope="row" className="border-t border-mist-50/10 py-4 pr-2 text-left text-sm font-medium text-mist-100 sm:py-5 sm:pr-4 sm:text-lg">{c}</th>
                      {ORDER.map((i, col) => {
                        const mark = MATRIX[r]![i]!;
                        return (
                        <td key={i} className={clsx("border-t border-mist-50/10 px-1 py-4 sm:px-2 sm:py-5", i === LOCAX && "is-locax bg-ember-500/[0.1]", i === LOCAX && r === MATRIX.length - 1 && "rounded-b-[1.5rem]")}>
                          <span className="matrix-mark inline-block" style={{ "--r": r, "--c": col } as React.CSSProperties}>
                            <MarkIcon mark={mark} hero={i === LOCAX} label={markLabel[mark]} />
                          </span>
                        </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <details className="details-smooth group mt-10">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium text-mist-100 transition-colors hover:text-ember-300 [&::-webkit-details-marker]:hidden">
                {t.detailsSummary}
                <ChevronDown aria-hidden className="size-5 transition-transform duration-300 group-open:rotate-180" />
              </summary>
              <div className="details-body mt-6">
                {/* phones: one card per way, so nothing scrolls sideways */}
                <ul className="grid gap-4 sm:hidden">
                  {ORDER.map((i) => {
                    const row = t.rows[i]!;
                    return (
                      <li key={row.name} className={clsx("rounded-[1.5rem] p-5 ring-1 ring-inset backdrop-blur-xl", i === LOCAX ? "bg-ember-500/[0.08] ring-ember-500/30" : "bg-night-900/70 ring-mist-50/10")}>
                        {i === LOCAX && <span className="mb-2 inline-block rounded-full bg-ember-500 px-2.5 py-1 text-[0.6875rem] font-bold leading-tight text-night-950">{t.best}</span>}
                        <h3 className="font-dusk-display text-lg font-semibold text-mist-50">{row.name}</h3>
                        <dl className="mt-3 grid gap-3 text-sm">
                          {cols.map((c) => (
                            <div key={c}>
                              <dt className="text-mist-300">{t.cols[c]}</dt>
                              <dd className="mt-0.5 text-pretty text-mist-100">{row[c]}</dd>
                            </div>
                          ))}
                        </dl>
                      </li>
                    );
                  })}
                </ul>
                <div className="hidden overflow-x-auto rounded-[1.5rem] bg-night-900/70 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl sm:block">
                  <table className="w-full min-w-[48rem] text-left">
                    <thead className="text-sm text-mist-300">
                      <tr>
                        <th scope="col" className="w-[13rem] p-5 font-medium">{t.cols.way}</th>
                        {cols.map((c) => (
                          <th key={c} scope="col" className="p-5 font-medium">{t.cols[c]}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="align-top text-mist-200">
                      {ORDER.map((i) => {
                        const row = t.rows[i]!;
                        return (
                          <tr key={row.name} className={clsx("matrix-row border-t border-mist-50/10", i === LOCAX && "bg-ember-500/[0.07]")}>
                            <th scope="row" className="p-5 font-dusk-display text-lg font-semibold text-mist-50">
                              {i === LOCAX && <span className="mb-2 block w-fit rounded-full bg-ember-500 px-2.5 py-1 font-dusk-sans text-[0.6875rem] font-bold leading-tight text-night-950">{t.best}</span>}
                              {row.name}
                            </th>
                            {cols.map((c) => (
                              <td key={c} className={clsx("p-5 text-pretty", i === LOCAX && "text-mist-100")}>{row[c]}</td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </details>
          </Container>
        </section>

        <section data-glow="0.4" data-warm="0.45" className="py-20 lg:py-28">
          <Container>
            <SplitText as="h2" text={t.stepsTitle} locale={locale} className="section-display" />
            <ol className="mt-14 grid gap-10 sm:grid-cols-3 sm:gap-8">
              {t.steps.map((s, i) => (
                <li key={s.title} data-reveal="fade" style={{ "--i": i } as React.CSSProperties} className="relative">
                  <div className="flex items-center gap-4">
                    <span aria-hidden className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-mist-50/[0.06] font-dusk-display text-lg font-semibold text-ember-300 ring-1 ring-inset ring-mist-50/10">
                      {i + 1}
                    </span>
                    {i < t.steps.length - 1 ? <span aria-hidden className="hidden h-px flex-1 bg-gradient-to-r from-mist-50/25 to-transparent sm:block" /> : null}
                  </div>
                  <h3 className="mt-6 font-dusk-display text-2xl font-semibold tracking-[-0.02em] text-mist-50">{s.title}</h3>
                  <p className="mt-3 max-w-xs text-pretty text-mist-200">{s.text}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        <section data-glow="0.3" data-warm="0.4" className="py-16 lg:py-20">
          <Container className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
            <h2 data-reveal="fade" className="font-dusk-display text-3xl font-semibold tracking-[-0.02em] text-mist-50 sm:text-4xl">{t.notBestTitle}</h2>
            <dl className="border-t border-mist-50/10">
              {t.notBest.map((it) => (
                <div key={it.title} data-reveal="fade" className="grid gap-1 border-b border-mist-50/10 py-5 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
                  <dt className="font-medium text-mist-50">{it.title}</dt>
                  <dd className="text-pretty text-mist-200">{it.text}</dd>
                </div>
              ))}
            </dl>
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
