import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { WhenOpen } from "@/components/layout/OrderingStatus";
import { localeHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** The end of the road. No invented company numbers, licences or addresses. */
export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const f = dict.footer;
  const link = "inline-flex min-h-12 items-center font-semibold text-almond-200 underline-offset-8 decoration-2 decoration-orange-500 hover:text-almond-50 hover:underline";
  return (
    <footer data-surface="dark" className="bg-cypress-950 text-almond-200">
      <div aria-hidden className="lane-center" />
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo surface="dark" />
          <p className="mt-4 max-w-xs text-almond-400">{f.tagline}</p>
        </div>
        <nav aria-label={f.legal}>
          <h2 className="mb-1 font-bold text-almond-50">{f.legal}</h2>
          <ul className="flex flex-col sm:flex-row sm:gap-8">
            <li><Link className={link} href={localeHref(locale, "/terms")}>{f.terms}</Link></li>
            <li><Link className={link} href={localeHref(locale, "/privacy")}>{f.privacy}</Link></li>
            <li><Link className={link} href={localeHref(locale, "/risk-disclosure")}>{f.risk}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 pb-10 text-sm text-almond-400 sm:px-6">
        <p><WhenOpen open={f.disclaimerOpen} closed={f.disclaimer} /></p>
        <p>© {new Date().getFullYear()} {f.rights}</p>
      </div>
    </footer>
  );
}
