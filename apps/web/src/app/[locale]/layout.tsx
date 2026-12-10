import { ClerkProvider } from "@clerk/nextjs";
import { OrderingStatusProvider } from "@/components/layout/OrderingStatus";
import { LiveSeedProvider } from "@/hooks/liveSeed";
import { liveSeed } from "@/lib/server/public-config";
import { getRateMode } from "@/lib/rate-server";
import type { Metadata, Viewport } from "next";
import { ContactButtons } from "@/components/contact/ContactButtons";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { locales } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { SITE_URL, resolveLocale, type LocaleParams } from "@/lib/page";
import { fontClass } from "@/lib/fonts";
import "../globals.css";

export const dynamicParams = false;
// The HTML carries the live config and rate (what search engines read), refreshed at most a minute late.
export const revalidate = 60;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: "LocaX", template: "%s | LocaX" },
    description: dict.meta.description,
    verification: { google: "5kVB3wvglah2n6CXqVRPYCAew92pWzFqpR38-zxAi_o" },
  };
}

export const viewport: Viewport = {
  themeColor: "#07090C",
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({ children, params }: LocaleParams & { children: React.ReactNode }) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  const seed = await liveSeed();
  return (
    <html lang={locale} className={`${fontClass} bg-night-950 text-mist-50`} suppressHydrationWarning>
      <head>
        {/* Runs before paint: reveal styles may only hide content once JS is known to be running (see globals.css). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body data-surface="dark" className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ember-500 focus:px-4 focus:py-2 focus:font-semibold focus:text-night-950"
        >
          {dict.nav.skip}
        </a>
        <Accounts>
          <LiveSeedProvider seed={seed}>
          <OrderingStatusProvider live={getRateMode() === "live"}>
            <MotionRoot>
              <Navbar locale={locale} dict={dict.nav} />
              <main id="main" className="grow">{children}</main>
              <Footer locale={locale} dict={dict} live={getRateMode() === "live"} />
              <ContactButtons live={getRateMode() === "live"} whatsappLabel={dict.contact.whatsapp} telegramLabel={dict.contact.telegramChat} />
            </MotionRoot>
          </OrderingStatusProvider>
          </LiveSeedProvider>
        </Accounts>
      </body>
    </html>
  );
}

/** Clerk only when customer accounts are configured (decided at build time). */
function Accounts({ children }: { children: React.ReactNode }) {
  return process.env.NEXT_PUBLIC_ACCOUNTS === "1" ? <ClerkProvider>{children}</ClerkProvider> : children;
}
