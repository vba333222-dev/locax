import { LanguageLinks, StatusScreen } from "@/components/layout/StatusScreen";

/** Shown when notFound() is called inside a locale. English with language links because the locale param is not available here. */
export default function LocaleNotFound() {
  return (
    <StatusScreen code="404" title="Page not found" text="The page you are looking for does not exist or has moved.">
      <LanguageLinks />
    </StatusScreen>
  );
}
