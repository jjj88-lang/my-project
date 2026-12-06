import { eq } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { relationTo, visibleStudentIds } from "@/server/authz";
import { hashPassword, keyedHash, newToken, sha256, verifyPassword } from "@/server/crypto";
import { getDb, schema } from "@/server/db/client";
import { fail, isBot, parseForm, zChecked, zEmail, zText } from "@/server/form";
import { rateLimit } from "@/server/rate-limit";
import { loadStudentWorkspace } from "@/server/student-data";
import { makeUser } from "./helpers";

describe("passwords and tokens", () => {
  it("hashes with a per-password salt and verifies only the right password", async () => {
    const a = await hashPassword("correct horse battery staple");
    const b = await hashPassword("correct horse battery staple");
    expect(a).toMatch(/^scrypt\$32768\$8\$1\$/);
    expect(a).not.toBe(b);
    expect(a).not.toContain("correct horse");
    expect(await verifyPassword("correct horse battery staple", a)).toBe(true);
    expect(await verifyPassword("correct horse battery stapl", a)).toBe(false);
    expect(await verifyPassword("anything", null)).toBe(false);
    expect(await verifyPassword("anything", "plaintext")).toBe(false);
  });

  it("makes unguessable tokens and stable one-way hashes", () => {
    const t = newToken();
    expect(t.length).toBeGreaterThanOrEqual(43);
    expect(newToken()).not.toBe(t);
    expect(sha256(t)).toMatch(/^[0-9a-f]{64}$/);
    expect(keyedHash("203.0.113.9")).not.toContain("203.0.113.9");
    expect(keyedHash("203.0.113.9")).toBe(keyedHash("203.0.113.9"));
  });
});

describe("form validation", () => {
  const schemaDef = z.object({ name: zText(10), email: zEmail, agree: zChecked });
  const form = (o: Record<string, string>) => {
    const f = new FormData();
    for (const [k, v] of Object.entries(o)) f.set(k, v);
    return f;
  };

  it("returns field-level error codes that the page can translate", () => {
    const res = parseForm(schemaDef, form({ name: "", email: "nope" }));
    expect(res).toEqual({ error: fail("validation", { name: "required", email: "email", agree: "consent" }) });
    const long = parseForm(schemaDef, form({ name: "x".repeat(11), email: "a@b.co", agree: "on" }));
    expect("error" in long && long.error.fields).toEqual({ name: "too_long" });
  });

  it("normalises email and ignores framework-internal fields", () => {
    const res = parseForm(schemaDef, form({ name: " Ada ", email: "  ADA@Example.COM ", agree: "on", $ACTION_ID: "x" }));
    expect(res).toEqual({ data: { name: "Ada", email: "ada@example.com", agree: "on" } });
  });

  it("spots the honeypot", () => {
    expect(isBot(form({ company: "ACME" }))).toBe(true);
    expect(isBot(form({ company: "" }))).toBe(false);
  });
});

describe("rate limiting (embedded Postgres)", () => {
  it("allows up to the limit, then refuses", async () => {
    const key = `test:${newToken(6)}`;
    const results = [];
    for (let i = 0; i < 5; i++) results.push(await rateLimit(key, 3, 60));
    expect(results).toEqual([true, true, true, false, false]);
  });

  it("starts a fresh window once the old one has passed", async () => {
    const key = `test:${newToken(6)}`;
    expect(await rateLimit(key, 1, 60)).toBe(true);
    expect(await rateLimit(key, 1, 60)).toBe(false);
    const db = await getDb();
    const { eq } = await import("drizzle-orm");
    await db.update(schema.rateLimits).set({ windowStart: new Date(Date.now() - 120_000) }).where(eq(schema.rateLimits.key, key));
    expect(await rateLimit(key, 1, 60)).toBe(true);
  });
});

