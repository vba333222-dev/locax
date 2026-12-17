"use client";

import { useAuth, useSignIn, useSignUp } from "@clerk/nextjs";
import { LoaderCircle, Mail } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { fmt } from "@/i18n";
import { localeHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { signInProviders } from "@/lib/accounts";
import { clerkCode } from "./clerk-error";
import { CodeStrip } from "./CodeStrip";
import { AppleMark, GoogleMark } from "./ProviderIcons";
import { safeRedirect } from "./ledger";

type T = Dictionary["signIn"];
const RESEND_S = 30;
// read at build time, like the Clerk keys
const PROVIDERS = signInProviders(process.env.NEXT_PUBLIC_SIGN_IN_PROVIDERS);

/** Clerk error -> one of our plain messages. */
function message(err: unknown, t: T): string {
  const code = clerkCode(err);
  if (code === "form_code_incorrect" || code === "form_param_format_invalid") return t.errors.code;
  if (code === "verification_expired") return t.errors.expired;
  if (code === "too_many_requests" || (err as { status?: number } | null)?.status === 429) return t.errors.tooMany;
  if (code === "form_identifier_invalid" || code === "form_param_format_invalid_email_address") return t.errors.email;
  // unexpected: keep the code in the console so support can tell what Clerk said (never the email or the code typed)
  console.warn("sign-in:", code ?? "unknown error");
  return t.errors.generic;
}

/**
 * Email -> 6-digit code. One screen signs in or signs up (Clerk "signUpIfMissing"), so it never reveals whether an email has an account.
 */
export function SignInForm({ locale, t }: { locale: Locale; t: T }) {
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const target = safeRedirect(useSearchParams().get("redirect"), locale);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState<false | "email" | "provider">(false);
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSignedIn) router.replace(target);
  }, [isSignedIn, router, target]);

  // Clerk keeps an unfinished attempt in the browser. Once that one has expired, or was for an email code, its sso() returns without
  // going anywhere and without an error, so the email step always starts from a clean one.
  useEffect(() => {
    if (step === "email" && !busy && signIn.id) void signIn.reset();
  }, [step, busy, signIn]);

  // Back from Google can restore this page exactly as it was left: waiting
  useEffect(() => {
    const restored = (e: PageTransitionEvent) => e.persisted && setBusy(false);
    addEventListener("pageshow", restored);
    return () => removeEventListener("pageshow", restored);
  }, []);

  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  const go = (url: string) => (url.startsWith("http") ? window.location.assign(url) : router.replace(url));
  const finalize = (flow: typeof signIn | typeof signUp) => flow.finalize({ navigate: ({ decorateUrl }) => go(decorateUrl(target)) });

  // Google / Apple: Clerk sends the browser to the provider and back to our callback page, which finishes sign-in or sign-up
  async function withProvider(strategy: "oauth_google" | "oauth_apple") {
    setBusy("provider");
    setError(null);
    const { error: err } = await signIn.sso({ strategy, redirectUrl: target, redirectCallbackUrl: `${localeHref(locale, "/sso-callback")}?redirect=${encodeURIComponent(target)}` });
    if (err) {
      setBusy(false);
      setError(message(err, t));
    }
  }

  async function sendCode(e?: FormEvent) {
    e?.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError(t.errors.email);
    setBusy("email");
    setError(null);
    const created = await signIn.create({ identifier: email.trim(), signUpIfMissing: true });
    const sent = created.error ? created : await signIn.emailCode.sendCode();
    setBusy(false);
    if (sent.error) return setError(message(sent.error, t));
    setStep("code");
    setCode("");
    setWait(RESEND_S);
    requestAnimationFrame(() => codeRef.current?.focus());
  }

  async function verify(value: string) {
    if (busy) return;
    if (!/^\d{6}$/.test(value)) return setError(t.errors.code);
    setBusy("email");
    setError(null);
    const { error: err } = await signIn.emailCode.verifyCode({ code: value });
    if (clerkCode(err) === "sign_up_if_missing_transfer") {
      // a new email: the verified address moves to a sign-up, which completes without further fields
      const up = await signUp.create({ transfer: true });
      if (!up.error && signUp.status === "complete") return void (await finalize(signUp));
      setBusy(false);
      if (!up.error) console.warn("sign-up:", signUp.status, signUp.missingFields);
      return setError(message(up.error ?? { code: `sign_up_${signUp.status}` }, t));
    }
    if (!err && signIn.status === "complete") return void (await finalize(signIn));
    setBusy(false);
    if (!err) console.warn("sign-in status:", signIn.status);
    setError(message(err ?? { code: `sign_in_${signIn.status}` }, t));
  }

  return (
    <Card className="mx-auto w-full max-w-md p-6 sm:p-8">
      {step === "email" ? (
        <div className="grid gap-5">
          {PROVIDERS.length > 0 && (
            <>
          <div className="grid gap-2.5">
            {PROVIDERS.includes("google") && (
            <button type="button" onClick={() => void withProvider("oauth_google")} disabled={!!busy} className="press inline-flex min-h-13 items-center justify-center gap-3 rounded-full bg-mist-50 px-6 font-semibold text-night-950 transition-[background-color,transform] duration-200 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60">
              {busy === "provider" ? <LoaderCircle aria-hidden className="size-5 animate-spin" /> : <GoogleMark />} {t.google}
            </button>
            )}
            {PROVIDERS.includes("apple") && (
            <button type="button" onClick={() => void withProvider("oauth_apple")} disabled={!!busy} className="press inline-flex min-h-13 items-center justify-center gap-3 rounded-full bg-black px-6 font-semibold text-white ring-1 ring-inset ring-mist-50/20 transition-[background-color,transform] duration-200 hover:bg-night-800 disabled:cursor-not-allowed disabled:opacity-60">
              <AppleMark /> {t.apple}
            </button>
            )}
          </div>
          <p className="flex items-center gap-3 text-sm text-mist-300" aria-hidden>
            <span className="h-px flex-1 bg-mist-50/10" /> {t.or} <span className="h-px flex-1 bg-mist-50/10" />
          </p>
            </>
          )}
        <form onSubmit={sendCode} noValidate className="grid gap-5">
          <Input label={t.email} name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} autoCapitalize="off" required value={email} onChange={(e) => setEmail(e.target.value)} error={error ?? undefined} />
          <Button type="submit" variant="primary" size="lg" disabled={!!busy} aria-busy={busy === "email"}>
            {busy === "email" ? <LoaderCircle aria-hidden className="size-5 animate-spin" /> : <Mail aria-hidden className="size-5" />}
            {busy === "email" ? t.sending : t.send}
          </Button>
        </form>
        </div>
      ) : (
        <form onSubmit={(e) => (e.preventDefault(), void verify(code))} noValidate className="grid gap-5">
          <div>
            <h2 className="font-dusk-display text-2xl font-semibold tracking-tight text-mist-50">{t.codeTitle}</h2>
            <p className="mt-2 text-pretty text-mist-200">{fmt(t.codeIntro, { email: email.trim() })}</p>
          </div>
          <CodeStrip
            id="code"
            label={t.code}
            inputRef={codeRef}
            value={code}
            onChange={(v) => {
              setCode(v);
              setError(null);
              if (v.length === 6) void verify(v);
            }}
            error={error ?? undefined}
          />
          <Button type="submit" variant="primary" size="lg" disabled={!!busy} aria-busy={!!busy}>
            {busy && <LoaderCircle aria-hidden className="size-5 animate-spin" />}
            {busy ? t.verifying : t.verify}
          </Button>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <button type="button" onClick={() => (setStep("email"), setError(null))} className="min-h-11 font-medium text-mist-200 underline-offset-4 hover:text-mist-50 hover:underline">
              {t.otherEmail}
            </button>
            <button type="button" onClick={() => void sendCode()} disabled={wait > 0 || !!busy} className="min-h-11 font-medium text-ember-300 underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-mist-300 disabled:no-underline">
              <span aria-live="polite">{wait > 0 ? fmt(t.resendIn, { s: String(wait) }) : t.resend}</span>
            </button>
          </div>
        </form>
      )}
    </Card>
  );
}
