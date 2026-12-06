import "server-only";
import { getDictionary } from "@/i18n/dictionaries";
import { hasLocale } from "@/i18n/config";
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

