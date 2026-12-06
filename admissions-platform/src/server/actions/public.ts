"use server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDictionary } from "@/i18n/dictionaries";
import { audit } from "@/server/audit";
import { newToken, sha256 } from "@/server/crypto";
import { getDb, schema } from "@/server/db/client";
import { sendEmail } from "@/server/email";
import { env } from "@/server/env";
import { fail, isBot, ok, parseForm, zChecked, zEmail, zLocale, zOptional, zText, type FormState } from "@/server/form";
import { rateLimit } from "@/server/rate-limit";
import { ipHash } from "@/server/request";

const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");

export async function subscribeNewsletter(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return ok();
  const parsed = parseForm(z.object({ email: zEmail, locale: zLocale }), formData);
  if ("error" in parsed) return parsed.error;
  try {
    const ip = await ipHash();
    if (!(await rateLimit(`newsletter:${ip}`, 5, 3600))) return fail("rate");
    const { email, locale } = parsed.data;
    const db = await getDb();
    const token = newToken();
    const existing = await db.select().from(schema.newsletterSubscribers).where(eq(schema.newsletterSubscribers.email, email)).limit(1);
    // Same response whether or not the address is already known, so the form can't be used to probe for subscribers.
    if (existing[0]?.status === "confirmed") return ok();
    if (existing[0]) await db.update(schema.newsletterSubscribers).set({ tokenHash: sha256(token), status: "pending", locale }).where(eq(schema.newsletterSubscribers.id, existing[0].id));
    else await db.insert(schema.newsletterSubscribers).values({ email, locale, tokenHash: sha256(token) });
    const t = (await getDictionary(locale)).app.emails;
    await sendEmail({ to: email, kind: "newsletter-confirm", subject: t.newsletterSubject, text: fill(t.newsletterBody, { confirm: `${env.siteUrl}/api/newsletter/confirm?token=${token}` }) });
    return ok();
  } catch (err) {
    console.error("newsletter", err);
    return fail("generic");
  }
}

const contactSchema = z.object({
  name: zText(120),
  email: zEmail,
  topic: z.enum(["general", "services", "safety", "accessibility", "data", "press", "other"], { error: "required" }),
  message: zText(4000, 10),
  consent: zChecked,
  locale: zLocale,
});

export async function sendContact(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return ok();
  const parsed = parseForm(contactSchema, formData);
  if ("error" in parsed) return parsed.error;
  try {
    const ip = await ipHash();
    if (!(await rateLimit(`contact:${ip}`, 5, 3600))) return fail("rate");
    const d = parsed.data;
    const db = await getDb();
    const [row] = await db.insert(schema.contactMessages).values({ name: d.name, email: d.email, topic: d.topic, message: d.message, locale: d.locale }).returning({ id: schema.contactMessages.id });
    await audit({ action: "contact.received", entity: "contact_message", entityId: row.id, meta: { topic: d.topic }, ipHash: ip });
    const t = (await getDictionary(d.locale)).app.emails;
    await sendEmail({ to: d.email, kind: "contact-ack", subject: t.contactSubject, text: `${fill(t.greeting, { name: d.name })}\n\n${fill(t.contactBody, { message: d.message })}\n\n${t.signoff}` });
    return ok();
  } catch (err) {
    console.error("contact", err);
    return fail("generic");
  }
}

const privacySchema = z.object({
  name: zText(120),
  email: zEmail,
  relationship: z.enum(["self", "parent", "other"], { error: "required" }),
  kind: z.enum(["access", "correct", "delete", "other"], { error: "required" }),
  details: zOptional(2000),
  locale: zLocale,
});

export async function sendPrivacyRequest(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return ok();
  const parsed = parseForm(privacySchema, formData);
  if ("error" in parsed) return parsed.error;
  try {
    const ip = await ipHash();
    if (!(await rateLimit(`privacy:${ip}`, 5, 3600))) return fail("rate");
    const d = parsed.data;
    const db = await getDb();
    const [row] = await db.insert(schema.privacyRequests).values({ name: d.name, email: d.email, relationship: d.relationship, kind: d.kind, details: d.details }).returning({ id: schema.privacyRequests.id });
    await audit({ action: "privacy.request", entity: "privacy_request", entityId: row.id, meta: { kind: d.kind }, ipHash: ip });
    return ok();
  } catch (err) {
    console.error("privacy request", err);
    return fail("generic");
  }
}
