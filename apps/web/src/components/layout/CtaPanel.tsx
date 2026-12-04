import { ArrowRight } from "lucide-react";
import { TelegramCard } from "@/components/contact/Telegram";
import { Container } from "@/components/layout/Section";
import { Magnetic } from "@/components/motion/Magnetic";
import { SplitText } from "@/components/motion/SplitText";
import { ButtonLink } from "@/components/ui/Button";
import type { Dictionary } from "@/i18n/dictionaries/en";

/**
 * Mid-page invitation: one quiet glass panel. Left, the way on (the calculator); right, a person to ask on Telegram,
 * shown only once a username is set in Admin, otherwise the invitation takes the whole panel.
 */
export function CtaPanel({ locale, cta, contact, live }: { locale: string; cta: Dictionary["cta"]; contact: Dictionary["contact"]; live: boolean }) {
  return (
    <section data-testid="cta-panel" data-glow="0.75" data-warm="0.7" className="py-20 lg:py-28">
      <Container>
        <div data-reveal="fade" className="group/panel grid gap-4 rounded-[2rem] bg-night-900/70 p-4 ring-1 ring-inset ring-mist-50/10 backdrop-blur-xl sm:p-5 lg:has-[.tg-card]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          {/* alone, the invitation reads across (title left, text and action right); beside the card it stacks */}
          <div className="flex flex-col justify-between gap-10 p-4 sm:p-6 lg:flex-row lg:items-end lg:p-10 lg:group-has-[.tg-card]/panel:flex-col lg:group-has-[.tg-card]/panel:items-stretch lg:group-has-[.tg-card]/panel:p-8">
            <SplitText as="h2" text={cta.panelTitle} locale={locale} className="section-display max-w-xl" />
            <div className="flex max-w-md flex-col items-start gap-8">
              <p className="text-pretty text-lg text-mist-200">{cta.panelText}</p>
              <Magnetic>
                <ButtonLink href="#calculator" variant="primary" size="lg" className="group gap-3 px-8">
                  {cta.start}
                  <ArrowRight aria-hidden strokeWidth={2.5} className="size-5 transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-1" />
                </ButtonLink>
              </Magnetic>
            </div>
          </div>
          <TelegramCard t={contact} live={live} />
        </div>
      </Container>
    </section>
  );
}
