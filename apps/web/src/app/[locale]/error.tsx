"use client";

import { usePathname } from "next/navigation";
import { Container } from "@/components/layout/Section";
import { Button } from "@/components/ui/Button";
import { isLocale, defaultLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";

export default function LocaleError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const seg = (usePathname() ?? "").split("/")[1] ?? "";
  const s = getDictionary(isLocale(seg) ? seg : defaultLocale).states;
  return (
    <div data-surface="dark" className="bg-cypress-950 py-16 sm:py-24"><Container><div className="sign sign-sweep mx-auto flex max-w-2xl flex-col items-center p-8 text-center sm:p-12">
      <h1 className="mt-6 font-display text-4xl font-black">{s.errorTitle}</h1>
      <p className="mt-3 max-w-md text-lg text-almond-200">{s.errorText}</p>
      <Button variant="primary" className="mt-8" onClick={reset}>
        {s.retry}
      </Button>
    </div></Container></div>
  );
}
