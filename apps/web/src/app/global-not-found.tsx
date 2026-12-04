import { fontClass } from "@/lib/fonts";
import "./globals.css";

/** 404 for URLs outside any locale. Locale pages use the same copy from the dictionaries. */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontClass}>
      <body>
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-6 py-16">
          <p className="font-display text-7xl font-bold text-orange-700">404</p>
          <h1 className="mt-4 font-display text-4xl font-bold">Page not found</h1>
          <p className="mt-3 text-lg text-ink-muted">The page you are looking for does not exist or has moved.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {[["en", "English"], ["ru", "Русский"], ["zh", "中文"], ["ja", "日本語"]].map(([l, name]) => (
              <a key={l} href={`/${l}`} lang={l} className="inline-flex min-h-12 items-center rounded-[var(--radius-control)] border-2 border-cypress-900 px-5 font-semibold">{name}</a>
            ))}
          </div>
        </main>
      </body>
    </html>
  );
}
