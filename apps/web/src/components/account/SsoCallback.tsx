"use client";

import { HandleSSOCallback } from "@clerk/nextjs";
import { useRouter, useSearchParams } from "next/navigation";
import { localeHref, type Locale } from "@/i18n/config";
import { safeRedirect } from "./ledger";

/** Back from Google or Apple: Clerk finishes the sign-in (or creates the account) and we continue where the customer was. */
export function SsoCallback({ locale, text }: { locale: Locale; text: string }) {
  const router = useRouter();
  const target = safeRedirect(useSearchParams().get("redirect"), locale);
  const go = (url: string) => (url.startsWith("http") ? window.location.assign(url) : router.replace(url));
  return (
    <>
      <p role="status" className="text-lg text-mist-200">{text}</p>
      <HandleSSOCallback
        navigateToApp={({ decorateUrl }) => go(decorateUrl(target))}
        // another step or missing details: back to our sign-in screen, which offers the email code
        navigateToSignIn={() => router.replace(localeHref(locale, "/sign-in"))}
        navigateToSignUp={() => router.replace(localeHref(locale, "/sign-in"))}
      />
    </>
  );
}
