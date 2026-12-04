import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/layout/Section";
import { PageTransition } from "@/components/motion/PageTransition";
import { OrderStatus } from "@/components/order/OrderStatus";
import { getDictionary } from "@/i18n";
import { resolveLocale } from "@/lib/page";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
const REFERENCE = /^LX-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/;
type P = { params: Promise<{ locale: string; reference: string }> };

export const metadata: Metadata = { title: "Order", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function OrderPage({ params }: P) {
  const { reference, locale: raw } = await params;
  const locale = await resolveLocale(Promise.resolve({ locale: raw }));
  if (!REFERENCE.test(reference)) notFound();
  const dict = getDictionary(locale);
  return (
    <PageTransition>
    <Section className="pt-10 sm:pt-14">
      <PageHeader title={dict.orderStatus.title} />
      <div className="mt-10">
        <OrderStatus reference={reference} locale={locale} dict={dict} />
      </div>
    </Section>
    </PageTransition>
  );
}
