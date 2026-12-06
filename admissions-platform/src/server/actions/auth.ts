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
import { createFamilyInvite, inviteMatches, linkFamily, lookupInvite } from "@/server/invites";
import { ipHash } from "@/server/request";
import { ageOn, isValidTimeZone } from "@/server/time";
import { logError } from "@/server/log";

const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
const zPassword = z.string().min(10, "password_short").max(200, "too_long");
const zInvite = z.string().max(100).optional();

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
  /** Ticked on the form after the invitee has been shown who invited them. */
  linkConsent: z.string().optional(),
});

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return fail("generic");
  const parsed = parseForm(signUpSchema, formData);
  if ("error" in parsed) return parsed.error;
  const d = parsed.data;
  // An invitation counts only if it is valid, was sent to this email for this role, and the person agreed to link.
  const found = await lookupInvite(d.invite);
  if (found && d.linkConsent !== "on") return fail("validation", { linkConsent: "consent" });
  const invite = inviteMatches(found, { email: d.email, role: d.role }) ? found : null;
  if (found && !invite) return fail("invite_mismatch", { email: "invite_mismatch" });
  let birthDate: string | undefined;
  let parentEmail: string | undefined;
  if (d.role === "student") {
    if (!d.birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(d.birthDate) || Number.isNaN(Date.parse(d.birthDate))) return fail("validation", { birthDate: "birth_date" });
    const age = ageOn(d.birthDate);
    if (age < 0 || age > 25) return fail("validation", { birthDate: "birth_date" });
    // Under 13: stop here, before anything is stored.
    if (age < 13) return fail("under_13");
    birthDate = d.birthDate;
    // A minor needs a guardian: either the parent who invited them, or a parent email we will invite.
    if (age < 18 && !invite) {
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
    if (invite) await linkFamily(invite, user, ip);
    if (parentEmail) await createFamilyInvite(user, parentEmail, "parent", d.locale);
    await createSession(user.id);
  } catch (err) {
    logError("signup", err);
    return fail("generic");
  }
  redirect(`/${d.locale}/dashboard`);
}

const signInSchema = z.object({ email: zEmail, password: z.string().min(1, "required").max(200), locale: zLocale, invite: zInvite, linkConsent: z.string().optional() });

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(signInSchema, formData);
  if ("error" in parsed) return parsed.error;
  const d = parsed.data;
  try {
    const ip = await ipHash();
    // Three windows: per address, per address-and-account (the usual guessing pattern), and a higher
    // per-account ceiling, so one person hammering an email cannot easily lock its owner out.
    if (!(await rateLimit(`login:ip:${ip}`, 20, 900)) || !(await rateLimit(`login:pair:${ip}:${d.email}`, 8, 900)) || !(await rateLimit(`login:email:${d.email}`, 40, 900))) return fail("rate");
    const db = await getDb();
    const rows = await db.select().from(schema.users).where(eq(schema.users.email, d.email)).limit(1);
    const user = rows[0];
    const valid = await verifyPassword(d.password, user?.passwordHash ?? null);
    if (!user || !valid || user.status !== "active") {
      await audit({ action: "user.login_failed", meta: {}, ipHash: ip });
      return fail("invalid_login");
    }
    await createSession(user.id);
    const found = await lookupInvite(d.invite);
    if (inviteMatches(found, user) && d.linkConsent === "on") await linkFamily(found, user, ip);
    await audit({ actorId: user.id, action: "user.login", entity: "user", entityId: user.id, ipHash: ip });
  } catch (err) {
    logError("login", err);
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
    logError("reset request", err);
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
    // Any other reset links issued to this person stop working too.
    await db.update(schema.authTokens).set({ usedAt: new Date() }).where(and(eq(schema.authTokens.userId, userId), eq(schema.authTokens.purpose, "password_reset"), isNull(schema.authTokens.usedAt)));
    await audit({ actorId: userId, action: "user.password_reset", entity: "user", entityId: userId, ipHash: await ipHash() });
    return ok();
  } catch (err) {
    logError("reset", err);
    return fail("generic");
  }
}
