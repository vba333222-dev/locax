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

export function H2({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="text-balance font-display text-3xl font-extrabold leading-tight sm:text-5xl">
      {children}
    </h2>
  );
}

/** Heading column beside the content from 1024px, so reading pages use the width without stretching the measure. */
export function Split({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
      <div className="lg:sticky lg:top-24">{aside}</div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
