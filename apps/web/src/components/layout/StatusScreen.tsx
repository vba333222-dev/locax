import type { ReactNode } from "react";
import { Shader } from "@/components/motion/Shader";

/** 404 and error screens: the dusk current behind one large mark, one sentence and the ways out. */
export function StatusScreen({ code, title, text, children }: { code?: string; title: string; text: string; children: ReactNode }) {
  return (
    <section data-surface="dark" className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-clip bg-night-950 py-20 text-mist-50">
      <Shader />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(7_9_12/0.35),var(--color-night-950)_75%)]" />
      <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center px-6 text-center">
        {code && (
          <p aria-hidden className="status-code font-dusk-display text-[clamp(7rem,28vw,15rem)] font-semibold leading-[0.8] tracking-[-0.07em] tabular-nums text-ember-500">
            {code}
          </p>
        )}
        <h1 className="mt-8 text-balance font-dusk-display text-[clamp(2rem,5vw,3.25rem)] font-semibold leading-tight tracking-[-0.03em]">{title}</h1>
        <p className="mt-4 max-w-md text-pretty text-lg text-mist-200">{text}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">{children}</div>
      </div>
    </section>
  );
}

/** Language links for the 404s, which cannot know the visitor's locale. */
export function LanguageLinks() {
  return [
    ["en", "English"],
    ["ru", "Русский"],
    ["zh", "中文"],
    ["ja", "日本語"],
  ].map(([l, name]) => (
    <a key={l} href={`/${l}`} lang={l} className="inline-flex min-h-12 items-center rounded-full px-6 font-medium text-mist-50 ring-1 ring-inset ring-mist-200 transition-colors duration-200 hover:bg-mist-50 hover:text-night-950">
      {name}
    </a>
  ));
}
