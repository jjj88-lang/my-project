"use server";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDictionary } from "@/i18n/dictionaries";
import { hasLocale, localeMeta, type Locale } from "@/i18n/config";
import { audit } from "@/server/audit";
import { getCurrentUser } from "@/server/auth";
import { cancelBooking, canChange, createBooking, findBookingByToken, findEnrollmentWithRoom, NoSessionsLeftError, SlotTakenError, type BookingRow } from "@/server/booking";
import { getDb, schema } from "@/server/db/client";
import { sendEmail } from "@/server/email";
import { env } from "@/server/env";
import { fail, isBot, ok, parseForm, zChecked, zEmail, zLocale, zOptional, zText, type FormState } from "@/server/form";
import { rateLimit } from "@/server/rate-limit";
import { ipHash } from "@/server/request";
import { formatInZone, isValidTimeZone } from "@/server/time";
import { logError } from "@/server/log";

const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
const zZone = z.string().refine(isValidTimeZone, "required");

const bookSchema = z.object({
  slot: z.iso.datetime({ error: "slot_invalid" }),
  mentorId: z.uuid({ error: "slot_invalid" }),
  kind: z.enum(["intro", "session"]).catch("intro"),
  name: zText(120),
  email: zEmail,
  bookerRole: z.enum(["parent", "student"], { error: "required" }),
  studentGrade: z.enum(["8", "9", "10", "11", "12", "gap"], { error: "required" }),
  country: zText(80),
  language: z.enum(["en", "ko"]).catch("en"),
  topic: z.enum(["overall", "testing", "essays", "activities", "list", "international", "unsure", "lesson_test", "lesson_essay"]).catch("unsure"),
  notes: zOptional(1500),
  timezone: zZone,
  locale: zLocale,
  consent: zChecked,
  studentAge: z.string().optional(),
});

async function mentorOf(id: string) {
  const db = await getDb();
  const rows = await db.select().from(schema.users).where(and(eq(schema.users.id, id), eq(schema.users.role, "mentor"), eq(schema.users.status, "active"))).limit(1);
  return rows[0] ?? null;
}

/** Confirmation to the family and a notice to the mentor. */
async function sendBookingEmails(b: BookingRow, manageToken: string, mentor: { name: string; email: string; meetingUrl: string | null; timezone: string; locale: string }) {
  const locale = b.locale as Locale;
  const dict = await getDictionary(locale);
  const t = dict.app.emails;
  const when = formatInZone(b.startsAt, b.timezone, localeMeta[locale].dateLocale);
  const minutes = String(Math.round((b.endsAt.getTime() - b.startsAt.getTime()) / 60000));
  const manage = `${env.siteUrl}/${locale}/book/manage/${manageToken}`;
  await sendEmail({
    to: b.email,
    kind: "booking-confirmation",
    subject: fill(t.bookingSubject, { when }),
    text: `${fill(t.greeting, { name: b.name })}\n\n${fill(t.bookingBody, {
      minutes,
      mentor: mentor.name,
      when,
      tz: b.timezone,
      video: mentor.meetingUrl ? fill(t.videoLink, { url: mentor.meetingUrl }) : t.videoPending,
      ics: `${env.siteUrl}/api/bookings/${manageToken}/ics`,
      manage,
    })}\n\n${t.signoff}`,
  });
  // The mentor's copy is written in the mentor's own language and time zone.
  const mLocale: Locale = hasLocale(mentor.locale) ? mentor.locale : "en";
  const mt = (await getDictionary(mLocale)).app;
  const mentorWhen = formatInZone(b.startsAt, mentor.timezone, localeMeta[mLocale].dateLocale);
  await sendEmail({
    to: mentor.email,
    kind: "booking-mentor-notice",
    subject: fill(mt.emails.mentorBookingSubject, { name: b.name, when: mentorWhen }),
    text: fill(mt.emails.mentorBookingBody, {
      name: b.name,
      role: mt.book.roles[b.bookerRole],
      kind: b.kind === "intro" ? mt.dash.mentor.intro : mt.dash.mentor.session,
      when: mentorWhen,
      grade: b.studentGrade ?? "—",
      country: b.country ?? "—",
      language: (mt.book.languages as Record<string, string>)[b.language] ?? b.language,
      topic: b.topic ? ((mt.book.topics as Record<string, string>)[b.topic] ?? b.topic) : "—",
      notes: b.notes ?? "—",
    }),
  });
}