describe("who can see which student (embedded Postgres)", () => {
  it("derives relationships from the database, never from what the viewer claims", async () => {
    const db = await getDb();
    const [student, other, parent, stranger, mentor, otherMentor, admin] = await Promise.all([makeUser("student"), makeUser("student"), makeUser("parent"), makeUser("parent"), makeUser("mentor"), makeUser("mentor"), makeUser("mentor", { isAdmin: true })]);
    await db.insert(schema.familyLinks).values({ parentId: parent.id, studentId: student.id });
    await db.insert(schema.mentorAssignments).values({ mentorId: mentor.id, studentId: student.id });

    expect(await relationTo(db, parent, student.id)).toEqual({ self: false, parent: true, mentor: false });
    expect(await relationTo(db, stranger, student.id)).toEqual({ self: false, parent: false, mentor: false });
    expect(await relationTo(db, mentor, student.id)).toEqual({ self: false, parent: false, mentor: true });
    expect(await relationTo(db, otherMentor, student.id)).toEqual({ self: false, parent: false, mentor: false });
    expect(await relationTo(db, other, student.id)).toEqual({ self: false, parent: false, mentor: false });

    expect(await visibleStudentIds(db, parent)).toEqual([student.id]);
    expect(await visibleStudentIds(db, stranger)).toEqual([]);
    expect(await visibleStudentIds(db, otherMentor)).toEqual([]);
    expect(await visibleStudentIds(db, admin)).toEqual(expect.arrayContaining([student.id, other.id]));

    // The workspace loader returns nothing at all to an unrelated account.
    expect(await loadStudentWorkspace(stranger, student.id)).toBeNull();
    expect(await loadStudentWorkspace(other, student.id)).toBeNull();
    expect(await loadStudentWorkspace(otherMentor, student.id)).toBeNull();
    // Asking for a non-student id also returns nothing.
    expect(await loadStudentWorkspace(admin, parent.id)).toBeNull();

    const forParent = await loadStudentWorkspace(parent, student.id);
    expect(forParent?.student.id).toBe(student.id);
    expect(forParent?.allow("essay:read")).toBe(false);
    expect(forParent?.allow("notes:write")).toBe(false);
    const forMentor = await loadStudentWorkspace(mentor, student.id);
    expect(forMentor?.allow("notes:write")).toBe(true);
    expect(forMentor?.allow("essay:write")).toBe(false);
  });
});

describe("essay drafts (embedded Postgres)", () => {
  it("counts each essay's own versions and lists open tasks before finished ones", async () => {
    const db = await getDb();
    const student = await makeUser("student");
    const [a] = await db.insert(schema.essays).values({ studentId: student.id, title: "Essay A" }).returning();
    const [b] = await db.insert(schema.essays).values({ studentId: student.id, title: "Essay B" }).returning();
    await db.insert(schema.essayVersions).values([
      { essayId: a.id, version: 1, content: "one", wordCount: 1, createdById: student.id },
      { essayId: a.id, version: 2, content: "one two", wordCount: 2, createdById: student.id },
      { essayId: b.id, version: 1, content: "x", wordCount: 1, createdById: student.id },
    ]);
    await db.insert(schema.tasks).values([
      { studentId: student.id, title: "finished", status: "done" },
      { studentId: student.id, title: "still to do", status: "open" },
    ]);
    const data = await loadStudentWorkspace(student, student.id);
    const counts = Object.fromEntries((data?.essays ?? []).map((e) => [e.title, e.versions]));
    expect(counts).toEqual({ "Essay A": 2, "Essay B": 1 });
    expect(data?.tasks?.map((t) => t.title)).toEqual(["still to do", "finished"]);
  });
});

describe("client address, stored email copies and error logs", () => {
  it("takes the address our own proxy saw, not one the caller typed", async () => {
    const { clientIp } = await import("@/server/request");
    expect(clientIp("198.51.100.7", null)).toBe("198.51.100.7");
    // The caller sends a forged first entry; the proxy appends the real one.
    expect(clientIp("1.1.1.1, 198.51.100.7", null)).toBe("198.51.100.7");
    expect(clientIp("1.1.1.1, 2.2.2.2, 198.51.100.7", null)).toBe("198.51.100.7");
    // Two proxies in front (TRUSTED_PROXY_HOPS=2): the second from the right.
    expect(clientIp("1.1.1.1, 198.51.100.7, 10.0.0.1", null, 2)).toBe("198.51.100.7");
    expect(clientIp("198.51.100.7", null, 3)).toBe("198.51.100.7");
    expect(clientIp(null, " 198.51.100.8 ")).toBe("198.51.100.8");
    expect(clientIp(null, null)).toBe("unknown");
    expect(clientIp(" , ", null)).toBe("unknown");
  });

  it("removes sign-in and reset links from the stored copy of an email", async () => {
    const { redactTokens } = await import("@/server/email");
    const token = newToken();
    const text = `Hi Sam,\nReset your password: https://example.test/en/reset-password?token=${token}\nThanks`;
    const stored = redactTokens(text);
    expect(stored).not.toContain(token);
    expect(stored).toContain("Hi Sam,");
    expect(stored).toContain("https://example.test/en/reset-password?token=");
  });

  it("does not print query parameters when a database error is logged", async () => {
    const { logError } = await import("@/server/log");
    const seen: unknown[][] = [];
    const spy = vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => void seen.push(args));
    const cause = Object.assign(new Error('duplicate key value violates unique constraint "users_email_uq"'), { code: "23505", constraint: "users_email_uq", detail: "Key (email)=(private@example.test) already exists." });
    const err = Object.assign(new Error('Failed query: insert into "users" ("email","birth_date") values ($1,$2)\nparams: private@example.test,2010-04-02'), { cause });
    logError("signup", err);
    logError("other", new Error("plain failure"));
    spy.mockRestore();
    const printed = JSON.stringify(seen);
    expect(printed).not.toContain("private@example.test");
    expect(printed).not.toContain("2010-04-02");
    expect(printed).toContain("users_email_uq");
    expect(printed).toContain("23505");
    expect(printed).toContain("plain failure");
  });
});

