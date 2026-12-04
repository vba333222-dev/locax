import clsx from "clsx";
import type { ReactNode } from "react";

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

export function PageHeader({ title, intro, split }: { title: string; intro?: string; split?: boolean }) {
  return (
    <header className="max-w-3xl">
      <h1 className={clsx("text-balance font-display text-4xl font-extrabold leading-[1.05] hyphens-auto break-words sm:text-6xl", split && "lg:text-4xl")}>{title}</h1>
      {intro && <p className="mt-4 text-lg text-ink-muted">{intro}</p>}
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
