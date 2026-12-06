import { getDb, schema } from "@/server/db/client";

let n = 0;
const next = () => `${Date.now()}-${++n}`;

export async function makeUser(role: "student" | "parent" | "mentor", extra: Partial<typeof schema.users.$inferInsert> = {}) {
  const db = await getDb();
  const [u] = await db.insert(schema.users).values({ email: `${role}-${next()}@example.test`, name: `Test ${role}`, role, ...extra }).returning();
  return u;
}

/** A mentor who is available every day, 08:00–22:00 UTC. */
export async function makeMentorWithAvailability() {
  const db = await getDb();
  const mentor = await makeUser("mentor", { timezone: "UTC" });
  await db.insert(schema.availabilityRules).values([0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ mentorId: mentor.id, weekday, startMinute: 8 * 60, endMinute: 22 * 60, timezone: "UTC" })));
  return mentor;
}

export const guest = (mentorId: string, startsAt: Date, email = `guest-${next()}@example.test`) => ({ mentorId, startsAt, kind: "intro" as const, name: "Guest", email, bookerRole: "parent" as const, timezone: "UTC", locale: "en" });
