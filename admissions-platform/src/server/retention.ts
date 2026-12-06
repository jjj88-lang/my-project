import "server-only";
import { and, isNull, lt, ne } from "drizzle-orm";
import { getDb, schema } from "./db/client";

const DAY = 86400_000;
/** The address left on a booking once its personal details have been removed. */
export const REMOVED_EMAIL = "removed@deleted.invalid";

/**
 * Deletes what the privacy policy says we stop keeping. Safe to run as often as
 * you like; called by the scheduled job. Keep the periods here and the "How long
 * we keep it" section of the privacy policy (src/content/en/legal.ts) in step.
 */
export async function runRetention(now = new Date()): Promise<void> {
  const db = await getDb();
  const daysAgo = (n: number) => new Date(now.getTime() - n * DAY);
  // Nothing here is needed once it has expired.
  await db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, now));
  await db.delete(schema.authTokens).where(lt(schema.authTokens.expiresAt, daysAgo(30)));
  await db.delete(schema.rateLimits).where(lt(schema.rateLimits.windowStart, daysAgo(2)));
  await db.delete(schema.emailOutbox).where(lt(schema.emailOutbox.createdAt, daysAgo(90)));
  // Booking requests that never became an account: details removed after 12 months. The time slot record stays.
  await db
    .update(schema.bookings)
    .set({ name: "Removed", email: REMOVED_EMAIL, notes: null, country: null, studentGrade: null, topic: null })
    .where(and(isNull(schema.bookings.userId), isNull(schema.bookings.studentId), lt(schema.bookings.startsAt, daysAgo(365)), ne(schema.bookings.email, REMOVED_EMAIL)));
  // Contact-form messages and security logs: 12 months.
  await db.delete(schema.contactMessages).where(lt(schema.contactMessages.createdAt, daysAgo(365)));
  await db.delete(schema.auditLogs).where(lt(schema.auditLogs.createdAt, daysAgo(365)));
}
