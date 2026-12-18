import { BadgeCheck, Clock, KeyRound, MapPin, MessageCircleOff, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AddressCheck } from "@/components/guide/AddressCheck";
import { Chapter } from "@/components/guide/Chapter";
import { GuideLayout } from "@/components/guide/GuideRail";
import { NetworkMatcher } from "@/components/guide/NetworkMatcher";
import { Mood } from "@/components/home/Mood";
import { CtaBand } from "@/components/layout/CtaBand";
import { Container } from "@/components/layout/Section";
import { PageTransition } from "@/components/motion/PageTransition";
import { Shader } from "@/components/motion/Shader";
import { SplitText } from "@/components/motion/SplitText";
import { getDictionary } from "@/i18n";
import { localeHref } from "@/i18n/config";
import { PAGE_UPDATED, pageMetadata, resolveLocale, SITE_URL, type LocaleParams } from "@/lib/page";
import { getRateMode } from "@/lib/rate-server";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const g = getDictionary(locale).guide;
  return pageMetadata(locale, "/guide", g.metaTitle, g.metaText);
}

const needIcons = [Wallet, Clock, MapPin];
const safetyIcons = [MessageCircleOff, KeyRound, BadgeCheck];

function Cards({ items, icons }: { items: { title: string; text: string }[]; icons: typeof needIcons }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {items.map((it, i) => {
        const Icon = icons[i]!;
        return (
          <li key={it.title} data-reveal="fade" style={{ "--i": i } as React.CSSProperties} className="rounded-[1.5rem] bg-night-900/70 p-6 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl">
            <span aria-hidden className="inline-flex size-12 items-center justify-center rounded-full bg-mist-50/[0.06] text-ember-500">
              <Icon className="size-6" strokeWidth={2} />
            </span>
            <h3 className="mt-5 font-dusk-display text-xl font-semibold tracking-[-0.02em] text-mist-50">{it.title}</h3>
            <p className="mt-2 text-pretty text-mist-200">{it.text}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** The beginner guide: six short chapters over the current, two of them hands-on, ending at the calculator. */
export default async function GuidePage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  const g = dict.guide;
  const chapters = [
    { id: "need", title: g.need.title },
    { id: "networks", title: g.networks.title },
    { id: "address", title: g.address.title },
    { id: "amount", title: g.amount.title },
    { id: "after", title: g.after.title },
    { id: "safety", title: g.safety.title },
  ];

  const updated = PAGE_UPDATED["/guide"]!;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.metaText,
    inLanguage: locale,
    mainEntityOfPage: `${SITE_URL}${localeHref(locale, "/guide")}`,
    datePublished: "2026-12-04",
    dateModified: updated,
    author: { "@id": `${SITE_URL}/#business` },
    publisher: { "@id": `${SITE_URL}/#business` },
  };

  return (
    <PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div data-surface="dark" className="relative isolate overflow-x-clip text-mist-50">
        <Shader fixed />
        <Mood />
        <section data-glow="0.85" data-warm="0.6" className="pb-16 pt-12 sm:pt-20 lg:pb-24 lg:pt-28">
          <Container>
            <p data-reveal="fade-load" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-ember-300">
              <span>{g.readTime}</span>
              <span aria-hidden className="size-1 rounded-full bg-mist-50/25" />
              {/* the same date the Article data carries; UTC so the day never shifts with the server's zone */}
              <span className="whitespace-nowrap text-mist-300">
                {g.updated} <time dateTime={updated}>{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(updated))}</time>
              </span>
            </p>
            <SplitText as="h1" text={g.title} locale={locale} className="hero-display mt-4 max-w-4xl font-dusk-display" onLoad />
            <p data-reveal="fade-load" className="mt-6 max-w-xl text-pretty text-lg text-mist-200 sm:text-xl">
              {g.intro}
            </p>
          </Container>
        </section>

        <Container className="pb-8">
          <GuideLayout items={chapters} contents={g.contents}>
            <Chapter id="need" index={1} title={g.need.title} locale={locale} glow={0.5} warm={0.4}>
              <Cards items={g.need.items} icons={needIcons} />
            </Chapter>

            <Chapter id="networks" index={2} title={g.networks.title} locale={locale} glow={0.7} warm={0.55}>
              <p data-reveal="fade" className="mb-8 max-w-2xl text-pretty text-lg text-mist-200">{g.networks.text}</p>
              <NetworkMatcher t={g.networks} live={getRateMode() === "live"} />
            </Chapter>

            <Chapter id="address" index={3} title={g.address.title} locale={locale} glow={0.35} warm={0.3}>
              <p data-reveal="fade" className="mb-8 max-w-2xl text-pretty text-lg text-mist-200">{g.address.text}</p>
              <AddressCheck t={g.address} />
            </Chapter>

            <Chapter id="amount" index={4} title={g.amount.title} locale={locale} glow={0.6} warm={0.7}>
              <div data-reveal="fade" className="grid items-center gap-8 sm:grid-cols-[auto_minmax(0,1fr)]">
                <svg aria-hidden viewBox="0 0 120 120" className="size-32 -rotate-90 sm:size-40">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="var(--color-mist-50)" strokeOpacity="0.1" strokeWidth="8" />
                  <circle className="quote-ring" cx="60" cy="60" r="52" fill="none" stroke="var(--color-ember-500)" strokeWidth="8" strokeLinecap="round" pathLength={1} />
                </svg>
                <div className="max-w-xl">
                  <p className="text-pretty text-lg text-mist-100">{g.amount.text}</p>
                  <p className="mt-4 text-pretty text-mist-200">{g.amount.hold}</p>
                  <p className="mt-4 text-pretty text-mist-200">{g.amount.fee}</p>
                </div>
              </div>
            </Chapter>

            <Chapter id="after" index={5} title={g.after.title} locale={locale} glow={0.45} warm={0.5}>
              <p data-reveal="fade" className="max-w-2xl text-pretty text-lg text-mist-200">{g.after.text}</p>
              <ol data-reveal="fade" className="relative mt-10 flex flex-col gap-8 pl-10">
                <span aria-hidden className="absolute bottom-3 left-[0.6875rem] top-3 w-px bg-mist-50/10" />
                <span aria-hidden className="after-line absolute bottom-3 left-[0.6875rem] top-3 w-px bg-ember-500" />
                {g.after.steps.map((s, i) => (
                  <li key={s} className="relative">
                    <span aria-hidden className="absolute -left-10 top-0.5 flex size-6 items-center justify-center rounded-full bg-night-950 text-xs font-semibold tabular-nums text-ember-500 ring-1 ring-ember-500">
                      {i + 1}
                    </span>
                    <p className="font-dusk-display text-xl font-semibold tracking-[-0.02em] text-mist-50">{s}</p>
                  </li>
                ))}
              </ol>
              <Link href={localeHref(locale, "/track")} className="draw-link mt-10 inline-flex min-h-11 items-center font-semibold text-mist-50">
                {g.after.track} →
              </Link>
            </Chapter>

            <Chapter id="safety" index={6} title={g.safety.title} locale={locale} glow={0.3} warm={0.35}>
              <Cards items={g.safety.items} icons={safetyIcons} />
            </Chapter>
          </GuideLayout>
        </Container>

        <CtaBand
          locale={locale}
          title={g.ctaTitle}
          text={g.ctaText}
          primary={{ href: `${localeHref(locale)}#calculator`, label: dict.nav.tryCalculator }}
          secondary={{ href: localeHref(locale, "/track"), label: dict.nav.track }}
        />
      </div>
    </PageTransition>
  );
}
