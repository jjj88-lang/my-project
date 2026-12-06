import "server-only";
import { and, eq, gt, or } from "drizzle-orm";
import { getDb, schema } from "./db/client";

export type EraseResult = "deleted" | "anonymized" | "not_found" | "staff";

/**
 * Removes a student's or parent's account and personal data, to carry out a
 * confirmed deletion request. Deliberately NOT a server action: call it only
 * from server code that has already checked the caller is an administrator.
 *
 * What goes: the account, sign-in sessions, family links, the student's
 * workspace (tasks, essays and their versions and feedback, scores, activities,
 * session notes, progress reports, the message thread), messages the person
 * wrote in other threads, their contact-form messages, newsletter subscription,
 * stored email copies and pending invitations. Upcoming bookings are cancelled
 * and the details typed into every booking are blanked.
 *
 * What stays, without a name or email address: payment records (orders and
 * enrollments), which accounting rules require, the record of terms accepted
 * with them, and the audit log, which holds ids and hashed addresses only.
 * When the person paid for something, their account row is kept as an
 * anonymous, disabled placeholder so those records still point somewhere.
 *
 * The deletion request itself (privacy_requests) is kept as proof it was handled.
 */
export async function eraseUser(userId: string): Promise<EraseResult> {
  const db = await getDb();
  return db.transaction(async (tx) => {
    const [u] = await tx.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
    if (!u) return "not_found";
    // Mentor and administrator accounts hold other people's records; removing one is a manual decision.
    if (u.role === "mentor" || u.isAdmin) return "staff";
    const now = new Date();
    const placeholder = `deleted-${u.id}@deleted.invalid`;
    const theirs = or(eq(schema.bookings.userId, u.id), eq(schema.bookings.email, u.email), eq(schema.bookings.studentId, u.id));

    // Bookings: free any upcoming time, then blank what was typed into the form.
    await tx.update(schema.bookings).set({ status: "cancelled", cancelledAt: now }).where(and(theirs, eq(schema.bookings.status, "confirmed"), gt(schema.bookings.startsAt, now)));
    await tx.update(schema.bookings).set({ notes: null, country: null, studentGrade: null, topic: null }).where(theirs);
    await tx.update(schema.bookings).set({ name: "Deleted", email: placeholder }).where(or(eq(schema.bookings.userId, u.id), eq(schema.bookings.email, u.email)));

    // The student's workspace. (Versions and feedback go with their essay.)
    await tx.delete(schema.essays).where(eq(schema.essays.studentId, u.id));
    await tx.delete(schema.tasks).where(eq(schema.tasks.studentId, u.id));
    await tx.delete(schema.testScores).where(eq(schema.testScores.studentId, u.id));
    await tx.delete(schema.activities).where(eq(schema.activities.studentId, u.id));
    await tx.delete(schema.sessionNotes).where(eq(schema.sessionNotes.studentId, u.id));
    await tx.delete(schema.progressReports).where(eq(schema.progressReports.studentId, u.id));
    await tx.delete(schema.messages).where(or(eq(schema.messages.studentId, u.id), eq(schema.messages.authorId, u.id)));
    await tx.delete(schema.mentorAssignments).where(eq(schema.mentorAssignments.studentId, u.id));
    await tx.delete(schema.familyLinks).where(or(eq(schema.familyLinks.parentId, u.id), eq(schema.familyLinks.studentId, u.id)));

    // Sign-in and anything addressed to them.
    await tx.delete(schema.sessions).where(eq(schema.sessions.userId, u.id));
    await tx.delete(schema.authTokens).where(or(eq(schema.authTokens.userId, u.id), eq(schema.authTokens.email, u.email)));
    await tx.delete(schema.contactMessages).where(eq(schema.contactMessages.email, u.email));
    await tx.delete(schema.newsletterSubscribers).where(eq(schema.newsletterSubscribers.email, u.email));
    await tx.delete(schema.emailOutbox).where(eq(schema.emailOutbox.toEmail, u.email));

    const paid = await tx.select({ id: schema.orders.id }).from(schema.orders).where(eq(schema.orders.userId, u.id)).limit(1);
    if (paid.length) {
      await tx
        .update(schema.users)
        .set({ name: "Deleted account", email: placeholder, passwordHash: null, birthDate: null, grade: null, country: null, status: "disabled" })
        .where(eq(schema.users.id, u.id));
      return "anonymized";
    }
    await tx.delete(schema.users).where(eq(schema.users.id, u.id));
    return "deleted";
  });
}
