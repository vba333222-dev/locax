import { loginAction } from "../actions";
import { btnCls, Field, Flash, inputCls, Panel } from "../_ui";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const { err } = await searchParams;
  return (
    <div className="mx-auto max-w-md">
      <Panel title="Sign in">
        <Flash err={err} />
        <form action={loginAction} className="space-y-4">
          <Field label="Email"><input name="email" type="email" autoComplete="username" required className={inputCls} /></Field>
          <Field label="Password"><input name="password" type="password" autoComplete="current-password" required className={inputCls} /></Field>
          <Field label="Authenticator code" hint="6 digits. Required for owners and operators."><input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" className={inputCls} /></Field>
          <button className={btnCls + " w-full"}>Sign in</button>
        </form>
      </Panel>
    </div>
  );
}
