import { eq } from "drizzle-orm";
import { founders } from "@/data/founders";
import { hashPassword } from "@/server/crypto";
import type { Db } from "./client";
import * as schema from "./schema";

/** Password for every demo account. Demo data is only ever created when SEED_DEMO=1. */
export const DEMO_PASSWORD = "trailmark-demo-2026";

/**
 * Sample accounts and availability for local development, previews and tests.
 * The `.test` addresses cannot receive mail, and nothing here is real data.
 * Idempotent: does nothing if the demo mentors already exist.
 */
export async function seedDemo(db: Db): Promise<void> {
  const existing = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, "justin@trailmark.test")).limit(1);
  if (existing.length) return;
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const mentorIds: string[] = [];
  for (const f of founders) {
    const [m] = await db
      .insert(schema.users)
      .values({ email: `${f.firstName.toLowerCase()}@trailmark.test`, name: f.name, passwordHash, role: "mentor", isAdmin: f.slug === "justin-jeon", founderSlug: f.slug, timezone: "America/New_York" })
      .returning();
    mentorIds.push(m.id);
    // Sample availability: weekday evenings and weekend mornings, Eastern Time.
    const rules = [1, 2, 3, 4].map((weekday) => ({ mentorId: m.id, weekday, startMinute: 19 * 60, endMinute: 21 * 60 + 30, timezone: "America/New_York" }));
    rules.push({ mentorId: m.id, weekday: 6, startMinute: 9 * 60, endMinute: 12 * 60, timezone: "America/New_York" }, { mentorId: m.id, weekday: 0, startMinute: 9 * 60, endMinute: 12 * 60, timezone: "America/New_York" });
    await db.insert(schema.availabilityRules).values(rules);
  }
  const [parent] = await db.insert(schema.users).values({ email: "parent@trailmark.test", name: "Demo Parent", passwordHash, role: "parent" }).returning();
  const [student] = await db.insert(schema.users).values({ email: "student@trailmark.test", name: "Demo Student", passwordHash, role: "student", birthDate: "2009-05-14", grade: "11" }).returning();
  await db.insert(schema.familyLinks).values({ parentId: parent.id, studentId: student.id });
  await db.insert(schema.mentorAssignments).values({ mentorId: mentorIds[0], studentId: student.id });
  await db.insert(schema.tasks).values([
    { studentId: student.id, title: "Take a full official practice test", detail: "Timed, in one sitting. Bring the score report to our next session.", status: "done", createdById: mentorIds[0], completedAt: new Date() },
    { studentId: student.id, title: "List ten moments for the personal statement", detail: "Small and specific is better than impressive.", createdById: mentorIds[0] },
    { studentId: student.id, title: "Run the net price calculator for three colleges", createdById: mentorIds[0] },
  ]);
  await db.insert(schema.testScores).values({ studentId: student.id, test: "ACT", kind: "practice", takenOn: "2026-11-15", total: 29, detail: "English 30 · Math 28 · Reading 31 · Science 27" });
  await db.insert(schema.sessionNotes).values({ studentId: student.id, mentorId: mentorIds[0], heldOn: "2026-11-20", summary: "Reviewed the practice test. Most missed questions were timing-related in Math.", nextSteps: "Two timed Math sections this week; log every error." });
}
