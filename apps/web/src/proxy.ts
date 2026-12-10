import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { accountsConfigured } from "@/lib/accounts";

/** Admin hardening at the edge: no caching, no indexing, and a cheap "has a session cookie" redirect. Real auth is in requireAdmin(). */
export function adminGate(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!pathname.startsWith("/admin")) return NextResponse.next();
  const isLogin = pathname === "/admin/login";
  if (!isLogin && !req.cookies.has("locax_admin")) return NextResponse.redirect(new URL("/admin/login", req.url));
  const res = NextResponse.next();
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-robots-tag", "noindex, nofollow");
  res.headers.set("referrer-policy", "no-referrer");
  return res;
}

// Clerk only when customer accounts are configured, and never on the admin: on a full page load Clerk may bounce the browser
// through its own site, and the SameSite=Strict admin cookie is not sent on the way back, which signs the operator out.
const withClerk = accountsConfigured(process.env) ? clerkMiddleware() : null;

export function proxy(req: NextRequest, ev: NextFetchEvent) {
  return withClerk && !req.nextUrl.pathname.startsWith("/admin") ? withClerk(req, ev) : adminGate(req);
}

export const config = {
  matcher: [
    // pages, skipping Next internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    // every admin path, including file downloads like codes.csv that the first pattern skips
    "/admin/:path*",
  ],
};
