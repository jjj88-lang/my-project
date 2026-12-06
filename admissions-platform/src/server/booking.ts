import "server-only";
import { and, eq, gt, gte, inArray, lt, sql } from "drizzle-orm";
import { getDb, schema, type Db } from "./db/client";
import { newToken, sha256 } from "./crypto";
import { zonedParts, zonedToUtc } from "./time";

export const BOOKING = {
  /** How far ahead slots are offered. */
  horizonDays: 21,
  /** Minimum notice before a slot can be booked. */
  minNoticeHours: 12,
  /** Free cancellation / rescheduling window. */
  changeNoticeHours: 24,
  stepMinutes: 30,
  durations: { intro: 30, session: 60 } as const,
};

export interface MentorSlots {
  mentorId: string;
  name: string;
  founderSlug: string | null;
  /** ISO start times in UTC. */
  slots: string[];
}

interface Rule {
  mentorId: string;
  weekday: number;
  startMinute: number;
  endMinute: number;
  timezone: string;
}
interface Busy {
  mentorId: string;
  startsAt: Date;
  endsAt: Date;
}

/** Pure slot generation, exported for tests. */
export function generateSlots(rules: Rule[], busy: Busy[], durationMinutes: number, now: Date, opts = BOOKING): Map<string, Date[]> {
  const earliest = now.getTime() + opts.minNoticeHours * 3600_000;
  const latest = now.getTime() + opts.horizonDays * 86400_000;
  const out = new Map<string, Date[]>();
  for (const rule of rules) {
    if (rule.endMinute - rule.startMinute < durationMinutes) continue;
    const list = out.get(rule.mentorId) ?? [];
    // Walk calendar days in the mentor's own zone so local times stay fixed across daylight-saving changes.
    for (let d = -1; d <= opts.horizonDays + 1; d++) {
      const probe = zonedParts(new Date(now.getTime() + d * 86400_000), rule.timezone);
      if (probe.weekday !== rule.weekday) continue;
      for (let m = rule.startMinute; m + durationMinutes <= rule.endMinute; m += opts.stepMinutes) {
        const start = zonedToUtc(probe.year, probe.month, probe.day, m, rule.timezone);
        const t = start.getTime();
        if (t < earliest || t > latest) continue;
        const end = t + durationMinutes * 60_000;
        const clash = busy.some((b) => b.mentorId === rule.mentorId && b.startsAt.getTime() < end && b.endsAt.getTime() > t);
        if (!clash) list.push(start);
      }
    }
    out.set(rule.mentorId, list);
  }
  for (const [k, v] of out) out.set(k, [...new Map(v.map((d) => [d.getTime(), d])).values()].sort((a, b) => a.getTime() - b.getTime()));
  return out;
}

export async function getOpenSlots(kind: "intro" | "session", opts: { mentorIds?: string[]; now?: Date } = {}): Promise<MentorSlots[]> {
  const db = await getDb();
  const now = opts.now ?? new Date();
  const mentorFilter = opts.mentorIds?.length ? inArray(schema.users.id, opts.mentorIds) : undefined;
  const mentors = await db
    .select({ id: schema.users.id, name: schema.users.name, founderSlug: schema.users.founderSlug })
    .from(schema.users)
    .where(and(eq(schema.users.role, "mentor"), eq(schema.users.status, "active"), mentorFilter));
  if (!mentors.length) return [];
  const ids = mentors.map((m) => m.id);
  const rules = await db.select().from(schema.availabilityRules).where(inArray(schema.availabilityRules.mentorId, ids));
  const busy = await db
    .select({ mentorId: schema.bookings.mentorId, startsAt: schema.bookings.startsAt, endsAt: schema.bookings.endsAt })
    .from(schema.bookings)
    .where(and(inArray(schema.bookings.mentorId, ids), eq(schema.bookings.status, "confirmed"), gt(schema.bookings.endsAt, now)));
  const slots = generateSlots(rules, busy, BOOKING.durations[kind], now);
  return mentors.map((m) => ({ mentorId: m.id, name: m.name, founderSlug: m.founderSlug, slots: (slots.get(m.id) ?? []).map((d) => d.toISOString()) })).filter((m) => m.slots.length > 0);
}

/**
 * An active program, belonging to one of these students, that still has an
 * unscheduled session. Sessions already on the calendar count against the
 * allowance, so a family can never schedule more than it bought.
 */
export async function findEnrollmentWithRoom(db: Db, studentIds: string[]): Promise<typeof schema.enrollments.$inferSelect | null> {
  if (!studentIds.length) return null;
  // Table names are written out: inside the subquery, unqualified column names would both resolve to "bookings".
  const scheduled = sql`(select count(*)::int from "bookings" b where b."enrollment_id" = "enrollments"."id" and b."status" = 'confirmed')`;
  const rows = await db
    .select()
    .from(schema.enrollments)
    .where(and(eq(schema.enrollments.status, "active"), inArray(schema.enrollments.studentId, studentIds), sql`"enrollments"."sessions_used" + ${scheduled} < "enrollments"."sessions_total"`))
    .orderBy(schema.enrollments.createdAt)
    .limit(1);
  return rows[0] ?? null;
}

