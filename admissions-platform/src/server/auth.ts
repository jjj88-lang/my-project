import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import { getDb, schema } from "./db/client";
import { newToken, sha256 } from "./crypto";
import { userAgent } from "./request";

export const SESSION_COOKIE = "sid";
const SIGNED_IN_HINT = "signed_in"; // keep in step with src/lib/use-signed-in.ts
const SESSION_DAYS = 30;

export type User = typeof schema.users.$inferSelect;

export async function createSession(userId: string): Promise<void> {
  const db = await getDb();
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await db.insert(schema.sessions).values({ tokenHash: sha256(token), userId, expiresAt, userAgent: await userAgent() });
  await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, userId));
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && !process.env.INSECURE_COOKIES,
    path: "/",
    expires: expiresAt,
  });
  // A readable hint so the static site header can show "Dashboard" instead of "Sign in". Not a credential.
  (await cookies()).set(SIGNED_IN_HINT, "1", { httpOnly: false, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !process.env.INSECURE_COOKIES, path: "/", expires: expiresAt });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(schema.sessions).where(eq(schema.sessions.tokenHash, sha256(token)));
  }
  jar.delete(SESSION_COOKIE);
  jar.delete(SIGNED_IN_HINT);
}

/** Sign a user out everywhere, e.g. after a password change. */
export async function revokeAllSessions(userId: string): Promise<void> {
  const db = await getDb();
  await db.delete(schema.sessions).where(eq(schema.sessions.userId, userId));
}

/** The signed-in user for this request, or null. Looked up once per request. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const rows = await db
    .select({ user: schema.users })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.tokenHash, sha256(token)), gt(schema.sessions.expiresAt, new Date()), eq(schema.users.status, "active")))
    .limit(1);
  return rows[0]?.user ?? null;
});

export async function requireUser(locale: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login`);
  return user;
}
