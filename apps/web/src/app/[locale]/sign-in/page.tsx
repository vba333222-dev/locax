import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SignInForm } from "@/components/account/SignInForm";
import { Container } from "@/components/layout/Section";
import { Mood } from "@/components/home/Mood";
import { PageTransition } from "@/components/motion/PageTransition";
import { Shader } from "@/components/motion/Shader";
import { SplitText } from "@/components/motion/SplitText";
import { getDictionary } from "@/i18n";
import { resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const t = getDictionary(await resolveLocale(params)).signIn;
  return { title: t.metaTitle, robots: { index: false } };
}

/** Email code sign-in. Exists only when customer accounts are configured. */
export default async function SignInPage({ params }: LocaleParams) {
  if (process.env.NEXT_PUBLIC_ACCOUNTS !== "1") notFound();
  const locale = await resolveLocale(params);
  const t = getDictionary(locale).signIn;
  return (
    <PageTransition>
      <div data-surface="dark" className="relative isolate overflow-x-clip text-mist-50">
        <Shader fixed />
        <Mood />
        <section data-glow="0.45" data-warm="0.5" className="pb-20 pt-12 sm:pt-20 lg:pt-28">
          <Container className="grid gap-10 lg:grid-cols-[1fr_minmax(0,28rem)] lg:items-start">
            <div>
              <SplitText as="h1" text={t.title} locale={locale} className="section-display max-w-xl" onLoad />
              <p data-reveal="fade-load" className="mt-6 max-w-md text-pretty text-lg text-mist-200">
                {t.intro}
              </p>
            </div>
            <Suspense>
              <SignInForm locale={locale} t={t} />
            </Suspense>
          </Container>
        </section>
      </div>
    </PageTransition>
  );
}
