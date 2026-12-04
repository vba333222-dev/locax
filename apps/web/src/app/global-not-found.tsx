import { LanguageLinks, StatusScreen } from "@/components/layout/StatusScreen";
import { fontClass } from "@/lib/fonts";
import "./globals.css";

/** 404 for URLs outside any locale. Locale pages use the same copy from the dictionaries. */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${fontClass} bg-night-950`}>
      <body data-surface="dark" className="font-dusk-sans">
        <main>
          <StatusScreen code="404" title="Page not found" text="The page you are looking for does not exist or has moved.">
            <LanguageLinks />
          </StatusScreen>
        </main>
      </body>
    </html>
  );
}
