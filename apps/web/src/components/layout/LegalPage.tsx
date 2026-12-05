import { CtaBand } from "@/components/layout/CtaBand";
import { LegalToc } from "@/components/layout/LegalToc";
import { getDictionary } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";
import { Container } from "@/components/layout/Section";
import { PageTransition } from "@/components/motion/PageTransition";
import { SplitText } from "@/components/motion/SplitText";

type Block = { kind: "p"; text: string } | { kind: "ul"; items: string[] };
/** Paragraphs as written; consecutive lines starting with "- " become one bullet list. */
function blocks(lines: ReadonlyArray<string>): Block[] {
  const out: Block[] = [];
  for (const line of lines) {
    if (line.startsWith("- ")) {
      const last = out.at(-1);
      if (last?.kind === "ul") last.items.push(line.slice(2));
      else out.push({ kind: "ul", items: [line.slice(2)] });
    } else out.push({ kind: "p", text: line });
  }
  return out;
}

/** Reading pages: a large title, a plain introduction and the last-updated date, then the text at a readable measure beside its contents. */
export function LegalPage({ title, intro, locale, sections }: { title: string; intro: string; locale: string; sections: ReadonlyArray<{ h: string; p: ReadonlyArray<string> }> }) {
  const dict = getDictionary(locale as Locale);
  const l = dict.legal;
  return (
    <PageTransition>
      <div data-surface="dark" className="bg-night-950 text-mist-50">
        <Container className="pb-24 pt-12 sm:pt-20 lg:pb-36">
          <header className="max-w-4xl">
            <SplitText as="h1" text={title} locale={locale} className="section-display" />
            <p data-reveal="fade" className="mt-6 max-w-2xl text-pretty text-xl leading-relaxed text-mist-200">{intro}</p>
            <p data-reveal="fade" className="mt-6 text-sm text-mist-300">
              {l.updatedLabel}: <time dateTime="2026-12-06">{l.updated}</time>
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
                  {blocks(s.p).map((b, j) =>
                    b.kind === "p" ? (
                      <p key={j} className="mt-4 text-pretty text-lg leading-relaxed text-mist-200">
                        {b.text}
                      </p>
                    ) : (
                      <ul key={j} className="mt-4 space-y-2.5 text-lg leading-relaxed text-mist-200">
                        {b.items.map((it) => (
                          <li key={it} className="flex gap-3 text-pretty">
                            <span aria-hidden className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-ember-500" />
                            <span>{it}</span>
                          </li>
                        ))}
                      </ul>
                    ),
                  )}
                </section>
              ))}
              <p className="border-t border-mist-50/10 pt-8 text-pretty text-base text-mist-300">{l.contactNote}</p>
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
