import { cache } from "react";
import { getSession, parseKey, type Action, type AdminUser, can, type Db } from "@locax/db";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "./app";

export const ADMIN_COOKIE = "locax_admin";
export const requireTotpForStaff = () => process.env.ADMIN_REQUIRE_TOTP !== "false";
export const adminKey = () => parseKey(process.env.DATA_ENCRYPTION_KEY);

export const cookieOptions = (expires: Date) => ({
  httpOnly: true,
  sameSite: "strict" as const,
  // Secure everywhere except plain-http local development.
  secure: process.env.NODE_ENV === "production" && process.env.ADMIN_COOKIE_INSECURE !== "true",
  path: "/admin",
  expires,
});

// cache: the layout and the page both ask within one request; the session is read once.
export const currentAdmin = cache(async (): Promise<{ user: AdminUser; db: Db } | null> => {
  const db = getDb();
  if (!db) return null;
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  const user = await getSession(db, token);
  return user ? { user, db } : null;
});

/** Every admin page and action calls this first. The proxy only does a cheap cookie check; this is the real gate. */
export async function requireAdmin(action: Action): Promise<{ user: AdminUser; db: Db }> {
  const a = await currentAdmin();
  if (!a) redirect("/admin/login");
  if (!can(a.user.role, action)) redirect("/admin?denied=1");
  return a;
}

export const flash = (path: string, kind: "msg" | "err", text: string) => `${path}${path.includes("?") ? "&" : "?"}${kind}=${encodeURIComponent(text.slice(0, 200))}`;
