"use client";

import * as m from "motion/react-m";
import clsx from "clsx";
import { ArrowRight, Menu, X } from "lucide-react";
import { useMotionValueEvent, useScroll, useSpring } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { WhenOpen } from "@/components/layout/OrderingStatus";
import { Magnetic } from "@/components/motion/Magnetic";
import { spring } from "@/components/motion/tokens";
import { localeHref, switchLocalePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import dynamic from "next/dynamic";

// customer accounts are decided at build time; without them Clerk is never loaded or called
const ACCOUNTS = process.env.NEXT_PUBLIC_ACCOUNTS === "1";
const AccountChip = ACCOUNTS ? dynamic(() => import("@/components/account/AccountChip").then((x) => x.AccountChip), { ssr: false, loading: () => <span aria-hidden className="h-10 w-20" /> }) : () => null;

// Home sections by hash (so they also work from other pages) and the two companion pages by route.
const links = [
  { href: "#route", key: "howItWorks" },
  { href: "/guide", key: "guide" },
  { href: "/track", key: "track" },
  { href: "#faq", key: "faq" },
] as const;
const sections = links.filter((l) => l.href.startsWith("#"));
const linkHref = (home: string, locale: Locale, href: string) => (href.startsWith("#") ? `${home}${href}` : localeHref(locale, href));

/** Hash links stay plain anchors (smooth scroll handles them); routes use Link, so the page transition runs. */
function NavLink({ href, ...rest }: React.ComponentProps<"a"> & { href: string }) {
  return href.includes("#") ? <a href={href} {...rest} /> : <Link href={href} {...rest} />;
}

const languages = [
  { id: "en", label: "EN", name: "English" },
  { id: "ru", label: "RU", name: "RU Русский" },
  { id: "zh", label: "中", name: "中文" },
  { id: "ja", label: "日", name: "日本語" },
] as const satisfies ReadonlyArray<{ id: Locale; label: string; name: string }>;

function LanguageSwitch({ locale, pathname, group }: { locale: Locale; pathname: string; group: string }) {
  return (
    <div className="flex rounded-full bg-mist-50/[0.06] p-1">
      {languages.map((l) => {
        const active = l.id === locale;
        return (
          <Link
            key={l.id}
            href={switchLocalePath(pathname, l.id)}
            hrefLang={l.id}
            lang={l.id}
            aria-label={l.name}
            aria-current={active ? "true" : undefined}
            className={clsx("press relative inline-flex size-10 items-center justify-center rounded-full text-sm font-semibold transition-[color,transform] duration-200", active ? "text-night-950" : "text-mist-200 hover:text-mist-50")}
          >
            {active && <m.span layoutId={`lang-${group}`} transition={spring} className="absolute inset-0 rounded-full bg-mist-50" />}
            <span className="relative">{l.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

/** The section under the middle of the viewport, for the nav's active pill. Null on pages without those sections. */
function useActiveSection(pathname: string) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const els = sections.map((s) => document.querySelector(s.href)).filter((e): e is Element => e !== null);
    if (els.length === 0) return setActive(null);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
        // above the first section (the hero) nothing is active; checked on every change, so a jump to the top clears it too
        if (els[0]!.getBoundingClientRect().top > innerHeight / 2) setActive(null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
  return active;
}

function CtaLink({ href, onClick, className, children }: { href: string; onClick?: () => void; className?: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={clsx(
        "group inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ember-500 px-5 font-semibold text-night-950 transition-colors duration-200 hover:bg-ember-600 active:scale-[0.98]",
        className,
      )}
    >
      {children}
      <ArrowRight aria-hidden strokeWidth={2.5} className="size-4 transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5" />
    </Link>
  );
}

/**
 * The header: a solid night bar at the top of the page that lifts into a floating glass pill once you scroll.
 * It slides away while you read downwards and returns on the first scroll up (or as soon as focus moves into it).
 */
export function Navbar({ locale, dict }: { locale: Locale; dict: Dictionary["nav"] }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname() ?? localeHref(locale);
  const active = useActiveSection(pathname);
  // a companion page lights its own link; on home the section under the middle of the screen does
  const current = links.find((l) => !l.href.startsWith("#") && pathname === localeHref(locale, l.href))?.href ?? active;
  const closeRef = useRef<HTMLButtonElement>(null);
  const home = localeHref(locale);

  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });
  useMotionValueEvent(scrollY, "change", (y) => {
    const delta = y - (scrollY.getPrevious() ?? y);
    setScrolled(y > 24);
    if (Math.abs(delta) > 6) setHidden(delta > 0 && y > 480);
  });

  // The mobile menu is a native popover: it opens, closes on Escape or a tap outside, and returns focus to the
  // button even before hydration, so a first tap on a slow phone is never lost. React only mirrors its state.
  const menuRef = useRef<HTMLDivElement>(null);
  const closeMenu = () => menuRef.current?.hidePopover?.();
  useEffect(() => closeMenu(), [pathname]);
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const onToggle = (e: Event) => {
      const isOpen = (e as ToggleEvent).newState === "open";
      setOpen(isOpen);
      if (isOpen) closeRef.current?.focus();
    };
    menu.addEventListener("toggle", onToggle);
    return () => menu.removeEventListener("toggle", onToggle);
  }, []);

  return (
    <>
      <header
        data-surface="dark"
        data-scrolled={scrolled || undefined}
        data-overlay={pathname === home || undefined}
        data-hidden={(hidden && !open) || undefined}
        style={{ viewTransitionName: "site-header" }}
        className="site-nav sticky top-0 z-40 font-dusk-sans text-mist-50"
      >
        <div aria-hidden className="nav-solid absolute inset-0 bg-night-950" />
        <div className="relative mx-auto max-w-6xl px-2 pt-2 sm:px-4">
          <nav aria-label="Main" className="relative flex h-14 items-center justify-between gap-4 rounded-full pl-3 pr-2 sm:pl-4">
            <span aria-hidden className="nav-glass absolute inset-0 rounded-full" />
            <Link href={home} aria-label={dict.home} className="logo-link relative rounded-full">
              <Logo />
            </Link>

            <ul className="relative hidden items-center gap-1 lg:flex">
              {links.map((l) => {
                const on = current === l.href;
                return (
                <li key={l.href}>
                  <NavLink
                    href={linkHref(home, locale, l.href)}
                    aria-current={on ? (l.href.startsWith("#") ? "location" : "page") : undefined}
                    className={clsx("relative inline-flex h-10 items-center rounded-full px-4 text-[0.9375rem] font-medium transition-colors duration-200", on ? "text-mist-50" : "text-mist-200 hover:text-mist-50")}
                  >
                    {on && <m.span layoutId="nav-active" transition={spring} className="absolute inset-0 rounded-full bg-mist-50/10" />}
                    <span className="relative">{dict[l.key]}</span>
                  </NavLink>
                </li>
                );
              })}
            </ul>

            <div className="relative hidden items-center gap-3 lg:flex">
              {ACCOUNTS && <AccountChip locale={locale} labels={dict} />}
              <LanguageSwitch locale={locale} pathname={pathname} group="bar" />
              <Magnetic>
                <CtaLink href={`${home}#calculator`} className="text-[0.9375rem]">
                  <WhenOpen open={dict.getStarted} closed={dict.tryCalculator} />
                </CtaLink>
              </Magnetic>
            </div>

            <button
              type="button"
              popoverTarget="mobile-menu"
              className="relative inline-flex size-11 items-center justify-center rounded-full bg-mist-50/[0.08] transition-colors duration-200 hover:bg-mist-50/15 lg:hidden"
              aria-label={dict.openMenu}
              aria-controls="mobile-menu"
            >
              <Menu aria-hidden className="size-5" />
            </button>

            <m.span aria-hidden style={{ scaleX: progress }} className="nav-progress absolute inset-x-6 bottom-0 h-px origin-left bg-ember-500" />
          </nav>
        </div>
      </header>

      {/* outside the header: its backdrop blur would trap a fixed child inside the bar. Wipe and stagger: .mobile-menu in globals.css */}
      <div ref={menuRef} id="mobile-menu" popover="auto" role="dialog" aria-label={dict.menu} data-surface="dark" className="mobile-menu inset-0 m-0 size-full max-h-none max-w-none flex-col overflow-y-auto overscroll-contain bg-night-950 px-4 pb-6 pt-2 font-dusk-sans text-mist-50">
        <div className="flex h-14 items-center justify-between pl-1">
          <Logo />
          <button ref={closeRef} type="button" popoverTarget="mobile-menu" popoverTargetAction="hide" aria-label={dict.closeMenu} className="inline-flex size-11 items-center justify-center rounded-full bg-mist-50/[0.08]">
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <ul className="mt-10 flex flex-col">
          {links.map((l, i) => (
            <li key={l.href} className="overflow-clip border-b border-mist-50/10">
              <NavLink
                href={linkHref(home, locale, l.href)}
                onClick={closeMenu}
                style={{ "--i": i } as React.CSSProperties}
                className="menu-link flex min-h-20 items-baseline gap-4 py-4 font-dusk-display text-[2.5rem] font-semibold leading-none tracking-[-0.03em]"
              >
                <span aria-hidden className="w-8 shrink-0 font-dusk-sans text-sm font-medium tabular-nums tracking-normal text-mist-300">0{i + 1}</span>
                {dict[l.key]}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="menu-foot mt-auto flex flex-col gap-5 pt-10">
          <div className="self-start">
            <LanguageSwitch locale={locale} pathname={pathname} group="sheet" />
          </div>
          {ACCOUNTS && <AccountChip locale={locale} labels={dict} onNavigate={closeMenu} large />}
          <CtaLink href={`${home}#calculator`} onClick={closeMenu} className="min-h-14 text-lg">
            <WhenOpen open={dict.getStarted} closed={dict.tryCalculator} />
          </CtaLink>
        </div>
      </div>
    </>
  );
}
