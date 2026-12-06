"use server";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { audit } from "@/server/audit";
import { getCurrentUser, revokeAllSessions, createSession, type User } from "@/server/auth";
import { can, relationTo, type Permission } from "@/server/authz";
import { hashPassword, verifyPassword } from "@/server/crypto";
import { getDb, schema, type Db } from "@/server/db/client";
import { eraseUser } from "@/server/erase";
import { fail, ok, parseForm, zChecked, zEmail, zLocale, zOptional, zText, type FormState } from "@/server/form";
import { createFamilyInvite } from "@/server/invites";
import { rateLimit } from "@/server/rate-limit";
import { isValidTimeZone } from "@/server/time";

const zId = z.uuid();
const zDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "required");
const zDateOptional = z.string().optional().transform((v) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined));
const zInt = (min: number, max: number) => z.coerce.number().int().min(min).max(max);
const zIntOptional = (min: number, max: number) => z.union([z.literal(""), z.undefined(), zInt(min, max)]).transform((v) => (typeof v === "number" ? v : undefined));

async function me(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/en/login");
  return user;
}

/** Resolve the signed-in user and check one permission against one student. Fails closed with a 404. */
async function guard(studentId: unknown, permission: Permission, ctx: { essayShared?: boolean } = {}): Promise<{ user: User; db: Db; studentId: string }> {
  const user = await me();
  const id = zId.safeParse(studentId);
  if (!id.success) notFound();
  const db = await getDb();
  const rel = await relationTo(db, user, id.data);
  if (!can(user, rel, permission, ctx)) {
    await audit({ actorId: user.id, action: "authz.denied", entity: "student", entityId: id.data, meta: { permission } });
    notFound();
  }
  return { user, db, studentId: id.data };
}

function parse<T extends z.ZodType>(schemaDef: T, formData: FormData): z.infer<T> {
  const res = parseForm(schemaDef, formData);
  if ("error" in res) notFound();
  return res.data;
}
const refresh = () => revalidatePath("/[locale]/dashboard", "layout");

// ---- Tasks ----
export async function addTask(formData: FormData): Promise<void> {
  const d = parse(z.object({ studentId: zId, title: zText(200), detail: zOptional(1000), dueDate: zDateOptional }), formData);
  const { user, db, studentId } = await guard(d.studentId, "tasks:create");
  await db.insert(schema.tasks).values({ studentId, title: d.title, detail: d.detail, dueDate: d.dueDate, createdById: user.id });
  refresh();
}

export async function toggleTask(formData: FormData): Promise<void> {
  const { taskId } = parse(z.object({ taskId: zId }), formData);
  const db0 = await getDb();
  const [task] = await db0.select().from(schema.tasks).where(eq(schema.tasks.id, taskId)).limit(1);
  if (!task) notFound();
  const { db } = await guard(task.studentId, "tasks:toggle");
  const done = task.status === "open";
  await db.update(schema.tasks).set({ status: done ? "done" : "open", completedAt: done ? new Date() : null }).where(eq(schema.tasks.id, taskId));
  refresh();
}

export async function deleteTask(formData: FormData): Promise<void> {
  const { taskId } = parse(z.object({ taskId: zId }), formData);
  const db0 = await getDb();
  const [task] = await db0.select().from(schema.tasks).where(eq(schema.tasks.id, taskId)).limit(1);
  if (!task) notFound();
  const { db } = await guard(task.studentId, "tasks:delete");
  await db.delete(schema.tasks).where(eq(schema.tasks.id, taskId));
  refresh();
}

// ---- Essays ----
export async function createEssay(formData: FormData): Promise<void> {
  const d = parse(z.object({ studentId: zId, title: zText(160), college: zOptional(120), prompt: zOptional(2000), locale: zLocale }), formData);
  const { db, studentId } = await guard(d.studentId, "essay:write");
  const [essay] = await db.insert(schema.essays).values({ studentId, title: d.title, college: d.college, prompt: d.prompt }).returning({ id: schema.essays.id });
  redirect(`/${d.locale}/dashboard/essays/${essay.id}`);
}

async function essayOf(essayId: string) {
  const db = await getDb();
  const [essay] = await db.select().from(schema.essays).where(eq(schema.essays.id, essayId)).limit(1);
  if (!essay) notFound();
  return essay;
}

