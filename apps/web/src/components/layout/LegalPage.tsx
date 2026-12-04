import { CtaBand } from "@/components/layout/CtaBand";
import { LegalToc } from "@/components/layout/LegalToc";
import { getDictionary } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";
import { Container } from "@/components/layout/Section";
import { PageTransition } from "@/components/motion/PageTransition";
import { SplitText } from "@/components/motion/SplitText";

/** Reading pages: a large title, the template status said plainly, and the text at a readable measure beside its contents. */
export function LegalPage({ title, note, locale, sections }: { title: string; note: string; locale: string; sections: ReadonlyArray<{ h: string; p: ReadonlyArray<string> }> }) {
  const dict = getDictionary(locale as Locale);
  return (
    <PageTransition>
      <div data-surface="dark" className="bg-night-950 text-mist-50">
        <Container className="pb-24 pt-12 sm:pt-20 lg:pb-36">
          <header className="max-w-4xl">
            <SplitText as="h1" text={title} locale={locale} className="section-display" />
            <p data-reveal="fade" className="mt-6 inline-flex items-start gap-2.5 rounded-2xl bg-ember-500/10 px-4 py-2 text-sm sm:items-center sm:rounded-full font-medium text-ember-300 ring-1 ring-inset ring-ember-500/30">
              <span aria-hidden className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-current sm:mt-0" />
              {note}
            </p>
          </header>

          <div className="mt-14 grid items-start gap-12 lg:mt-20 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-20">
            <div className="max-lg:hidden lg:sticky lg:top-28">
              <LegalToc items={sections.map((s) => s.h)} label={title} />
            </div>
            <div className="max-w-[68ch] space-y-14">
              {sections.map((s, i) => (
                <section key={s.h} id={`s${i}`} aria-labelledby={`s${i}-h`} className="scroll-mt-28">
                  <h2 id={`s${i}-h`} className="text-balance font-dusk-display text-2xl font-semibold tracking-[-0.02em] text-mist-50 sm:text-[1.75rem]">
                    {s.h}
                  </h2>
                  {s.p.map((para) => (
                    <p key={para} className="mt-4 text-pretty text-lg leading-relaxed text-mist-200">
                      {para}
                    </p>
                  ))}
                </section>
              ))}
            </div>
          </div>
        </Container>
        <CtaBand
          size="sm"
          locale={locale}
          title={dict.cta.title}
          text={dict.cta.text}
          primary={{ href: `${localeHref(locale as Locale)}#calculator`, label: dict.nav.tryCalculator }}
          secondary={{ href: localeHref(locale as Locale, "/guide"), label: dict.cta.secondaryGuide }}
        />
      </div>
    </PageTransition>
  );
}
