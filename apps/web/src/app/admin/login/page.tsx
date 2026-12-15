import { Logo } from "@/components/brand/Logo";
import { loginAction } from "../actions";
import { btnCls, Field, Flash, inputCls } from "../_ui";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ err?: string; msg?: string }> }) {
  const { err, msg } = await searchParams;
  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 flex flex-col items-center text-center">
        <Logo variant="icon" className="size-12" />
        <h1 className="mt-5 font-dusk-display text-3xl font-semibold tracking-[-0.03em]">Sign in</h1>
        <p className="mt-1.5 text-sm text-mist-300">LocaX admin. Staff only.</p>
      </div>
      <div className="rounded-[1.75rem] bg-night-900 p-6 ring-1 ring-inset ring-mist-50/10">
        <Flash err={err} msg={msg} />
        <form action={loginAction} className="space-y-4">
          <Field label="Email"><input name="email" type="email" autoComplete="username" spellCheck={false} required className={inputCls} /></Field>
          <Field label="Password"><input name="password" type="password" autoComplete="current-password" required className={inputCls} /></Field>
          <Field label="Authenticator code" hint="6 digits. Required for owners and operators."><input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} className={`${inputCls} font-mono tracking-[0.3em]`} /></Field>
          <button className={`${btnCls} w-full`}>Sign in</button>
        </form>
      </div>
    </div>
  );
}