export async function saveEssayVersion(formData: FormData): Promise<void> {
  const d = parse(z.object({ essayId: zId, content: z.string().trim().min(1).max(30000) }), formData);
  const essay = await essayOf(d.essayId);
  // Only the student who owns the essay can ever author its text.
  const { user, db } = await guard(essay.studentId, "essay:write");
  await db.transaction(async (tx) => {
    const [{ next }] = await tx.select({ next: sql<number>`coalesce(max(${schema.essayVersions.version}), 0)::int + 1` }).from(schema.essayVersions).where(eq(schema.essayVersions.essayId, essay.id));
    await tx.insert(schema.essayVersions).values({ essayId: essay.id, version: next, content: d.content, wordCount: d.content.split(/\s+/).filter(Boolean).length, createdById: user.id });
    await tx.update(schema.essays).set({ updatedAt: new Date() }).where(eq(schema.essays.id, essay.id));
  });
  refresh();
}

export async function setEssayShare(formData: FormData): Promise<void> {
  const d = parse(z.object({ essayId: zId, shared: z.enum(["true", "false"]) }), formData);
  const essay = await essayOf(d.essayId);
  const { user, db } = await guard(essay.studentId, "essay:share");
  await db.update(schema.essays).set({ sharedWithParents: d.shared === "true" }).where(eq(schema.essays.id, essay.id));
  await audit({ actorId: user.id, action: "essay.share_changed", entity: "essay", entityId: essay.id, meta: { shared: d.shared === "true" } });
  refresh();
}

export async function setEssayStatus(formData: FormData): Promise<void> {
  const d = parse(z.object({ essayId: zId, status: z.enum(["draft", "in_review", "final"]) }), formData);
  const essay = await essayOf(d.essayId);
  const user = await me();
  const db = await getDb();
  const rel = await relationTo(db, user, essay.studentId);
  if (!can(user, rel, "essay:write") && !can(user, rel, "feedback:write")) notFound();
  await db.update(schema.essays).set({ status: d.status, updatedAt: new Date() }).where(eq(schema.essays.id, essay.id));
  refresh();
}

export async function addFeedback(formData: FormData): Promise<void> {
  const d = parse(z.object({ versionId: zId, body: zText(6000) }), formData);
  const db0 = await getDb();
  const [version] = await db0.select().from(schema.essayVersions).where(eq(schema.essayVersions.id, d.versionId)).limit(1);
  if (!version) notFound();
  const essay = await essayOf(version.essayId);
  const { user, db } = await guard(essay.studentId, "feedback:write");
  await db.insert(schema.essayFeedback).values({ versionId: version.id, authorId: user.id, body: d.body });
  refresh();
}

// ---- Scores and activities ----
export async function addScore(formData: FormData): Promise<void> {
  const d = parse(z.object({ studentId: zId, test: z.enum(["SAT", "ACT", "PSAT", "AP", "IB", "TOEFL", "IELTS", "Other"]), kind: z.enum(["official", "practice"]), takenOn: zDate, total: zInt(0, 1600), detail: zOptional(300) }), formData);
  const { db, studentId } = await guard(d.studentId, "scores:write");
  await db.insert(schema.testScores).values({ studentId, test: d.test, kind: d.kind, takenOn: d.takenOn, total: d.total, detail: d.detail });
  refresh();
}

export async function deleteScore(formData: FormData): Promise<void> {
  const { id } = parse(z.object({ id: zId }), formData);
  const db0 = await getDb();
  const [row] = await db0.select().from(schema.testScores).where(eq(schema.testScores.id, id)).limit(1);
  if (!row) notFound();
  const { db } = await guard(row.studentId, "scores:write");
  await db.delete(schema.testScores).where(eq(schema.testScores.id, id));
  refresh();
}

export async function addActivity(formData: FormData): Promise<void> {
  const d = parse(z.object({ studentId: zId, name: zText(120), role: zOptional(120), description: zOptional(600), hoursPerWeek: zIntOptional(0, 100), weeksPerYear: zIntOptional(0, 52), grades: zOptional(40) }), formData);
  const { db, studentId } = await guard(d.studentId, "activities:write");
  await db.insert(schema.activities).values({ studentId, name: d.name, role: d.role, description: d.description, hoursPerWeek: d.hoursPerWeek, weeksPerYear: d.weeksPerYear, grades: d.grades });
  refresh();
}

export async function deleteActivity(formData: FormData): Promise<void> {
  const { id } = parse(z.object({ id: zId }), formData);
  const db0 = await getDb();
  const [row] = await db0.select().from(schema.activities).where(eq(schema.activities.id, id)).limit(1);
  if (!row) notFound();
  const { db } = await guard(row.studentId, "activities:write");
  await db.delete(schema.activities).where(eq(schema.activities.id, id));
  refresh();
}