export async function bookConsultation(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return fail("generic");
  const parsed = parseForm(bookSchema, formData);
  if ("error" in parsed) return parsed.error.fields?.slot || parsed.error.fields?.mentorId ? fail("slot_invalid", parsed.error.fields) : parsed.error;
  const d = parsed.data;
  if (d.bookerRole === "student" && d.studentAge !== "on") return fail("validation", { studentAge: "consent" });
  // Grade 8 and below can include children under 13, whose details we must not collect from the child.
  if (d.bookerRole === "student" && d.studentGrade === "8") return fail("parent_books", { studentGrade: "parent_books" });
  try {
    const ip = await ipHash();
    if (!(await rateLimit(`book:ip:${ip}`, 8, 3600)) || !(await rateLimit(`book:email:${d.email}`, 4, 86400))) return fail("rate");
    const mentor = await mentorOf(d.mentorId);
    if (!mentor) return fail("slot_invalid");
    const user = await getCurrentUser();
    let enrollmentId: string | undefined;
    let studentId: string | undefined;
    if (d.kind === "session") {
      // Paid sessions can only be scheduled against an active enrollment with sessions left.
      if (!user) return fail("forbidden");
      const db = await getDb();
      const studentIds = user.role === "student" ? [user.id] : (await db.select({ id: schema.familyLinks.studentId }).from(schema.familyLinks).where(eq(schema.familyLinks.parentId, user.id))).map((r) => r.id);
      const open = await findEnrollmentWithRoom(db, studentIds);
      if (!open) return fail("forbidden");
      enrollmentId = open.id;
      studentId = open.studentId ?? undefined;
    }
    const { booking, manageToken } = await createBooking({
      mentorId: mentor.id,
      startsAt: new Date(d.slot),
      kind: d.kind,
      name: d.name,
      email: d.email,
      bookerRole: d.bookerRole,
      studentGrade: d.studentGrade,
      country: d.country,
      language: d.language,
      topic: d.topic,
      notes: d.notes,
      locale: d.locale,
      timezone: d.timezone,
      userId: user?.id,
      studentId,
      enrollmentId,
    });
    await audit({ actorId: user?.id, action: "booking.created", entity: "booking", entityId: booking.id, meta: { kind: booking.kind }, ipHash: ip });
    await sendBookingEmails(booking, manageToken, mentor);
    return ok({ startsAt: booking.startsAt.toISOString(), mentor: mentor.name, token: manageToken, email: booking.email });
  } catch (err) {
    if (err instanceof SlotTakenError) return fail("slot_taken");
    if (err instanceof NoSessionsLeftError) return fail("no_sessions");
    logError("booking", err);
    return fail("generic");
  }
}

export async function cancelBookingAction(formData: FormData): Promise<void> {
  const token = String(formData.get("token") ?? "");
  const locale = zLocale.parse(formData.get("locale"));
  const b = await findBookingByToken(token);
  if (!b) redirect(`/${locale}/book`);
  if (!canChange(b)) redirect(`/${locale}/book/manage/${token}?error=too_late`);
  await cancelBooking(b.id);
  await audit({ action: "booking.cancelled", entity: "booking", entityId: b.id, ipHash: await ipHash() });
  const t = (await getDictionary(b.locale as Locale)).app.emails;
  const when = formatInZone(b.startsAt, b.timezone, localeMeta[b.locale as Locale].dateLocale);
  await sendEmail({ to: b.email, kind: "booking-cancelled", subject: t.cancelSubject, text: `${fill(t.greeting, { name: b.name })}\n\n${fill(t.cancelBody, { when, book: `${env.siteUrl}/${b.locale}/book` })}\n\n${t.signoff}` });
  redirect(`/${locale}/book/manage/${token}`);
}

const moveSchema = z.object({ token: z.string().min(20), slot: z.iso.datetime({ error: "slot_invalid" }), mentorId: z.uuid({ error: "slot_invalid" }), timezone: zZone, locale: zLocale });

export async function rescheduleBooking(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(moveSchema, formData);
  if ("error" in parsed) return fail("slot_invalid");
  const d = parsed.data;
  const old = await findBookingByToken(d.token);
  if (!old) return fail("not_found");
  if (!canChange(old)) return fail("too_late");
  if (!(await rateLimit(`move:${old.id}`, 6, 3600))) return fail("rate");
  const mentor = await mentorOf(d.mentorId);
  if (!mentor) return fail("slot_invalid");
  let next: { booking: BookingRow; manageToken: string };
  try {
    const db = await getDb();
    // Release the old time and take the new one atomically: if the new slot is gone, nothing changes.
    next = await db.transaction(async (tx) => {
      // Only a booking that is still confirmed can be moved; a parallel request that lost the race stops here.
      const released = await tx.update(schema.bookings).set({ status: "cancelled", cancelledAt: new Date() }).where(and(eq(schema.bookings.id, old.id), eq(schema.bookings.status, "confirmed"))).returning({ id: schema.bookings.id });
      if (!released.length) throw new SlotTakenError();
      const { id: _id, manageTokenHash: _h, endsAt: _e, status: _s, createdAt: _c, cancelledAt: _x, reminderSentAt: _r, ...rest } = old;
      void [_id, _h, _e, _s, _c, _x, _r];
      return createBooking({ ...rest, mentorId: mentor.id, startsAt: new Date(d.slot), timezone: d.timezone }, tx as unknown as Awaited<ReturnType<typeof getDb>>);
    });
  } catch (err) {
    if (err instanceof SlotTakenError) return fail("slot_taken");
    if (err instanceof NoSessionsLeftError) return fail("no_sessions");
    logError("reschedule", err);
    return fail("generic");
  }
  await audit({ action: "booking.rescheduled", entity: "booking", entityId: next.booking.id, meta: { from: old.id } });
  await sendBookingEmails(next.booking, next.manageToken, mentor);
  redirect(`/${d.locale}/book/manage/${next.manageToken}`);
}
