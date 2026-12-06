import Link from "next/link";
import { FooterSupport } from "@/components/contact/Telegram";
import { WhenOpen } from "@/components/layout/OrderingStatus";
import { localeHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** The end of the page: the promise, the legal links, the honest small print, and the name set large. No invented company details. */
export function Footer({ locale, dict, live }: { locale: Locale; dict: Dictionary; live: boolean }) {
  const f = dict.footer;
  const explore = [
    { href: "/guide", label: dict.nav.guide },
    { href: "/kuta", label: dict.area.kuta.nav },
    { href: "/denpasar", label: dict.area.denpasar.nav },
    { href: "/rate", label: dict.rate.nav },
    { href: "/cash-in-bali", label: dict.cash.nav },
    { href: "/track", label: dict.nav.track },
  ];
  const links = [
    { href: "/terms", label: f.terms },
    { href: "/privacy", label: f.privacy },
    { href: "/risk-disclosure", label: f.risk },
  ];
  return (
    <footer data-surface="dark" className="relative overflow-clip bg-night-950 font-dusk-sans text-mist-200">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-mist-50/15 to-transparent" />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 pt-20 sm:px-6 sm:grid-cols-2 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,0.7fr))] md:pt-28">
        <p data-reveal="fade" className="max-w-md sm:col-span-2 md:col-span-1 text-balance font-dusk-display text-3xl font-medium leading-[1.1] tracking-[-0.02em] text-mist-50 sm:text-4xl">
          {f.tagline}
        </p>
        <nav aria-label={f.explore} data-reveal="fade" style={{ "--i": 1 } as React.CSSProperties}>
          <h2 className="font-dusk-sans text-sm font-medium text-mist-300">{f.explore}</h2>
          <ul className="mt-3 flex flex-col">
            {explore.map((l) => (
              <li key={l.href}>
                <Link href={localeHref(locale, l.href)} className="draw-link inline-flex min-h-11 items-center text-lg font-medium text-mist-100 transition-colors duration-200 hover:text-mist-50">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <FooterSupport live={live} title={dict.contact.support} label={dict.contact.telegram} linkClass="draw-link inline-flex min-h-11 items-center text-lg font-medium text-mist-100 transition-colors duration-200 hover:text-mist-50" />
        <nav aria-label={f.legal} data-reveal="fade" style={{ "--i": 2 } as React.CSSProperties}>
          <h2 className="font-dusk-sans text-sm font-medium text-mist-300">{f.legal}</h2>
          <ul className="mt-3 flex flex-col">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={localeHref(locale, l.href)} className="draw-link inline-flex min-h-11 items-center text-lg font-medium text-mist-100 transition-colors duration-200 hover:text-mist-50">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 pt-14 text-sm text-mist-300 sm:px-6">
        <p className="max-w-2xl text-pretty">
          <WhenOpen open={f.disclaimerOpen} closed={f.disclaimer} />
        </p>
        <p>
          © {new Date().getFullYear()} {f.rights}
        </p>
      </div>

      {/* The name, set as large as the page allows and cropped by the page's edge. Decorative: the logo already names the site. */}
      <div aria-hidden translate="no" data-reveal="split" className="footer-mark mt-6 select-none px-2 text-center font-dusk-display font-bold leading-[0.78] tracking-[-0.06em] text-mist-50">
        {[..."LocaX"].map((ch, i) => (
          <span key={i} className="split-word">
            <span className={i === 4 ? "split-inner text-ember-500" : "split-inner"} style={{ "--i": i } as React.CSSProperties}>
              {ch}
            </span>
          </span>
        ))}
      </div>
    </footer>
  );
}
