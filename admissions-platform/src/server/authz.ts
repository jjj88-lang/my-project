import { and, eq } from "drizzle-orm";
import type { Db } from "./db/client";
import * as schema from "./db/schema";

/**
 * Authorization rules for everything that belongs to a student.
 * `can()` is a pure function so the whole matrix can be unit-tested;
 * every server action and page calls it before touching data.
 */
export interface Viewer {
  id: string;
  role: schema.Role;
  isAdmin: boolean;
}
/** How the viewer is related to one particular student. */
export interface Relation {
  self: boolean;
  parent: boolean;
  mentor: boolean;
}

export type Permission =
  | "student:view"
  | "tasks:view"
  | "tasks:create"
  | "tasks:toggle"
  | "tasks:delete"
  | "essays:list"
  | "essay:read"
  | "essay:write"
  | "essay:share"
  | "feedback:write"
  | "scores:view"
  | "scores:write"
  | "activities:view"
  | "activities:write"
  | "notes:view"
  | "notes:write"
  | "reports:view"
  | "reports:write"
  | "messages:view"
  | "messages:write";

const SELF: Permission[] = ["student:view", "tasks:view", "tasks:create", "tasks:toggle", "essays:list", "essay:read", "essay:write", "essay:share", "scores:view", "scores:write", "activities:view", "activities:write", "notes:view", "reports:view", "messages:view", "messages:write"];
// Parents see progress, not drafts: "essay:read" is granted separately, only when the student has shared that essay.
const PARENT: Permission[] = ["student:view", "tasks:view", "essays:list", "scores:view", "activities:view", "notes:view", "reports:view", "messages:view", "messages:write"];
// Mentors read and give feedback. Nobody but the student can author essay text ("essay:write").
const MENTOR: Permission[] = ["student:view", "tasks:view", "tasks:create", "tasks:toggle", "tasks:delete", "essays:list", "essay:read", "feedback:write", "scores:view", "activities:view", "notes:view", "notes:write", "reports:view", "reports:write", "messages:view", "messages:write"];
const ADMIN: Permission[] = [...new Set([...MENTOR])];

export function can(viewer: Viewer, rel: Relation, permission: Permission, ctx: { essayShared?: boolean } = {}): boolean {
  if (rel.self && viewer.role === "student" && SELF.includes(permission)) return true;
  if (rel.mentor && viewer.role === "mentor" && MENTOR.includes(permission)) return true;
  if (viewer.isAdmin && ADMIN.includes(permission)) return true;
  if (rel.parent && viewer.role === "parent") {
    if (PARENT.includes(permission)) return true;
    if (permission === "essay:read") return ctx.essayShared === true;
  }
  return false;
}

export async function relationTo(db: Db, viewer: Viewer, studentId: string): Promise<Relation> {
  const self = viewer.id === studentId;
  let parent = false;
  let mentor = false;
  if (viewer.role === "parent") {
    const r = await db.select({ s: schema.familyLinks.studentId }).from(schema.familyLinks).where(and(eq(schema.familyLinks.parentId, viewer.id), eq(schema.familyLinks.studentId, studentId))).limit(1);
    parent = r.length > 0;
  }
  if (viewer.role === "mentor") {
    const r = await db.select({ s: schema.mentorAssignments.studentId }).from(schema.mentorAssignments).where(and(eq(schema.mentorAssignments.mentorId, viewer.id), eq(schema.mentorAssignments.studentId, studentId))).limit(1);
    mentor = r.length > 0;
  }
  return { self, parent, mentor };
}

/** Student ids this viewer may open, for list pages. */
export async function visibleStudentIds(db: Db, viewer: Viewer): Promise<string[]> {
  if (viewer.role === "student") return [viewer.id];
  if (viewer.role === "parent") {
    const r = await db.select({ id: schema.familyLinks.studentId }).from(schema.familyLinks).where(eq(schema.familyLinks.parentId, viewer.id));
    return r.map((x) => x.id);
  }
  if (viewer.isAdmin) {
    const r = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.role, "student"));
    return r.map((x) => x.id);
  }
  const r = await db.select({ id: schema.mentorAssignments.studentId }).from(schema.mentorAssignments).where(eq(schema.mentorAssignments.mentorId, viewer.id));
  return r.map((x) => x.id);
}
