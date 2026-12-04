import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/layout/Section";
import { Mood } from "@/components/home/Mood";
import { PageTransition } from "@/components/motion/PageTransition";
import { Shader } from "@/components/motion/Shader";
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
    <div data-surface="dark" data-glow="0.3" data-warm="0.35" className="relative isolate min-h-[80svh] overflow-x-clip text-mist-50">
    <Shader fixed />
    <Mood />
    <Section className="pt-10 sm:pt-16">
      <PageHeader title={dict.orderStatus.title} locale={locale} />
      <div className="mt-10 lg:mt-14">
        <OrderStatus reference={reference} locale={locale} dict={{ calc: dict.calc, orderStatus: dict.orderStatus, track: dict.track, contact: dict.contact }} />
      </div>
    </Section>
    </div>
    </PageTransition>
  );
}
