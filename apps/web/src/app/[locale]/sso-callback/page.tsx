import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SsoCallback } from "@/components/account/SsoCallback";
import { Container } from "@/components/layout/Section";
import { getDictionary } from "@/i18n";
import { resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const t = getDictionary(await resolveLocale(params)).signIn;
  return { title: t.metaTitle, robots: { index: false } };
}

/** Where Google and Apple send the customer back to. Exists only when customer accounts are configured. */
export default async function SsoCallbackPage({ params }: LocaleParams) {
  if (process.env.NEXT_PUBLIC_ACCOUNTS !== "1") notFound();
  const locale = await resolveLocale(params);
  const t = getDictionary(locale).signIn;
  return (
    <section className="py-24 sm:py-32">
      <Container>
        <h1 className="sr-only">{t.title}</h1>
        <Suspense>
          <SsoCallback locale={locale} text={t.finishing} />
        </Suspense>
      </Container>
    </section>
  );
}