// ---- Mentor records ----
export async function addNote(formData: FormData): Promise<void> {
  const d = parse(z.object({ studentId: zId, heldOn: zDate, summary: zText(3000), nextSteps: zOptional(2000) }), formData);
  const { user, db, studentId } = await guard(d.studentId, "notes:write");
  await db.insert(schema.sessionNotes).values({ studentId, mentorId: user.id, heldOn: d.heldOn, summary: d.summary, nextSteps: d.nextSteps });
  refresh();
}

export async function addReport(formData: FormData): Promise<void> {
  const d = parse(z.object({ studentId: zId, period: zText(60), body: zText(8000) }), formData);
  const { user, db, studentId } = await guard(d.studentId, "reports:write");
  await db.insert(schema.progressReports).values({ studentId, mentorId: user.id, period: d.period, body: d.body });
  await audit({ actorId: user.id, action: "report.published", entity: "student", entityId: studentId });
  refresh();
}

export async function sendMessage(formData: FormData): Promise<void> {
  const d = parse(z.object({ studentId: zId, body: zText(3000) }), formData);
  const { user, db, studentId } = await guard(d.studentId, "messages:write");
  if (!(await rateLimit(`msg:${user.id}`, 30, 3600))) return;
  await db.insert(schema.messages).values({ studentId, authorId: user.id, body: d.body });
  refresh();
}

// ---- Parent ----
export async function inviteStudent(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await me();
  if (user.role !== "parent") return fail("forbidden");
  const parsed = parseForm(z.object({ email: zEmail, locale: zLocale }), formData);
  if ("error" in parsed) return parsed.error;
  if (parsed.data.email === user.email) return fail("validation", { email: "parent_email_same" });
  if (!(await rateLimit(`invite:${user.id}`, 5, 86400))) return fail("rate");
  await createFamilyInvite(user, parsed.data.email, "student", parsed.data.locale);
  await audit({ actorId: user.id, action: "family.invite_sent", meta: { role: "student" } });
  return ok();
}

// ---- Account ----
export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await me();
  const parsed = parseForm(z.object({ name: zText(120), timezone: z.string().refine(isValidTimeZone, "required"), locale: zLocale }), formData);
  if ("error" in parsed) return parsed.error;
  const db = await getDb();
  await db.update(schema.users).set({ name: parsed.data.name, timezone: parsed.data.timezone, locale: parsed.data.locale }).where(eq(schema.users.id, user.id));
  refresh();
  return ok();
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await me();
  const parsed = parseForm(z.object({ current: z.string().min(1, "required"), password: z.string().min(10, "password_short").max(200, "too_long") }), formData);
  if ("error" in parsed) return parsed.error;
  if (!(await rateLimit(`pw:${user.id}`, 8, 3600))) return fail("rate");
  if (!(await verifyPassword(parsed.data.current, user.passwordHash))) return fail("validation", { current: "invalid_login" });
  const db = await getDb();
  await db.update(schema.users).set({ passwordHash: await hashPassword(parsed.data.password) }).where(eq(schema.users.id, user.id));
  // Sign out every device, then sign this one back in.
  await revokeAllSessions(user.id);
  await createSession(user.id);
  await audit({ actorId: user.id, action: "user.password_changed", entity: "user", entityId: user.id });
  return ok();
}

// ---- Mentor ----
async function mentor(): Promise<User> {
  const user = await me();
  if (user.role !== "mentor") notFound();
  return user;
}

export async function addAvailability(formData: FormData): Promise<void> {
  const user = await mentor();
  const d = parse(z.object({ weekday: zInt(0, 6), start: z.string().regex(/^\d{2}:\d{2}$/), end: z.string().regex(/^\d{2}:\d{2}$/) }), formData);
  const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
  const [startMinute, endMinute] = [toMin(d.start), toMin(d.end)];
  if (endMinute - startMinute < 30 || endMinute > 24 * 60) return;
  const db = await getDb();
  await db.insert(schema.availabilityRules).values({ mentorId: user.id, weekday: d.weekday, startMinute, endMinute, timezone: user.timezone });
  await audit({ actorId: user.id, action: "availability.added" });
  refresh();
}

export async function removeAvailability(formData: FormData): Promise<void> {
  const user = await mentor();
  const { id } = parse(z.object({ id: zId }), formData);
  const db = await getDb();
  await db.delete(schema.availabilityRules).where(and(eq(schema.availabilityRules.id, id), eq(schema.availabilityRules.mentorId, user.id)));
  refresh();
}

export async function setMeetingUrl(formData: FormData): Promise<void> {
  const user = await mentor();
  const { meetingUrl } = parse(z.object({ meetingUrl: z.union([z.literal(""), z.url().startsWith("https://").max(300)]) }), formData);
  const db = await getDb();
  await db.update(schema.users).set({ meetingUrl: meetingUrl || null }).where(eq(schema.users.id, user.id));
  refresh();
}

