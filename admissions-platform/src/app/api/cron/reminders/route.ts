import { timingSafeEqual } from "node:crypto";
import { and, eq, isNull, lt } from "drizzle-orm";
import { localeMeta, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { dueReminders } from "@/server/booking";
import { getDb, schema } from "@/server/db/client";
import { sendEmail } from "@/server/email";
import { env } from "@/server/env";
import { formatInZone } from "@/server/time";

export const dynamic = "force-dynamic";
const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");

/**
 * Sends day-before reminders. Call hourly from a scheduler with
 * `Authorization: Bearer $CRON_SECRET`. Each booking is reminded once.
 */
export async function GET(req: Request) {
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${env.cronSecret ?? ""}`);
  if (!env.cronSecret || given.length !== expected.length || !timingSafeEqual(given, expected)) return new Response("Unauthorized", { status: 401 });
  const db = await getDb();
  const due = await dueReminders(24);
  let sent = 0;
  for (const b of due) {
    // Claim the reminder first so an overlapping run cannot send it twice.
    const claimed = await db.update(schema.bookings).set({ reminderSentAt: new Date() }).where(and(eq(schema.bookings.id, b.id), isNull(schema.bookings.reminderSentAt))).returning({ id: schema.bookings.id });
    if (!claimed.length) continue;
    const [mentor] = await db.select({ name: schema.users.name, meetingUrl: schema.users.meetingUrl }).from(schema.users).where(eq(schema.users.id, b.mentorId)).limit(1);
    const locale = b.locale as Locale;
    const t = (await getDictionary(locale)).app.emails;
    const when = formatInZone(b.startsAt, b.timezone, localeMeta[locale].dateLocale);
    await sendEmail({
      to: b.email,
      kind: "booking-reminder",
      subject: fill(t.reminderSubject, { when }),
      text: `${fill(t.greeting, { name: b.name })}\n\n${fill(t.reminderBody, { mentor: mentor?.name ?? "", when, tz: b.timezone, video: mentor?.meetingUrl ? fill(t.videoLink, { url: mentor.meetingUrl }) : t.videoPending, })}\n\n${t.signoff}`,
    });
    sent += 1;
  }
  // Housekeeping: nothing here is needed once it has expired.
  const daysAgo = (n: number) => new Date(Date.now() - n * 86400_000);
  await db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, new Date()));
  await db.delete(schema.authTokens).where(lt(schema.authTokens.expiresAt, daysAgo(30)));
  await db.delete(schema.rateLimits).where(lt(schema.rateLimits.windowStart, daysAgo(2)));
  await db.delete(schema.emailOutbox).where(lt(schema.emailOutbox.createdAt, daysAgo(90)));
  return Response.json({ due: due.length, sent });
}
