import { eq, inArray } from "drizzle-orm";
import { audit } from "@/server/audit";
import { getCurrentUser } from "@/server/auth";
import { getDb, schema } from "@/server/db/client";

export const dynamic = "force-dynamic";

/** A signed-in user's own records as a JSON download (data portability). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new Response("Sign in first.", { status: 401 });
  const db = await getDb();
  const { passwordHash: _omit, ...profile } = user;
  void _omit;
  const out: Record<string, unknown> = { exportedAt: new Date().toISOString(), profile };
  out.consents = await db.select({ kind: schema.consents.kind, version: schema.consents.version, grantedAt: schema.consents.grantedAt }).from(schema.consents).where(eq(schema.consents.userId, user.id));
  out.messagesWritten = await db.select({ body: schema.messages.body, createdAt: schema.messages.createdAt }).from(schema.messages).where(eq(schema.messages.authorId, user.id));
  out.orders = await db.select({ packageSlug: schema.orders.packageSlug, amountCents: schema.orders.amountCents, currency: schema.orders.currency, status: schema.orders.status, createdAt: schema.orders.createdAt, paidAt: schema.orders.paidAt }).from(schema.orders).where(eq(schema.orders.userId, user.id));
  out.bookings = await db.select({ startsAt: schema.bookings.startsAt, endsAt: schema.bookings.endsAt, status: schema.bookings.status, kind: schema.bookings.kind, topic: schema.bookings.topic, notes: schema.bookings.notes }).from(schema.bookings).where(eq(schema.bookings.userId, user.id));
  if (user.role === "student") {
    const essays = await db.select().from(schema.essays).where(eq(schema.essays.studentId, user.id));
    const versions = essays.length ? await db.select().from(schema.essayVersions).where(inArray(schema.essayVersions.essayId, essays.map((e) => e.id))) : [];
    const feedback = versions.length ? await db.select().from(schema.essayFeedback).where(inArray(schema.essayFeedback.versionId, versions.map((v) => v.id))) : [];
    out.tasks = await db.select().from(schema.tasks).where(eq(schema.tasks.studentId, user.id));
    out.essays = essays.map((e) => ({ ...e, versions: versions.filter((v) => v.essayId === e.id).map((v) => ({ version: v.version, content: v.content, wordCount: v.wordCount, createdAt: v.createdAt, feedback: feedback.filter((f) => f.versionId === v.id).map((f) => ({ body: f.body, createdAt: f.createdAt })) })) }));
    out.testScores = await db.select().from(schema.testScores).where(eq(schema.testScores.studentId, user.id));
    out.activities = await db.select().from(schema.activities).where(eq(schema.activities.studentId, user.id));
    out.sessionSummaries = await db.select({ heldOn: schema.sessionNotes.heldOn, summary: schema.sessionNotes.summary, nextSteps: schema.sessionNotes.nextSteps }).from(schema.sessionNotes).where(eq(schema.sessionNotes.studentId, user.id));
    out.progressReports = await db.select({ period: schema.progressReports.period, body: schema.progressReports.body, createdAt: schema.progressReports.createdAt }).from(schema.progressReports).where(eq(schema.progressReports.studentId, user.id));
  }
  await audit({ actorId: user.id, action: "user.data_exported", entity: "user", entityId: user.id });
  return new Response(JSON.stringify(out, null, 2), {
    headers: { "content-type": "application/json; charset=utf-8", "content-disposition": 'attachment; filename="my-data.json"', "cache-control": "no-store" },
  });
}
