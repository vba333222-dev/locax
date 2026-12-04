import { NextResponse, type NextRequest } from "next/server";

/** Admin hardening at the edge: no caching, no indexing, and a cheap "has a session cookie" redirect. Real auth is in requireAdmin(). */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isLogin = pathname === "/admin/login";
  if (!isLogin && !req.cookies.has("locax_admin")) return NextResponse.redirect(new URL("/admin/login", req.url));
  const res = NextResponse.next();
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-robots-tag", "noindex, nofollow");
  res.headers.set("referrer-policy", "no-referrer");
  return res;
}

export const config = { matcher: ["/admin/:path*"] };
