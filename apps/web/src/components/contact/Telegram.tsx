"use client";

import { ArrowUpRight, Send } from "lucide-react";
import { useConfig } from "@/hooks/useConfig";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** The support username set in Admin (live mode only); null until loaded or when none is set. */
export function useTelegram(live: boolean): string | null {
  return useConfig(live).config?.support?.telegram ?? null;
}

const href = (name: string) => `https://t.me/${name}`;

/** The right half of the home panel: a person to ask, one tap away. Renders nothing without a username. */
export function TelegramCard({ t, live }: { t: Dictionary["contact"]; live: boolean }) {
  const name = useTelegram(live);
  if (!name) return null;
  return (
    <a
      href={href(name)}
      target="_blank"
      rel="noopener"
      className="tg-card fade-in group relative flex flex-col justify-between gap-8 rounded-[1.5rem] bg-mist-50/[0.04] p-6 ring-1 ring-inset ring-mist-50/10 transition-[transform,background-color,box-shadow] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:bg-mist-50/[0.07] hover:ring-mist-50/20 focus-visible:-translate-y-1 sm:p-8"
    >
      <span aria-hidden className="tg-plane inline-flex size-12 items-center justify-center rounded-full bg-[#2AABEE]/15 text-[#5FC3F2]">
        <Send className="size-5" strokeWidth={2} />
      </span>
      <span>
        <span className="block font-dusk-display text-2xl font-semibold tracking-[-0.02em] text-mist-50">{t.askTitle}</span>
        <span className="mt-2 block max-w-xs text-pretty text-mist-200">{t.askText}</span>
        <span className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <span translate="no" className="font-medium text-mist-100">@{name}</span>
          <span className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 font-semibold text-mist-50 ring-1 ring-inset ring-mist-200 transition-[background-color,color] duration-300 group-hover:bg-mist-50 group-hover:text-night-950">
            {t.open}
            <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </span>
      </span>
    </a>
  );
}

/** Footer column and order-page line share this link. */
export function TelegramLink({ live, className, children }: { live: boolean; className?: string; children: React.ReactNode }) {
  const name = useTelegram(live);
  if (!name) return null;
  return (
    <a href={href(name)} target="_blank" rel="noopener" className={className}>
      {children}
    </a>
  );
}

/** Footer column, rendered only when a username is set. */
export function FooterSupport({ live, title, label, linkClass }: { live: boolean; title: string; label: string; linkClass: string }) {
  const name = useTelegram(live);
  if (!name) return null;
  return (
    <nav aria-label={title} className="fade-in">
      <h2 className="font-dusk-sans text-sm font-medium text-mist-300">{title}</h2>
      <ul className="mt-3 flex flex-col">
        <li>
          <a href={href(name)} target="_blank" rel="noopener" className={linkClass}>
            {label}
          </a>
        </li>
      </ul>
    </nav>
  );
}