describe("erasing an account", () => {
  it("removes a student and everything they wrote, and leaves other families alone", async () => {
    const { eraseUser } = await import("@/server/erase");
    const { createBooking, getOpenSlots } = await import("@/server/booking");
    const { guest, makeMentorWithAvailability } = await import("./helpers");
    const db = await getDb();
    const mentor = await makeMentorWithAvailability();
    const kid = await makeUser("student", { birthDate: "2010-01-01" });
    const parent = await makeUser("parent");
    const bystander = await makeUser("student");
    await db.insert(schema.familyLinks).values({ parentId: parent.id, studentId: kid.id });
    await db.insert(schema.mentorAssignments).values({ mentorId: mentor.id, studentId: kid.id });
    await db.insert(schema.tasks).values([{ studentId: kid.id, title: "Mine", createdById: kid.id }, { studentId: bystander.id, title: "Not mine", createdById: bystander.id }]);
    const [essay] = await db.insert(schema.essays).values({ studentId: kid.id, title: "Personal statement" }).returning();
    const [version] = await db.insert(schema.essayVersions).values({ essayId: essay.id, version: 1, content: "Private draft text", wordCount: 3, createdById: kid.id }).returning();
    await db.insert(schema.essayFeedback).values({ versionId: version.id, authorId: mentor.id, body: "Good start" });
    await db.insert(schema.sessionNotes).values({ studentId: kid.id, mentorId: mentor.id, heldOn: "2026-11-01", summary: "Met" });
    await db.insert(schema.messages).values([{ studentId: kid.id, authorId: kid.id, body: "Hi" }, { studentId: kid.id, authorId: parent.id, body: "From a parent" }, { studentId: kid.id, authorId: mentor.id, body: "From a mentor" }]);
    const slots = (await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0].slots;
    const { booking } = await createBooking({ ...guest(mentor.id, new Date(slots[40]), kid.email), userId: kid.id, notes: "I worry about my essay", country: "United States" });

    expect(await eraseUser(kid.id)).toBe("deleted");

    expect(await db.select().from(schema.users).where(eq(schema.users.id, kid.id))).toHaveLength(0);
    for (const table of [schema.tasks, schema.essays, schema.sessionNotes, schema.messages] as const) expect(await db.select().from(table).where(eq(table.studentId, kid.id))).toHaveLength(0);
    expect(await db.select().from(schema.essayVersions).where(eq(schema.essayVersions.id, version.id))).toHaveLength(0);
    expect(await db.select().from(schema.familyLinks).where(eq(schema.familyLinks.studentId, kid.id))).toHaveLength(0);
    const [b] = await db.select().from(schema.bookings).where(eq(schema.bookings.id, booking.id));
    expect(b).toMatchObject({ status: "cancelled", name: "Deleted", notes: null, country: null, userId: null });
    expect(b.email).not.toBe(kid.email);
    // Nobody else is touched.
    expect(await db.select().from(schema.users).where(eq(schema.users.id, parent.id))).toHaveLength(1);
    expect(await db.select().from(schema.tasks).where(eq(schema.tasks.studentId, bystander.id))).toHaveLength(1);
    expect(await eraseUser(kid.id)).toBe("not_found");
  });

  it("keeps a buyer's payment record without their name or address", async () => {
    const { eraseUser } = await import("@/server/erase");
    const db = await getDb();
    const parent = await makeUser("parent", { name: "Pat Example" });
    const kid = await makeUser("student");
    await db.insert(schema.familyLinks).values({ parentId: parent.id, studentId: kid.id });
    const [order] = await db.insert(schema.orders).values({ userId: parent.id, studentId: kid.id, packageSlug: "single-session", amountCents: 9500, provider: "demo", status: "paid", termsVersion: "test", termsAcceptedAt: new Date() }).returning();
    await db.insert(schema.messages).values({ studentId: kid.id, authorId: parent.id, body: "A parent's message" });
    await db.insert(schema.sessions).values({ userId: parent.id, tokenHash: sha256(newToken()), expiresAt: new Date(Date.now() + 86400_000) });

    expect(await eraseUser(parent.id)).toBe("anonymized");

    const [row] = await db.select().from(schema.users).where(eq(schema.users.id, parent.id));
    expect(row).toMatchObject({ name: "Deleted account", status: "disabled", passwordHash: null });
    expect(row.email).toMatch(/@deleted\.invalid$/);
    expect(await db.select().from(schema.orders).where(eq(schema.orders.id, order.id))).toHaveLength(1);
    expect(await db.select().from(schema.sessions).where(eq(schema.sessions.userId, parent.id))).toHaveLength(0);
    expect(await db.select().from(schema.messages).where(eq(schema.messages.authorId, parent.id))).toHaveLength(0);
    expect(await db.select().from(schema.familyLinks).where(eq(schema.familyLinks.parentId, parent.id))).toHaveLength(0);
    // The student keeps their own account.
    expect(await db.select().from(schema.users).where(eq(schema.users.id, kid.id))).toHaveLength(1);
  });

  it("refuses mentor and administrator accounts", async () => {
    const { eraseUser } = await import("@/server/erase");
    const mentor = await makeUser("mentor");
    expect(await eraseUser(mentor.id)).toBe("staff");
  });
});

