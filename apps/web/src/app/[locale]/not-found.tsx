import { Container } from "@/components/layout/Section";

/** Shown when notFound() is called inside a locale. English with language links because the locale param is not available here. */
export default function LocaleNotFound() {
  return (
    <div data-surface="dark" className="bg-cypress-950 py-16 sm:py-24"><Container><div className="sign sign-sweep mx-auto flex max-w-2xl flex-col items-center p-8 text-center sm:p-12">
      <span aria-hidden className="sign-tab text-orange-500">404</span>
      <h1 className="mt-6 font-display text-4xl font-black">Page not found</h1>
      <p className="mt-3 text-lg text-almond-200">The page you are looking for does not exist or has moved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
            {[["en", "English"], ["ru", "Русский"], ["zh", "中文"], ["ja", "日本語"]].map(([l, name]) => (
              <a key={l} href={`/${l}`} lang={l} className="inline-flex min-h-12 items-center rounded-[var(--radius-control)] border-[3px] border-almond-50 px-5 font-bold hover:bg-almond-50 hover:text-cypress-900">{name}</a>
            ))}
      </div>
    </div></Container></div>
  );
}
