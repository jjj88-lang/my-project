"use server";
import { redirect } from "next/navigation";
import { and, eq, gt, isNull } from "drizzle-orm";
import { z } from "zod";
import { LEGAL_VERSION } from "@/content/en/legal";
import { getDictionary } from "@/i18n/dictionaries";
import { audit } from "@/server/audit";
import { createSession, destroySession, getCurrentUser, revokeAllSessions, type User } from "@/server/auth";
import { hashPassword, newToken, sha256, verifyPassword } from "@/server/crypto";
import { getDb, schema } from "@/server/db/client";
import { sendEmail } from "@/server/email";
import { env } from "@/server/env";
import { fail, isBot, ok, parseForm, zChecked, zEmail, zLocale, zText, type FormState } from "@/server/form";
import { rateLimit } from "@/server/rate-limit";
import { createFamilyInvite } from "@/server/invites";
import { ipHash } from "@/server/request";
import { ageOn, isValidTimeZone } from "@/server/time";

const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
const zPassword = z.string().min(10, "password_short").max(200, "too_long");
const zInvite = z.string().max(100).optional();

/** Link a parent and a student when the signed-in user is the person the invitation was sent to. */
async function acceptInvite(token: string | undefined, user: User): Promise<void> {
  if (!token) return;
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.authTokens)
    .where(and(eq(schema.authTokens.tokenHash, sha256(token)), eq(schema.authTokens.purpose, "family_invite"), isNull(schema.authTokens.usedAt), gt(schema.authTokens.expiresAt, new Date())))
    .limit(1);
  const invite = rows[0];
  if (!invite || !invite.meta.inviterId || invite.meta.inviteeRole !== user.role || invite.email !== user.email) return;
  const [parentId, studentId] = user.role === "parent" ? [user.id, invite.meta.inviterId] : [invite.meta.inviterId, user.id];
  await db.insert(schema.familyLinks).values({ parentId, studentId }).onConflictDoNothing();
  // Programs the parent bought before the student had an account now belong to the student.
  const waiting = await db.select({ id: schema.orders.id }).from(schema.orders).where(and(eq(schema.orders.userId, parentId), isNull(schema.orders.studentId)));
  for (const o of waiting) {
    await db.update(schema.orders).set({ studentId }).where(eq(schema.orders.id, o.id));
    await db.update(schema.enrollments).set({ studentId }).where(and(eq(schema.enrollments.orderId, o.id), isNull(schema.enrollments.studentId)));
  }
  await db.update(schema.authTokens).set({ usedAt: new Date() }).where(eq(schema.authTokens.id, invite.id));
  await audit({ actorId: user.id, action: "family.linked", entity: "user", entityId: studentId, meta: { parentId } });
}

const signUpSchema = z.object({
  role: z.enum(["parent", "student"], { error: "required" }),
  name: zText(120),
  email: zEmail,
  password: zPassword,
  birthDate: z.string().optional(),
  parentEmail: z.string().trim().toLowerCase().optional(),
  agree: zChecked,
  timezone: z.string().optional(),
  locale: zLocale,
  invite: zInvite,
});

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return fail("generic");
  const parsed = parseForm(signUpSchema, formData);
  if ("error" in parsed) return parsed.error;
  const d = parsed.data;
  let birthDate: string | undefined;
  let parentEmail: string | undefined;
  if (d.role === "student") {
    if (!d.birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(d.birthDate) || Number.isNaN(Date.parse(d.birthDate))) return fail("validation", { birthDate: "birth_date" });
    const age = ageOn(d.birthDate);
    if (age < 0 || age > 25) return fail("validation", { birthDate: "birth_date" });
    // Under 13: stop here, before anything is stored.
    if (age < 13) return fail("under_13");
    birthDate = d.birthDate;
    if (age < 18 && !d.invite) {
      const pe = zEmail.safeParse(d.parentEmail);
      if (!pe.success) return fail("validation", { parentEmail: "parent_email" });
      if (pe.data === d.email) return fail("validation", { parentEmail: "parent_email_same" });
      parentEmail = pe.data;
    }
  }
  let user: User;
  try {
    const ip = await ipHash();
    if (!(await rateLimit(`signup:${ip}`, 10, 3600))) return fail("rate");
    const db = await getDb();
    const existing = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, d.email)).limit(1);
    if (existing.length) return fail("email_taken", { email: "email_taken" });
    const passwordHash = await hashPassword(d.password);
    [user] = await db
      .insert(schema.users)
      .values({ email: d.email, name: d.name, passwordHash, role: d.role, locale: d.locale, birthDate, timezone: d.timezone && isValidTimeZone(d.timezone) ? d.timezone : "America/New_York" })
      .returning();
    await db.insert(schema.consents).values([
      { userId: user.id, kind: "terms", version: LEGAL_VERSION, ipHash: ip },
      { userId: user.id, kind: "privacy", version: LEGAL_VERSION, ipHash: ip },
    ]);
    await audit({ actorId: user.id, action: "user.signup", entity: "user", entityId: user.id, meta: { role: d.role }, ipHash: ip });
    await acceptInvite(d.invite, user);
    if (parentEmail) await createFamilyInvite(user, parentEmail, "parent", d.locale);
    await createSession(user.id);
  } catch (err) {
    console.error("signup", err);
    return fail("generic");
  }
  redirect(`/${d.locale}/dashboard`);
}

