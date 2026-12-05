type Shape = { errors?: { code?: string }[]; code?: string; cause?: unknown };

/**
 * The Clerk error code, read from the data rather than the class: the newer Clerk API returns plain ClerkError objects that
 * `isClerkAPIResponseError` does not recognise, which hid "sign_up_if_missing_transfer" and broke sign-up for new emails.
 */
export function clerkCode(err: unknown, depth = 0): string | undefined {
  if (!err || typeof err !== "object" || depth > 2) return undefined;
  const e = err as Shape;
  return e.errors?.[0]?.code ?? (typeof e.code === "string" ? e.code : undefined) ?? clerkCode(e.cause, depth + 1);
}
