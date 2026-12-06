import "server-only";
import { and, eq, gt, isNull } from "drizzle-orm";
import { LEGAL_VERSION } from "@/content/en/legal";
import { getDictionary } from "@/i18n/dictionaries";
import { hasLocale } from "@/i18n/config";
import { audit } from "./audit";
import type { User } from "./auth";
import { newToken, sha256 } from "./crypto";
import { getDb, schema } from "./db/client";
import { sendEmail } from "./email";
import { env } from "./env";

const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");

/**
 * Email an invitation that links a parent and a student once accepted.
 * Deliberately NOT a server action: it must only be called from server code
 * that has already established who the inviter is.
 */
export async function createFamilyInvite(inviter: User, email: string, inviteeRole: "parent" | "student", locale: string): Promise<void> {
  const db = await getDb();
  const token = newToken();
  await db.insert(schema.authTokens).values({ tokenHash: sha256(token), purpose: "family_invite", email, meta: { inviterId: inviter.id, inviteeRole }, expiresAt: new Date(Date.now() + 14 * 86400_000) });
  const t = (await getDictionary(hasLocale(locale) ? locale : "en")).app.emails;
  const link = `${env.siteUrl}/${locale}/signup?invite=${token}&role=${inviteeRole}`;
  const guardian = inviteeRole === "parent";
  await sendEmail({
    to: email,
    kind: guardian ? "guardian-invite" : "student-invite",
    subject: fill(guardian ? t.guardianSubject : t.inviteSubject, { name: inviter.name }),
    text: `${fill(guardian ? t.guardianBody : t.inviteBody, { name: inviter.name, link, privacy: `${env.siteUrl}/${locale}/legal/privacy-requests` })}\n\n${t.signoff}`,
  });
}


export interface FamilyInvite {
  id: string;
  /** The address the invitation was sent to. Only that person may accept it. */
  email: string;
  inviteeRole: "parent" | "student";
  inviterId: string;
  inviterName: string;
  inviterEmail: string;
}

/** A family invitation that is still usable: right purpose, unused, unexpired, inviter still exists. */
export async function lookupInvite(token: string | undefined | null): Promise<FamilyInvite | null> {
  if (!token || token.length < 20 || token.length > 100) return null;
  const db = await getDb();
  const [row] = await db
    .select()
    .from(schema.authTokens)
    .where(and(eq(schema.authTokens.tokenHash, sha256(token)), eq(schema.authTokens.purpose, "family_invite"), isNull(schema.authTokens.usedAt), gt(schema.authTokens.expiresAt, new Date())))
    .limit(1);
  const role = row?.meta.inviteeRole;
  if (!row || !row.meta.inviterId || (role !== "parent" && role !== "student")) return null;
  const [inviter] = await db.select({ name: schema.users.name, email: schema.users.email, status: schema.users.status }).from(schema.users).where(eq(schema.users.id, row.meta.inviterId)).limit(1);
  if (!inviter || inviter.status !== "active") return null;
  return { id: row.id, email: row.email, inviteeRole: role, inviterId: row.meta.inviterId, inviterName: inviter.name, inviterEmail: inviter.email };
}

/** True when this invitation was addressed to this person, for the role they hold. */
export const inviteMatches = (invite: FamilyInvite | null, who: { email: string; role: string }): invite is FamilyInvite =>
  !!invite && invite.email === who.email && invite.inviteeRole === who.role;

/**
 * Links a parent and a student. Call only after the invitee has seen who invited
 * them and explicitly agreed (see the signup and sign-in forms), and only when
 * inviteMatches() is true for the signed-in user.
 */
export async function linkFamily(invite: FamilyInvite, user: User, ipHash?: string): Promise<void> {
  const db = await getDb();
  // Claim the invitation first so it can be used exactly once.
  const claimed = await db.update(schema.authTokens).set({ usedAt: new Date() }).where(and(eq(schema.authTokens.id, invite.id), isNull(schema.authTokens.usedAt))).returning({ id: schema.authTokens.id });
  if (!claimed.length) return;
  const [parentId, studentId] = user.role === "parent" ? [user.id, invite.inviterId] : [invite.inviterId, user.id];
  await db.insert(schema.familyLinks).values({ parentId, studentId }).onConflictDoNothing();
  // A parent accepting a student's invitation is the guardian consenting to that student's account.
  if (user.role === "parent") await db.insert(schema.consents).values({ userId: user.id, kind: "guardian", version: LEGAL_VERSION, ipHash });
  // Programs the parent bought before the student had an account now belong to the student.
  const waiting = await db.select({ id: schema.orders.id }).from(schema.orders).where(and(eq(schema.orders.userId, parentId), isNull(schema.orders.studentId)));
  for (const o of waiting) {
    await db.update(schema.orders).set({ studentId }).where(eq(schema.orders.id, o.id));
    await db.update(schema.enrollments).set({ studentId }).where(and(eq(schema.enrollments.orderId, o.id), isNull(schema.enrollments.studentId)));
  }
  await audit({ actorId: user.id, action: "family.linked", entity: "user", entityId: studentId, meta: { parentId, acceptedBy: user.role }, ipHash });
}
