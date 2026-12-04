"use client";

import clsx from "clsx";
import { ArrowRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { WhenOpen } from "@/components/layout/OrderingStatus";
import { Magnetic } from "@/components/motion/Magnetic";
import { ease, spring } from "@/components/motion/tokens";
import { localeHref, switchLocalePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

// One page: the links are its sections, addressed by hash so they also work from the legal pages.
const sections = [
  { hash: "#route", key: "howItWorks" },
  { hash: "#exits", key: "locations" },
  { hash: "#faq", key: "faq" },
] as const;

const languages = [
  { id: "en", label: "EN", name: "English" },
  { id: "ru", label: "RU", name: "Русский" },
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
            className={clsx("relative inline-flex size-10 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-200", active ? "text-night-950" : "text-mist-200 hover:text-mist-50")}
          >
            {active && <motion.span layoutId={`lang-${group}`} transition={spring} className="absolute inset-0 rounded-full bg-mist-50" />}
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
    const els = sections.map((s) => document.querySelector(s.hash)).filter((e): e is Element => e !== null);
    if (els.length === 0) return setActive(null);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
        // above the first section (the hero) nothing is active
        if (entries.some((e) => !e.isIntersecting && e.target === els[0] && e.boundingClientRect.top > 0)) setActive(null);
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
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const home = localeHref(locale);

  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });
  useMotionValueEvent(scrollY, "change", (y) => {
    const delta = y - (scrollY.getPrevious() ?? y);
    setScrolled(y > 24);
    if (Math.abs(delta) > 6) setHidden(delta > 0 && y > 480);
  });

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

  // the wipe grows from the menu button; reduced motion gets a plain fade
  const wipe = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { clipPath: "circle(0vmax at 92% 32px)" }, animate: { clipPath: "circle(150vmax at 92% 32px)" }, exit: { clipPath: "circle(0vmax at 92% 32px)" } };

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
              {sections.map((l) => (
                <li key={l.hash}>
                  <a
                    href={`${home}${l.hash}`}
                    aria-current={active === l.hash ? "location" : undefined}
                    className={clsx("relative inline-flex h-10 items-center rounded-full px-4 text-[0.9375rem] font-medium transition-colors duration-200", active === l.hash ? "text-mist-50" : "text-mist-200 hover:text-mist-50")}
                  >
                    {active === l.hash && <motion.span layoutId="nav-active" transition={spring} className="absolute inset-0 rounded-full bg-mist-50/10" />}
                    <span className="relative">{dict[l.key]}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="relative hidden items-center gap-3 lg:flex">
              <LanguageSwitch locale={locale} pathname={pathname} group="bar" />
              <Magnetic>
                <CtaLink href={`${home}#calculator`} className="text-[0.9375rem]">
                  <WhenOpen open={dict.getStarted} closed={dict.tryCalculator} />
                </CtaLink>
              </Magnetic>
            </div>

            <button
              ref={openRef}
              type="button"
              className="relative inline-flex size-11 items-center justify-center rounded-full bg-mist-50/[0.08] transition-colors duration-200 hover:bg-mist-50/15 lg:hidden"
              aria-label={dict.openMenu}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              <Menu aria-hidden className="size-5" />
            </button>

            <motion.span aria-hidden style={{ scaleX: progress }} className="nav-progress absolute inset-x-6 bottom-0 h-px origin-left bg-ember-500" />
          </nav>
        </div>
      </header>

      {/* outside the header: its backdrop blur would trap a fixed child inside the bar */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={dict.menu}
            data-surface="dark"
            {...wipe}
            transition={{ duration: 0.65, ease: ease.inOutQuart }}
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-night-950 font-dusk-sans px-4 pb-6 pt-2 text-mist-50 lg:hidden"
          >
            <div className="flex h-14 items-center justify-between pl-1">
              <Logo />
              <button ref={closeRef} type="button" aria-label={dict.closeMenu} className="inline-flex size-11 items-center justify-center rounded-full bg-mist-50/[0.08]" onClick={() => setOpen(false)}>
                <X aria-hidden className="size-5" />
              </button>
            </div>

            <ul className="mt-10 flex flex-col">
              {sections.map((l, i) => (
                <li key={l.hash} className="overflow-clip border-b border-mist-50/10">
                  <motion.a
                    href={`${home}${l.hash}`}
                    onClick={() => setOpen(false)}
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.7, ease: ease.outExpo, delay: 0.2 + i * 0.07 }}
                    className="flex min-h-20 items-baseline gap-4 py-4 font-dusk-display text-[2.5rem] font-semibold leading-none tracking-[-0.03em]"
                  >
                    <span aria-hidden className="w-8 shrink-0 font-dusk-sans text-sm font-medium tabular-nums tracking-normal text-mist-300">0{i + 1}</span>
                    {dict[l.key]}
                  </motion.a>
                </li>
              ))}
            </ul>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="mt-auto flex flex-col gap-5 pt-10"
            >
              <div className="self-start">
                <LanguageSwitch locale={locale} pathname={pathname} group="sheet" />
              </div>
              <CtaLink href={`${home}#calculator`} onClick={() => setOpen(false)} className="min-h-14 text-lg">
                <WhenOpen open={dict.getStarted} closed={dict.tryCalculator} />
              </CtaLink>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
