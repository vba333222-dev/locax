import { LanguageLinks, StatusScreen } from "@/components/layout/StatusScreen";

/** Shown when notFound() is called inside a locale. English with language links because the locale param is not available here. */
export default function LocaleNotFound() {
  return (
    <StatusScreen code="404" title="Page not found" text="The page you are looking for does not exist or has moved.">
      <LanguageLinks />
      <a href="/en/guide" className="draw-link inline-flex min-h-12 items-center px-2 font-medium text-ember-300">
        New to USDT? Read the guide
      </a>
    </StatusScreen>
  );
}