export async function markBooking(formData: FormData): Promise<void> {
  const user = await mentor();
  const d = parse(z.object({ id: zId, status: z.enum(["completed", "no_show"]) }), formData);
  const db = await getDb();
  await db.transaction(async (tx) => {
    const own = user.isAdmin ? undefined : eq(schema.bookings.mentorId, user.id);
    const [b] = await tx.update(schema.bookings).set({ status: d.status }).where(and(eq(schema.bookings.id, d.id), eq(schema.bookings.status, "confirmed"), own)).returning();
    // A held (or missed) paid session uses one session from the enrollment.
    if (b?.enrollmentId) await tx.update(schema.enrollments).set({ sessionsUsed: sql`least(${schema.enrollments.sessionsUsed} + 1, ${schema.enrollments.sessionsTotal})` }).where(eq(schema.enrollments.id, b.enrollmentId));
  });
  await audit({ actorId: user.id, action: `booking.${d.status}`, entity: "booking", entityId: d.id });
  refresh();
}

// ---- Admin ----
async function admin(): Promise<User> {
  const user = await me();
  if (!user.isAdmin) {
    await audit({ actorId: user.id, action: "authz.denied", meta: { permission: "admin" } });
    notFound();
  }
  return user;
}

export async function assignMentor(formData: FormData): Promise<void> {
  const user = await admin();
  const d = parse(z.object({ studentId: zId, mentorId: zId, remove: z.string().optional() }), formData);
  const db = await getDb();
  const [m] = await db.select({ role: schema.users.role }).from(schema.users).where(eq(schema.users.id, d.mentorId)).limit(1);
  const [s] = await db.select({ role: schema.users.role }).from(schema.users).where(eq(schema.users.id, d.studentId)).limit(1);
  if (m?.role !== "mentor" || s?.role !== "student") notFound();
  if (d.remove) await db.delete(schema.mentorAssignments).where(and(eq(schema.mentorAssignments.mentorId, d.mentorId), eq(schema.mentorAssignments.studentId, d.studentId)));
  else await db.insert(schema.mentorAssignments).values({ mentorId: d.mentorId, studentId: d.studentId }).onConflictDoNothing();
  await audit({ actorId: user.id, action: d.remove ? "mentor.unassigned" : "mentor.assigned", entity: "student", entityId: d.studentId, meta: { mentorId: d.mentorId } });
  refresh();
}

export async function setUserStatus(formData: FormData): Promise<void> {
  const user = await admin();
  const d = parse(z.object({ userId: zId, status: z.enum(["active", "disabled"]) }), formData);
  if (d.userId === user.id) return;
  const db = await getDb();
  await db.update(schema.users).set({ status: d.status }).where(eq(schema.users.id, d.userId));
  if (d.status === "disabled") await revokeAllSessions(d.userId);
  await audit({ actorId: user.id, action: `user.${d.status}`, entity: "user", entityId: d.userId });
  refresh();
}

export async function markHandled(formData: FormData): Promise<void> {
  const user = await admin();
  const d = parse(z.object({ id: zId, kind: z.enum(["contact", "privacy"]) }), formData);
  const db = await getDb();
  if (d.kind === "contact") await db.update(schema.contactMessages).set({ status: "handled" }).where(eq(schema.contactMessages.id, d.id));
  else await db.update(schema.privacyRequests).set({ status: "done" }).where(eq(schema.privacyRequests.id, d.id));
  await audit({ actorId: user.id, action: `${d.kind}.handled`, entityId: d.id });
  refresh();
}

/** Carries out a confirmed deletion request. The administrator types the account's email address and confirms. */
export async function eraseAccount(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await admin();
  const parsed = parseForm(z.object({ email: zEmail, confirm: zChecked }), formData);
  if ("error" in parsed) return parsed.error;
  const db = await getDb();
  const [target] = await db.select({ id: schema.users.id, role: schema.users.role }).from(schema.users).where(eq(schema.users.email, parsed.data.email)).limit(1);
  if (!target) return fail("not_found", { email: "not_found" });
  const result = await eraseUser(target.id);
  if (result === "staff") return fail("erase_staff", { email: "erase_staff" });
  if (result === "not_found") return fail("not_found", { email: "not_found" });
  // The audit entry records that it happened and to which id, never the name or address that was removed.
  await audit({ actorId: user.id, action: "user.erased", entity: "user", entityId: target.id, meta: { role: target.role, result } });
  refresh();
  return ok();
}
