"use client";

import clsx from "clsx";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { WhenOpen } from "@/components/layout/OrderingStatus";
import { ButtonLink } from "@/components/ui/Button";
import { localeHref, switchLocalePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

// One page: the links are its sections, addressed by hash so they also work from the legal pages.
const sections = [
  { hash: "#route", key: "howItWorks" },
  { hash: "#exits", key: "locations" },
  { hash: "#faq", key: "faq" },
] as const;

function LanguageSwitch({ locale, pathname }: { locale: Locale; pathname: string }) {
  const item = (target: Locale, label: string, aria: string) => {
    const active = target === locale;
    return (
      <Link
        href={switchLocalePath(pathname, target)}
        hrefLang={target}
        lang={target}
        aria-label={aria}
        aria-current={active ? "true" : undefined}
        className={clsx("inline-flex size-11 items-center justify-center rounded-lg text-sm font-bold transition-colors", active ? "bg-almond-50 text-cypress-950" : "text-almond-200 hover:text-almond-50")}
      >
        {label}
      </Link>
    );
  };
  return (
    <div className="flex rounded-xl border-2 border-almond-50/40 p-0.5">
      {item("en", "EN", "English")}
      {item("ru", "RU", "Русский")}
      {item("zh", "中", "中文")}
      {item("ja", "日", "日本語")}
    </div>
  );
}

/** Asphalt header: logo, the page's sections, languages. A scroll-driven amber bar along its foot marks the distance travelled. */
export function Navbar({ locale, dict }: { locale: Locale; dict: Dictionary["nav"] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? localeHref(locale);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const home = localeHref(locale);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const trigger = openRef.current;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <header data-surface="dark" className="site-header sticky top-0 z-40 bg-cypress-950/95 text-almond-50 backdrop-blur-md">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
          <Link href={home} aria-label={dict.home}>
            <Logo surface="dark" />
          </Link>
          <ul className="hidden items-center gap-8 lg:flex">
            {sections.map((l) => (
              <li key={l.hash}>
                <a href={`${home}${l.hash}`} className="font-semibold text-almond-200 underline-offset-8 decoration-2 decoration-orange-500 transition-colors hover:text-almond-50 hover:underline">
                  {dict[l.key]}
                </a>
              </li>
            ))}
          </ul>
          <div className="hidden items-center gap-4 lg:flex">
            <LanguageSwitch locale={locale} pathname={pathname} />
            <ButtonLink href={`${home}#calculator`} variant="secondary">
              <WhenOpen open={dict.getStarted} closed={dict.tryCalculator} />
            </ButtonLink>
          </div>
          <button
            ref={openRef}
            type="button"
            className="inline-flex size-12 items-center justify-center rounded-xl lg:hidden"
            aria-label={dict.openMenu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
          >
            <Menu aria-hidden />
          </button>
        </nav>
        <span aria-hidden className="km-bar absolute inset-x-0 bottom-0 h-[3px] bg-orange-500" />
      </header>

      {/* outside the header: its backdrop blur would trap a fixed child inside 64px */}
      {open && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" data-surface="dark" className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-cypress-950 px-6 py-4 text-almond-50 lg:hidden">
          <div className="flex h-12 items-center justify-between">
            <Logo surface="dark" />
            <button ref={closeRef} type="button" aria-label={dict.closeMenu} className="inline-flex size-12 items-center justify-center rounded-xl" onClick={() => setOpen(false)}>
              <X aria-hidden />
            </button>
          </div>
          <ul className="mt-8 flex flex-col gap-3">
            {sections.map((l) => (
              <li key={l.hash}>
                <a href={`${home}${l.hash}`} onClick={() => setOpen(false)} className="sign block px-6 py-5 font-display text-3xl font-extrabold">
                  {dict[l.key]}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-5 pt-8 pb-6">
            <div className="self-start">
              <LanguageSwitch locale={locale} pathname={pathname} />
            </div>
            <ButtonLink href={`${home}#calculator`} variant="primary" size="lg" onClick={() => setOpen(false)}>
              <WhenOpen open={dict.getStarted} closed={dict.tryCalculator} />
            </ButtonLink>
          </div>
        </div>
      )}
    </>
  );
}
