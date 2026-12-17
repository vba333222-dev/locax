type Env = Record<string, string | undefined>;

/** Customer accounts need the database, live rates and both Clerk keys. Without them the site runs exactly as before. */
export function accountsConfigured(env: Env): boolean {
  return !!env.DATABASE_URL && env.RATE_MODE === "live" && !!env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && !!env.CLERK_SECRET_KEY;
}

/** The Clerk frontend API origin encoded in a publishable key ("pk_live_" + base64("clerk.example.com$")), for the CSP. */
export function clerkOrigin(publishableKey: string | undefined): string | null {
  const m = publishableKey?.match(/^pk_(?:test|live)_([A-Za-z0-9+/=_-]+)$/);
  if (!m) return null;
  const host = Buffer.from(m[1]!, "base64").toString("utf8").replace(/\$$/, "");
  return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host) ? `https://${host}` : null;
}

const PROTECT = "https://*.protect.clerk.com";
const TURNSTILE = "https://challenges.cloudflare.com";

/** CSP sources Clerk needs (docs: "Configure Clerk Content-Security-Policy headers"); nothing when accounts are off. */
export function clerkCsp(origin: string | null): { script: string[]; connect: string[]; img: string[]; frame: string[] } {
  if (!origin) return { script: [], connect: [], img: [], frame: [] };
  // fraud protection runs on ports other than 443, hence ":*" for connections
  return { script: [origin, TURNSTILE, PROTECT], connect: [origin, `${PROTECT}:*`], img: [origin, "https://img.clerk.com"], frame: [TURNSTILE, PROTECT] };
}

/** Sign-in buttons to show besides the email code. A production Clerk instance needs our own credentials for each, or its button fails. */
export function signInProviders(list: string | undefined): ("google" | "apple")[] {
  const on = (list ?? "google,apple").split(",").map((s) => s.trim());
  return (["google", "apple"] as const).filter((p) => on.includes(p));
}
