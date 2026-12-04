import { Container, Section, Split } from "@/components/layout/Section";
import { PageTransition } from "@/components/motion/PageTransition";

/** Reading pages: the title on a sign over the asphalt, the text on the light ground below. */
export function LegalPage({
  title,
  note,
  sections,
}: {
  title: string;
  note: string;
  sections: ReadonlyArray<{ h: string; p: ReadonlyArray<string> }>;
}) {
  return (
    <PageTransition>
    <>
      <div data-surface="dark" className="bg-cypress-950 py-10 sm:py-14">
        <Container>
          <div className="sign sign-sweep max-w-3xl p-7 sm:p-10">
            <h1 className="hero-title">{title}</h1>
            <p className="mt-5 font-semibold text-almond-200">{note}</p>
          </div>
        </Container>
      </div>
      <Section className="pt-10 sm:pt-14 lg:pt-14">
        <Split
          aside={
            <ul className="max-lg:hidden">
              {sections.map((s, i) => (
                <li key={s.h}>
                  <a href={`#s${i}`} className="inline-flex min-h-10 items-center text-ink-muted underline-offset-4 decoration-orange-500 decoration-2 hover:text-ink hover:underline">
                    {s.h}
                  </a>
                </li>
              ))}
            </ul>
          }
        >
          <div className="max-w-2xl space-y-8">
            {sections.map((s, i) => (
              <section key={s.h} id={`s${i}`} className="scroll-mt-24">
                <h2 className="font-display text-2xl font-extrabold text-cypress-900">{s.h}</h2>
                {s.p.map((para) => (
                  <p key={para} className="mt-3 text-ink-muted">
                    {para}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </Split>
      </Section>
    </>
    </PageTransition>
  );
}
