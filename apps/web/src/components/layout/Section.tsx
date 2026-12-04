import clsx from "clsx";
import type { ReactNode } from "react";
import { SplitText } from "@/components/motion/SplitText";

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx("mx-auto max-w-6xl px-4 sm:px-6", className)}>{children}</div>;
}

export function Section({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={clsx("py-14 sm:py-20 lg:py-24", className)}>
      <Container>{children}</Container>
    </section>
  );
}

/** A page's title on the night ground, rising word by word. */
export function PageHeader({ title, intro, locale }: { title: string; intro?: string; locale: string }) {
  return (
    <header className="max-w-3xl">
      <SplitText as="h1" text={title} locale={locale} className="section-display" />
      {intro && (
        <p data-reveal="fade" className="mt-5 max-w-xl text-pretty text-lg text-mist-200">
          {intro}
        </p>
      )}
    </header>
  );
}
