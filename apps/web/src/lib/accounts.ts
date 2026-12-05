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
