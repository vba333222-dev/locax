import { cache } from "react";
import { auth, currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { customers, ensureCustomer } from "@locax/db";
import { accountsConfigured } from "@/lib/accounts";
import { getDb } from "./app";

export const accountsEnabled = () => accountsConfigured(process.env);

export type Customer = { id: string; email: string; clerkUserId: string };

/** The signed-in customer, or null (signed out, or accounts not configured). One lookup per request. */
export const currentCustomer = cache(async (): Promise<Customer | null> => {
  const db = getDb();
  if (!db || !accountsEnabled()) return null;
  const { userId } = await auth();
  if (!userId) return null;
  const [row] = await db.select({ id: customers.id, email: customers.email }).from(customers).where(eq(customers.clerkUserId, userId));
  if (row) return { ...row, clerkUserId: userId };
  // first visit: currentUser() costs a Clerk API call, so it is only made once per customer
  const email = (await currentUser())?.primaryEmailAddress?.emailAddress;
  if (!email) return null;
  return { ...(await ensureCustomer(db, userId, email)), clerkUserId: userId };
});