export type BookingRow = typeof schema.bookings.$inferSelect;
export type NewBooking = Omit<typeof schema.bookings.$inferInsert, "id" | "manageTokenHash" | "endsAt" | "status" | "createdAt">;

export class SlotTakenError extends Error {}
/** The enrollment has no unscheduled sessions left (or is no longer active). */
export class NoSessionsLeftError extends Error {}

/**
 * Creates a booking only if the slot is still genuinely open. The check and
 * the insert run in one transaction under a per-mentor advisory lock, and a
 * partial unique index backs it up, so two people can never hold the same time.
 */
export async function createBooking(input: NewBooking, db?: Db): Promise<{ booking: BookingRow; manageToken: string }> {
  const conn = db ?? (await getDb());
  const kind = input.kind ?? "intro";
  const duration = BOOKING.durations[kind];
  const startsAt = input.startsAt;
  const endsAt = new Date(startsAt.getTime() + duration * 60_000);
  const manageToken = newToken();
  try {
    const booking = await conn.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.mentorId}))`);
      if (input.enrollmentId) {
        // Lock the enrollment row and count inside the transaction, so parallel requests
        // cannot each see "one session left" and all get through.
        const locked = await tx.execute(sql`select "sessions_total", "sessions_used", "status" from "enrollments" where "id" = ${input.enrollmentId} for update`);
        const e = locked.rows[0] as { sessions_total: number; sessions_used: number; status: string } | undefined;
        const scheduled = await tx.select({ id: schema.bookings.id }).from(schema.bookings).where(and(eq(schema.bookings.enrollmentId, input.enrollmentId), eq(schema.bookings.status, "confirmed")));
        if (!e || e.status !== "active" || Number(e.sessions_used) + scheduled.length >= Number(e.sessions_total)) throw new NoSessionsLeftError();
      }
      const rules = await tx.select().from(schema.availabilityRules).where(eq(schema.availabilityRules.mentorId, input.mentorId));
      const busy = await tx
        .select({ mentorId: schema.bookings.mentorId, startsAt: schema.bookings.startsAt, endsAt: schema.bookings.endsAt })
        .from(schema.bookings)
        .where(and(eq(schema.bookings.mentorId, input.mentorId), eq(schema.bookings.status, "confirmed"), gt(schema.bookings.endsAt, new Date())));
      const open = generateSlots(rules, busy, duration, new Date()).get(input.mentorId) ?? [];
      if (!open.some((d) => d.getTime() === startsAt.getTime())) throw new SlotTakenError();
      const [row] = await tx.insert(schema.bookings).values({ ...input, kind, endsAt, manageTokenHash: sha256(manageToken) }).returning();
      return row;
    });
    return { booking, manageToken };
  } catch (err) {
    // 23505 = unique violation from the partial index: someone else got there first.
    if (err instanceof NoSessionsLeftError) throw err;
    if (err instanceof SlotTakenError || (err as { code?: string })?.code === "23505" || (err as { cause?: { code?: string } })?.cause?.code === "23505") throw new SlotTakenError();
    throw err;
  }
}

export async function findBookingByToken(token: string): Promise<BookingRow | null> {
  if (!token || token.length < 20) return null;
  const db = await getDb();
  const rows = await db.select().from(schema.bookings).where(eq(schema.bookings.manageTokenHash, sha256(token))).limit(1);
  return rows[0] ?? null;
}

export const canChange = (b: BookingRow, now = new Date()) => b.status === "confirmed" && b.startsAt.getTime() - now.getTime() >= BOOKING.changeNoticeHours * 3600_000;

export async function cancelBooking(id: string): Promise<void> {
  const db = await getDb();
  await db.update(schema.bookings).set({ status: "cancelled", cancelledAt: new Date() }).where(and(eq(schema.bookings.id, id), eq(schema.bookings.status, "confirmed")));
}

/** Bookings starting within the next `hours` that have not had a reminder yet. */
export async function dueReminders(hours = 24, now = new Date()): Promise<BookingRow[]> {
  const db = await getDb();
  return db
    .select()
    .from(schema.bookings)
    .where(and(eq(schema.bookings.status, "confirmed"), gte(schema.bookings.startsAt, now), lt(schema.bookings.startsAt, new Date(now.getTime() + hours * 3600_000)), sql`${schema.bookings.reminderSentAt} is null`));
}

/** RFC 5545 calendar file for one booking. */
export function bookingIcs(b: BookingRow, summary: string, description: string, url: string): string {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Trailmark//Booking//EN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${b.id}@trailmark`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(b.startsAt)}`,
    `DTEND:${stamp(b.endsAt)}`,
    `SUMMARY:${esc(summary)}`,
    `DESCRIPTION:${esc(description)}`,
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
