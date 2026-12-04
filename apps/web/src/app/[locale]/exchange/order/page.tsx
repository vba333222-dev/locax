import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, Section } from "@/components/layout/Section";
import { Mood } from "@/components/home/Mood";
import { PageTransition } from "@/components/motion/PageTransition";
import { Shader } from "@/components/motion/Shader";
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
    <div data-surface="dark" data-glow="0.3" data-warm="0.35" className="relative isolate min-h-[80svh] overflow-x-clip text-mist-50">
    <Shader fixed />
    <Mood />
    <Section className="pt-10 sm:pt-16">
      <PageHeader title={dict.orderForm.title} intro={dict.orderForm.intro} locale={locale} />
      <div className="mt-10 lg:mt-14">
        <Suspense fallback={null}>
          <OrderForm locale={locale} dict={{ calc: dict.calc, locations: dict.locations, orderForm: dict.orderForm }} />
        </Suspense>
      </div>
    </Section>
    </div>
    </PageTransition>
  );
}
