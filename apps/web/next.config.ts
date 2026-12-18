import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";
import { accountsConfigured, clerkCsp, clerkOrigin } from "./src/lib/accounts";

// Dev-only allowance so impeccable live mode can load.
const __impeccableLiveDev = process.env.NODE_ENV === "development" ? " http://localhost:8400" : "";

// Customer accounts (Clerk) are baked in at build time like RATE_MODE; off, the CSP stays first-party only.
const accounts = accountsConfigured(process.env);
const clerk = clerkCsp(accounts ? clerkOrigin(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) : null);
const add = (list: string[]) => list.map((s) => ` ${s}`).join("");

const config: NextConfig = {
  env: { NEXT_PUBLIC_ACCOUNTS: accounts ? "1" : "" },
  // Lets the live-rate build (RATE_MODE=live) live next to the demo build for the full-stack e2e run.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  poweredByHeader: false,
  // Docker image: NEXT_OUTPUT=standalone. The tracing root is the monorepo root so workspace packages are included.
  ...(process.env.NEXT_OUTPUT === "standalone" ? { output: "standalone" as const, outputFileTracingRoot: fileURLToPath(new URL("../..", import.meta.url)) } : {}),
  reactStrictMode: true,
  transpilePackages: ["@locax/pricing", "@locax/db"],
  experimental: { globalNotFound: true },
  async headers() {
    // Scripts/styles need 'unsafe-inline' because Next inlines its bootstrap and keeps pages static (a nonce would force every page
    // to render dynamically). Everything else is locked down: no eval, no third-party origins, no framing, no plugins.
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${add(clerk.script)}${__impeccableLiveDev}`,
      "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data:${add(clerk.img)}`,
      "font-src 'self'",
      `connect-src 'self'${add(clerk.connect)}${__impeccableLiveDev}`,
      ...(clerk.frame.length ? [`frame-src 'self'${add(clerk.frame)}`, "worker-src 'self' blob:"] : []),
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join("; ");
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
    ];
  },
  async redirects() {
    // Locale negotiation (Accept-Language) can replace this later; English is the default per the brief.
    return [
      { source: "/", destination: "/en", permanent: false },
      // Indonesian was removed; saved links, including private order tracking links, keep working in English.
      { source: "/id/:path*", destination: "/en/:path*", permanent: false },
      // The site became one page (2026-12-04). Old page links land on it; the query (a shared calculator selection) carries over.
      { source: "/:locale(en|ru|zh|ja)/:page(exchange|how-it-works|faq|contact|about|design|locations)", destination: "/:locale", permanent: false },
      { source: "/:locale(en|ru|zh|ja)/locations/:slug(kuta|denpasar)", destination: "/:locale/:slug", permanent: true },
      { source: "/:locale(en|ru|zh|ja)/locations/:slug", destination: "/:locale", permanent: false },
      // Page paths without a language (Google probes them) land on the English page, not a 404.
      { source: "/:page(cash-in-bali|terms|privacy|risk-disclosure|guide|rate|kuta|denpasar|track)", destination: "/en/:page", permanent: true },
      // Crawlers and browsers ask for /favicon.ico by habit; the icon is the SVG.
      { source: "/favicon.ico", destination: "/icon.svg", permanent: false },
    ];
  },
};

export default config;
