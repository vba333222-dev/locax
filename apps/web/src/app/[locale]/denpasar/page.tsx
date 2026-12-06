import type { Metadata } from "next";
import { AreaPage, areaMetadata } from "@/components/area/AreaPage";
import { resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  return areaMetadata(await resolveLocale(params), "denpasar");
}

export default async function Page({ params }: LocaleParams) {
  return <AreaPage locale={await resolveLocale(params)} slug="denpasar" />;
}