const signInSchema = z.object({ email: zEmail, password: z.string().min(1, "required").max(200), locale: zLocale, invite: zInvite });

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(signInSchema, formData);
  if ("error" in parsed) return parsed.error;
  const d = parsed.data;
  try {
    const ip = await ipHash();
    if (!(await rateLimit(`login:ip:${ip}`, 20, 900)) || !(await rateLimit(`login:email:${d.email}`, 8, 900))) return fail("rate");
    const db = await getDb();
    const rows = await db.select().from(schema.users).where(eq(schema.users.email, d.email)).limit(1);
    const user = rows[0];
    const valid = await verifyPassword(d.password, user?.passwordHash ?? null);
    if (!user || !valid || user.status !== "active") {
      await audit({ action: "user.login_failed", meta: {}, ipHash: ip });
      return fail("invalid_login");
    }
    await createSession(user.id);
    await acceptInvite(d.invite, user);
    await audit({ actorId: user.id, action: "user.login", entity: "user", entityId: user.id, ipHash: ip });
  } catch (err) {
    console.error("login", err);
    return fail("generic");
  }
  redirect(`/${d.locale}/dashboard`);
}

export async function signOut(formData: FormData): Promise<void> {
  const locale = zLocale.parse(formData.get("locale"));
  const user = await getCurrentUser();
  await destroySession();
  if (user) await audit({ actorId: user.id, action: "user.logout", entity: "user", entityId: user.id });
  redirect(`/${locale}`);
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return ok();
  const parsed = parseForm(z.object({ email: zEmail, locale: zLocale }), formData);
  if ("error" in parsed) return parsed.error;
  const { email, locale } = parsed.data;
  try {
    const ip = await ipHash();
    if (!(await rateLimit(`reset:ip:${ip}`, 6, 3600)) || !(await rateLimit(`reset:email:${email}`, 3, 3600))) return fail("rate");
    const db = await getDb();
    const rows = await db.select().from(schema.users).where(and(eq(schema.users.email, email), eq(schema.users.status, "active"))).limit(1);
    // Always answer the same way so the form cannot be used to discover who has an account.
    if (rows[0]) {
      const token = newToken();
      await db.insert(schema.authTokens).values({ tokenHash: sha256(token), purpose: "password_reset", userId: rows[0].id, email, expiresAt: new Date(Date.now() + 3600_000) });
      const t = (await getDictionary(locale)).app.emails;
      await sendEmail({ to: email, kind: "password-reset", subject: t.resetSubject, text: `${fill(t.greeting, { name: rows[0].name })}\n\n${fill(t.resetBody, { link: `${env.siteUrl}/${locale}/reset-password/${token}` })}\n\n${t.signoff}` });
      await audit({ actorId: rows[0].id, action: "user.reset_requested", entity: "user", entityId: rows[0].id, ipHash: ip });
    }
    return ok();
  } catch (err) {
    console.error("reset request", err);
    return fail("generic");
  }
}

const resetSchema = z.object({ token: z.string().min(20).max(100), password: zPassword, confirm: z.string(), locale: zLocale });

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(resetSchema, formData);
  if ("error" in parsed) return parsed.error;
  const d = parsed.data;
  if (d.password !== d.confirm) return fail("validation", { confirm: "password_mismatch" });
  try {
    const db = await getDb();
    // Claim the token in one statement so it can only ever be used once.
    const claimed = await db
      .update(schema.authTokens)
      .set({ usedAt: new Date() })
      .where(and(eq(schema.authTokens.tokenHash, sha256(d.token)), eq(schema.authTokens.purpose, "password_reset"), isNull(schema.authTokens.usedAt), gt(schema.authTokens.expiresAt, new Date())))
      .returning();
    const userId = claimed[0]?.userId;
    if (!userId) return fail("token");
    await db.update(schema.users).set({ passwordHash: await hashPassword(d.password) }).where(eq(schema.users.id, userId));
    await revokeAllSessions(userId);
    await audit({ actorId: userId, action: "user.password_reset", entity: "user", entityId: userId, ipHash: await ipHash() });
    return ok();
  } catch (err) {
    console.error("reset", err);
    return fail("generic");
  }
}