describe("retention", () => {
  it("removes expired sign-ins, old email copies and old guest booking details, and keeps what is current", async () => {
    const { runRetention, REMOVED_EMAIL } = await import("@/server/retention");
    const db = await getDb();
    const mentor = await makeUser("mentor");
    const member = await makeUser("parent");
    const ago = (days: number) => new Date(Date.now() - days * 86400_000);
    const [expired] = await db.insert(schema.sessions).values({ userId: member.id, tokenHash: sha256(newToken()), expiresAt: ago(1) }).returning();
    const [live] = await db.insert(schema.sessions).values({ userId: member.id, tokenHash: sha256(newToken()), expiresAt: new Date(Date.now() + 86400_000) }).returning();
    const [oldMail] = await db.insert(schema.emailOutbox).values({ toEmail: "old@example.test", subject: "Old", body: "x", kind: "test", status: "logged", createdAt: ago(100) }).returning();
    const [newMail] = await db.insert(schema.emailOutbox).values({ toEmail: "new@example.test", subject: "New", body: "x", kind: "test", status: "logged" }).returning();
    const booking = (startsAt: Date, extra: Partial<typeof schema.bookings.$inferInsert> = {}) => ({ mentorId: mentor.id, startsAt, endsAt: new Date(startsAt.getTime() + 1800_000), status: "completed" as const, name: "Guest Person", email: "guest-old@example.test", bookerRole: "parent" as const, timezone: "UTC", notes: "About my child", manageTokenHash: sha256(newToken()), ...extra });
    const [oldGuest] = await db.insert(schema.bookings).values(booking(ago(400))).returning();
    const [recentGuest] = await db.insert(schema.bookings).values(booking(ago(30))).returning();
    const [oldClient] = await db.insert(schema.bookings).values(booking(ago(401), { userId: member.id })).returning();
    const [oldLog] = await db.insert(schema.auditLogs).values({ action: "test.old", createdAt: ago(400) }).returning();

    await runRetention();
    await runRetention();

    const has = async (table: typeof schema.sessions | typeof schema.emailOutbox | typeof schema.auditLogs, id: string) => (await db.select({ id: table.id }).from(table).where(eq(table.id, id))).length === 1;
    expect(await has(schema.sessions, expired.id)).toBe(false);
    expect(await has(schema.sessions, live.id)).toBe(true);
    expect(await has(schema.emailOutbox, oldMail.id)).toBe(false);
    expect(await has(schema.emailOutbox, newMail.id)).toBe(true);
    expect(await has(schema.auditLogs, oldLog.id)).toBe(false);
    const row = async (id: string) => (await db.select().from(schema.bookings).where(eq(schema.bookings.id, id)))[0];
    expect(await row(oldGuest.id)).toMatchObject({ name: "Removed", email: REMOVED_EMAIL, notes: null });
    expect(await row(recentGuest.id)).toMatchObject({ name: "Guest Person", notes: "About my child" });
    expect(await row(oldClient.id)).toMatchObject({ name: "Guest Person", notes: "About my child" });
  });
});

