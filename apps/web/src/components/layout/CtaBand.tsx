import clsx from "clsx";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/Section";
import { Magnetic } from "@/components/motion/Magnetic";
import { SplitText } from "@/components/motion/SplitText";
import { ButtonLink } from "@/components/ui/Button";

type Props = {
  locale: string;
  title: string;
  text: string;
  primary: { href: string; label: ReactNode };
  secondary?: { href: string; label: string };
  size?: "lg" | "sm";
};

/**
 * The end of every public page: one line, one primary way on, an optional quieter second.
 * On pages with the current it brightens the shader (data-glow); elsewhere its own ember glow stands in.
 */
export function CtaBand({ locale, title, text, primary, secondary, size = "lg" }: Props) {
  return (
    <section data-glow="1" data-warm="0.75" className={clsx("cta-band relative isolate overflow-clip", size === "lg" ? "py-32 lg:py-48" : "py-20 lg:py-28")}>
      <div aria-hidden className="cta-band-glow pointer-events-none absolute inset-0 -z-10" />
      <Container className="relative flex flex-col items-center text-center">
        <SplitText as="h2" text={title} locale={locale} className={clsx(size === "lg" ? "cta-display max-w-4xl" : "section-display max-w-3xl")} />
        <p data-reveal="fade" className="mt-6 max-w-xl text-pretty text-lg text-mist-100 sm:text-xl">
          {text}
        </p>
        <div data-reveal="fade" style={{ "--i": 1 } as React.CSSProperties} className="mt-10 flex flex-col items-center gap-5">
          <Magnetic>
            <ButtonLink href={primary.href} variant="primary" size="lg" className="px-10">
              {primary.label}
            </ButtonLink>
          </Magnetic>
          {secondary && (
            <Link href={secondary.href} className="draw-link inline-flex min-h-11 items-center font-medium text-mist-100 transition-colors duration-200 hover:text-mist-50">
              {secondary.label}
            </Link>
          )}
        </div>
      </Container>
    </section>
  );
}
