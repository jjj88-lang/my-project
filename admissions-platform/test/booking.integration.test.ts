import { and, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { SlotTakenError, bookingIcs, canChange, cancelBooking, createBooking, dueReminders, findBookingByToken, getOpenSlots } from "@/server/booking";
import { getDb, schema } from "@/server/db/client";
import { guest, makeMentorWithAvailability } from "./helpers";

describe("booking (embedded Postgres)", () => {
  it("only offers times from availability the mentor entered", async () => {
    const mentor = await makeMentorWithAvailability();
    const mine = (await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0];
    expect(mine.slots.length).toBeGreaterThan(50);
    for (const s of mine.slots) {
      const h = new Date(s).getUTCHours() * 60 + new Date(s).getUTCMinutes();
      expect(h).toBeGreaterThanOrEqual(8 * 60);
      expect(h + 30).toBeLessThanOrEqual(22 * 60);
    }
  });

  it("refuses a time that was never offered", async () => {
    const mentor = await makeMentorWithAvailability();
    const threeAm = new Date(Date.now() + 3 * 86400_000);
    threeAm.setUTCHours(3, 0, 0, 0);
    await expect(createBooking(guest(mentor.id, threeAm))).rejects.toBeInstanceOf(SlotTakenError);
    const tooSoon = new Date(Date.now() + 3600_000);
    await expect(createBooking(guest(mentor.id, tooSoon))).rejects.toBeInstanceOf(SlotTakenError);
  });

  it("gives a slot to exactly one of two people who ask at the same moment", async () => {
    const mentor = await makeMentorWithAvailability();
    const slot = new Date((await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0].slots[5]);
    const results = await Promise.allSettled([createBooking(guest(mentor.id, slot)), createBooking(guest(mentor.id, slot)), createBooking(guest(mentor.id, slot))]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    for (const r of results) if (r.status === "rejected") expect(r.reason).toBeInstanceOf(SlotTakenError);
    const db = await getDb();
    const rows = await db.select().from(schema.bookings).where(eq(schema.bookings.mentorId, mentor.id));
    expect(rows.filter((b) => b.status === "confirmed")).toHaveLength(1);
  });

  it("blocks overlapping times, not only identical ones", async () => {
    const mentor = await makeMentorWithAvailability();
    const open = (await getOpenSlots("session", { mentorIds: [mentor.id] }))[0].slots;
    const halfHours = (await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0].slots;
    // A 60-minute time with a half-hour still open straight after it. Taking "the fifth open time" picked the
    // last hour of the day whenever the test ran about 14 hours before closing, and nothing follows that one.
    const plusHour = (iso: string) => new Date(new Date(iso).getTime() + 60 * 60_000).toISOString();
    const first = new Date(open.find((s) => halfHours.includes(plusHour(s)))!);
    await createBooking({ ...guest(mentor.id, first), kind: "session" }); // 60 minutes
    const half = new Date(first.getTime() + 30 * 60_000);
    await expect(createBooking(guest(mentor.id, half))).rejects.toBeInstanceOf(SlotTakenError);
    const after = (await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0].slots;
    expect(after).not.toContain(first.toISOString());
    expect(after).not.toContain(half.toISOString());
    expect(after).toContain(new Date(first.getTime() + 60 * 60_000).toISOString());
  });

  it("frees the time again when a booking is cancelled", async () => {
    const mentor = await makeMentorWithAvailability();
    const slot = new Date((await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0].slots[7]);
    const { booking } = await createBooking(guest(mentor.id, slot));
    await cancelBooking(booking.id);
    expect((await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0].slots).toContain(slot.toISOString());
    const again = await createBooking(guest(mentor.id, slot));
    expect(again.booking.status).toBe("confirmed");
  });

  it("stores only a hash of the manage link and finds the booking by the real token", async () => {
    const mentor = await makeMentorWithAvailability();
    const slot = new Date((await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0].slots[9]);
    const { booking, manageToken } = await createBooking(guest(mentor.id, slot));
    expect(booking.manageTokenHash).not.toContain(manageToken);
    expect((await findBookingByToken(manageToken))?.id).toBe(booking.id);
    expect(await findBookingByToken(`${manageToken.slice(0, -2)}xx`)).toBeNull();
    expect(await findBookingByToken("short")).toBeNull();
  });

  it("allows online changes only up to 24 hours before", async () => {
    const mentor = await makeMentorWithAvailability();
    const slot = new Date((await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0].slots[11]);
    const { booking } = await createBooking(guest(mentor.id, slot));
    expect(canChange(booking, new Date(slot.getTime() - 25 * 3600_000))).toBe(true);
    expect(canChange(booking, new Date(slot.getTime() - 23 * 3600_000))).toBe(false);
    expect(canChange({ ...booking, status: "cancelled" }, new Date(slot.getTime() - 48 * 3600_000))).toBe(false);
  });

  it("finds bookings due a reminder exactly once", async () => {
    const mentor = await makeMentorWithAvailability();
    const slot = new Date((await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0].slots[0]);
    const { booking } = await createBooking(guest(mentor.id, slot));
    const at = new Date(slot.getTime() - 20 * 3600_000);
    expect((await dueReminders(24, at)).map((b) => b.id)).toContain(booking.id);
    const db = await getDb();
    await db.update(schema.bookings).set({ reminderSentAt: new Date() }).where(eq(schema.bookings.id, booking.id));
    expect((await dueReminders(24, at)).map((b) => b.id)).not.toContain(booking.id);
  });

  it("produces a valid calendar file with escaped text", async () => {
    const mentor = await makeMentorWithAvailability();
    const slot = new Date((await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0].slots[13]);
    const { booking } = await createBooking(guest(mentor.id, slot));
    const ics = bookingIcs(booking, "Call; with, mentor", "Line one\nLine two", "https://example.test/x");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("SUMMARY:Call\\; with\\, mentor");
    expect(ics).toContain("DESCRIPTION:Line one\\nLine two");
    expect(ics).toContain(`DTSTART:${slot.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`);
    expect(ics.split("\r\n").at(-1)).toBe("END:VCALENDAR");
  });
});

describe("session allowance (embedded Postgres)", () => {
  it("counts sessions already on the calendar, so a family cannot schedule more than it bought", async () => {
    const { findEnrollmentWithRoom } = await import("@/server/booking");
    const { makeUser } = await import("./helpers");
    const db = await getDb();
    const mentor = await makeMentorWithAvailability();
    const parent = await makeUser("parent");
    const student = await makeUser("student");
    const [order] = await db.insert(schema.orders).values({ userId: parent.id, studentId: student.id, packageSlug: "single-session", amountCents: 9500, provider: "demo", status: "paid", termsVersion: "test", termsAcceptedAt: new Date() }).returning();
    const [enrollment] = await db.insert(schema.enrollments).values({ orderId: order.id, studentId: student.id, packageSlug: "single-session", sessionsTotal: 2, sessionsUsed: 0 }).returning();

    expect((await findEnrollmentWithRoom(db, [student.id]))?.id).toBe(enrollment.id);
    expect(await findEnrollmentWithRoom(db, [])).toBeNull();
    // Someone else's student never matches.
    expect(await findEnrollmentWithRoom(db, [(await makeUser("student")).id])).toBeNull();

    const open = (await getOpenSlots("session", { mentorIds: [mentor.id] }))[0].slots;
    const first = await createBooking({ ...guest(mentor.id, new Date(open[0])), kind: "session", enrollmentId: enrollment.id, studentId: student.id });
    expect((await findEnrollmentWithRoom(db, [student.id]))?.id).toBe(enrollment.id); // one of two scheduled
    await createBooking({ ...guest(mentor.id, new Date(open[6])), kind: "session", enrollmentId: enrollment.id, studentId: student.id });
    expect(await findEnrollmentWithRoom(db, [student.id])).toBeNull(); // both scheduled: no room

    // Cancelling one frees a place again.
    await cancelBooking(first.booking.id);
    expect((await findEnrollmentWithRoom(db, [student.id]))?.id).toBe(enrollment.id);

    // A used session and a scheduled one together fill a two-session program.
    await db.update(schema.enrollments).set({ sessionsUsed: 1 }).where(eq(schema.enrollments.id, enrollment.id));
    expect(await findEnrollmentWithRoom(db, [student.id])).toBeNull();
  });

  it("lets only one of several simultaneous requests take the last session", async () => {
    const { NoSessionsLeftError, SlotTakenError } = await import("@/server/booking");
    const { makeUser } = await import("./helpers");
    const db = await getDb();
    const mentor = await makeMentorWithAvailability();
    const parent = await makeUser("parent");
    const student = await makeUser("student");
    const [order] = await db.insert(schema.orders).values({ userId: parent.id, studentId: student.id, packageSlug: "single-session", amountCents: 9500, provider: "demo", status: "paid", termsVersion: "test", termsAcceptedAt: new Date() }).returning();
    const [enrollment] = await db.insert(schema.enrollments).values({ orderId: order.id, studentId: student.id, packageSlug: "single-session", sessionsTotal: 1, sessionsUsed: 0 }).returning();
    const open = (await getOpenSlots("session", { mentorIds: [mentor.id] }))[0].slots;
    // Four different times, requested at once, against a one-session program.
    const results = await Promise.allSettled([0, 4, 8, 12].map((i) => createBooking({ ...guest(mentor.id, new Date(open[i])), kind: "session", enrollmentId: enrollment.id, studentId: student.id })));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    for (const r of results) if (r.status === "rejected") expect(r.reason instanceof NoSessionsLeftError || r.reason instanceof SlotTakenError).toBe(true);
    const confirmed = await db.select().from(schema.bookings).where(and(eq(schema.bookings.enrollmentId, enrollment.id), eq(schema.bookings.status, "confirmed")));
    expect(confirmed).toHaveLength(1);

    // A cancelled or refunded program cannot be scheduled against at all.
    await db.update(schema.bookings).set({ status: "cancelled" }).where(eq(schema.bookings.enrollmentId, enrollment.id));
    await db.update(schema.enrollments).set({ status: "cancelled" }).where(eq(schema.enrollments.id, enrollment.id));
    await expect(createBooking({ ...guest(mentor.id, new Date(open[16])), kind: "session", enrollmentId: enrollment.id, studentId: student.id })).rejects.toBeInstanceOf(NoSessionsLeftError);
  });
});
