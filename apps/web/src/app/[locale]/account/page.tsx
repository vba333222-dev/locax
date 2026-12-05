import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccountView } from "@/components/account/AccountView";
import { Container } from "@/components/layout/Section";
import { Mood } from "@/components/home/Mood";
import { PageTransition } from "@/components/motion/PageTransition";
import { Shader } from "@/components/motion/Shader";
import { SplitText } from "@/components/motion/SplitText";
import { getDictionary } from "@/i18n";
import { resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const t = getDictionary(await resolveLocale(params)).account;
  return { title: t.metaTitle, robots: { index: false } };
}

/** The customer's balance, history and orders. A static shell; the data is fetched for the signed-in customer. */
export default async function AccountPage({ params }: LocaleParams) {
  if (process.env.NEXT_PUBLIC_ACCOUNTS !== "1") notFound();
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  return (
    <PageTransition>
      <div
        data-surface="dark"
        className="relative isolate overflow-x-clip text-mist-50"
      >
        <Shader fixed />
        <Mood />
        <section
          data-glow="0.35"
          data-warm="0.5"
          className="pb-20 pt-12 sm:pt-20 lg:pt-24"
        >
          <Container>
            <div className="mx-auto max-w-5xl">
              <SplitText
                as="h1"
                text={dict.account.title}
                locale={locale}
                className="section-display"
                onLoad
              />
              <AccountView
                locale={locale}
                t={dict.account}
                f={dict.orderForm}
                statuses={dict.orderStatus.statuses}
              />
            </div>
          </Container>
        </section>
      </div>
    </PageTransition>
  );
}
