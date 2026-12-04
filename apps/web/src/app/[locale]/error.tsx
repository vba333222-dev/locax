"use client";

import { usePathname } from "next/navigation";
import { StatusScreen } from "@/components/layout/StatusScreen";
import { Button, ButtonLink } from "@/components/ui/Button";
import { defaultLocale, isLocale, localeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n";

export default function LocaleError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const seg = (usePathname() ?? "").split("/")[1] ?? "";
  const locale = isLocale(seg) ? seg : defaultLocale;
  const s = getDictionary(locale).states;
  return (
    <StatusScreen title={s.errorTitle} text={s.errorText}>
      <Button variant="primary" onClick={reset} className="px-8">
        {s.retry}
      </Button>
      <ButtonLink href={localeHref(locale)} variant="ghost" className="px-6">
        {s.backHome}
      </ButtonLink>
    </StatusScreen>
  );
}
