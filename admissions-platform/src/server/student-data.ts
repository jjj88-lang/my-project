import "server-only";
import { and, asc, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { can, relationTo, type Permission, type Viewer } from "./authz";
import { getDb, schema } from "./db/client";

/**
 * Everything a viewer is allowed to see about one student, and nothing else.
 * Sections the viewer lacks permission for come back as null, so pages cannot
 * accidentally render data they were never given.
 */
export async function loadStudentWorkspace(viewer: Viewer, studentId: string) {
  const db = await getDb();
  const rel = await relationTo(db, viewer, studentId);
  const allow = (p: Permission) => can(viewer, rel, p);
  if (!allow("student:view")) return null;
  const [student] = await db.select({ id: schema.users.id, name: schema.users.name, grade: schema.users.grade, role: schema.users.role }).from(schema.users).where(eq(schema.users.id, studentId)).limit(1);
  if (!student || student.role !== "student") return null;

  const mentors = await db
    .select({ id: schema.users.id, name: schema.users.name })
    .from(schema.mentorAssignments)
    .innerJoin(schema.users, eq(schema.users.id, schema.mentorAssignments.mentorId))
    .where(eq(schema.mentorAssignments.studentId, studentId));
  const parents = await db.select({ id: schema.familyLinks.parentId }).from(schema.familyLinks).where(eq(schema.familyLinks.studentId, studentId));
  const enrollments = await db.select().from(schema.enrollments).where(eq(schema.enrollments.studentId, studentId)).orderBy(desc(schema.enrollments.createdAt));
  const upcoming = await db
    .select({ id: schema.bookings.id, startsAt: schema.bookings.startsAt, endsAt: schema.bookings.endsAt, kind: schema.bookings.kind, mentorName: schema.users.name })
    .from(schema.bookings)
    .innerJoin(schema.users, eq(schema.users.id, schema.bookings.mentorId))
    .where(and(eq(schema.bookings.studentId, studentId), eq(schema.bookings.status, "confirmed"), gte(schema.bookings.startsAt, new Date())))
    .orderBy(asc(schema.bookings.startsAt));

  const tasks = allow("tasks:view") ? await db.select().from(schema.tasks).where(eq(schema.tasks.studentId, studentId)).orderBy(desc(schema.tasks.status), asc(schema.tasks.dueDate), desc(schema.tasks.createdAt)) : null;
  const essays = allow("essays:list")
    ? await db
        .select({
          id: schema.essays.id,
          title: schema.essays.title,
          college: schema.essays.college,
          status: schema.essays.status,
          sharedWithParents: schema.essays.sharedWithParents,
          updatedAt: schema.essays.updatedAt,
          // Table names are written out: inside a subquery, unqualified column names would both resolve to the inner table.
          versions: sql<number>`(select count(*)::int from "essay_versions" v where v."essay_id" = "essays"."id")`,
        })
        .from(schema.essays)
        .where(eq(schema.essays.studentId, studentId))
        .orderBy(desc(schema.essays.updatedAt))
    : null;
  const scores = allow("scores:view") ? await db.select().from(schema.testScores).where(eq(schema.testScores.studentId, studentId)).orderBy(desc(schema.testScores.takenOn)) : null;
  const activities = allow("activities:view") ? await db.select().from(schema.activities).where(eq(schema.activities.studentId, studentId)).orderBy(asc(schema.activities.createdAt)) : null;
  const notes = allow("notes:view")
    ? await db
        .select({ id: schema.sessionNotes.id, heldOn: schema.sessionNotes.heldOn, summary: schema.sessionNotes.summary, nextSteps: schema.sessionNotes.nextSteps, mentorName: schema.users.name })
        .from(schema.sessionNotes)
        .innerJoin(schema.users, eq(schema.users.id, schema.sessionNotes.mentorId))
        .where(eq(schema.sessionNotes.studentId, studentId))
        .orderBy(desc(schema.sessionNotes.heldOn))
    : null;
  const reports = allow("reports:view")
    ? await db
        .select({ id: schema.progressReports.id, period: schema.progressReports.period, body: schema.progressReports.body, createdAt: schema.progressReports.createdAt, mentorName: schema.users.name })
        .from(schema.progressReports)
        .innerJoin(schema.users, eq(schema.users.id, schema.progressReports.mentorId))
        .where(eq(schema.progressReports.studentId, studentId))
        .orderBy(desc(schema.progressReports.createdAt))
    : null;
  const messages = allow("messages:view")
    ? await db
        .select({ id: schema.messages.id, body: schema.messages.body, createdAt: schema.messages.createdAt, authorId: schema.messages.authorId, authorName: schema.users.name, authorRole: schema.users.role })
        .from(schema.messages)
        .innerJoin(schema.users, eq(schema.users.id, schema.messages.authorId))
        .where(eq(schema.messages.studentId, studentId))
        .orderBy(asc(schema.messages.createdAt))
        .limit(200)
    : null;
  const creatorIds = [...new Set((tasks ?? []).map((t) => t.createdById).filter((x): x is string => Boolean(x)))];
  const creators = creatorIds.length ? await db.select({ id: schema.users.id, name: schema.users.name }).from(schema.users).where(inArray(schema.users.id, creatorIds)) : [];

  return { student, rel, allow, mentors, hasParent: parents.length > 0, enrollments, upcoming, tasks, essays, scores, activities, notes, reports, messages, creators: new Map(creators.map((c) => [c.id, c.name])) };
}

export type StudentWorkspaceData = NonNullable<Awaited<ReturnType<typeof loadStudentWorkspace>>>;
