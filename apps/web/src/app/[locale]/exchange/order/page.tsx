import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, Section } from "@/components/layout/Section";
import { PageTransition } from "@/components/motion/PageTransition";
import { OrderForm } from "@/components/order/OrderForm";
import { getDictionary } from "@/i18n";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const d = getDictionary(locale).orderForm;
  return pageMetadata(locale, "/exchange/order", d.title, d.intro, { noindex: true });
}

export default async function OrderFormPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  return (
    <PageTransition>
    <Section className="pt-10 sm:pt-14">
      <PageHeader title={dict.orderForm.title} intro={dict.orderForm.intro} />
      <div className="mt-10">
        <Suspense fallback={null}>
          <OrderForm locale={locale} dict={dict} />
        </Suspense>
      </div>
    </Section>
    </PageTransition>
  );
}
