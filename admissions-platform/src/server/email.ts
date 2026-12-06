import "server-only";
import { brand } from "@/brand.config";
import { getDb, schema } from "./db/client";
import { env } from "./env";
import { logError } from "@/server/log";

export interface OutgoingEmail {
  to: string;
  subject: string;
  text: string;
  kind: string;
}

/** Removes sign-in, reset, invitation and booking tokens (long random strings) from text. */
export const redactTokens = (text: string) => text.replace(/[A-Za-z0-9_-]{32,}/g, "[removed from stored copy]");

/**
 * Sends a transactional email through Resend when RESEND_API_KEY and EMAIL_FROM
 * are set. Without them the message is only recorded in the outbox (visible to
 * admins), which is how local development and preview builds work.
 * Every message is recorded either way. On a live site the stored copy has its
 * links' tokens removed, so nobody with access to the outbox, the database or a
 * backup can use a password-reset or booking link meant for someone else.
 */
export async function sendEmail(mail: OutgoingEmail): Promise<void> {
  const footer = `\n\n--\n${brand.name} · ${env.siteUrl}\n${brand.name} is independent and is not affiliated with any college or university.`;
  const body = mail.text + footer;
  let status: "sent" | "failed" | "logged" = "logged";
  let error: string | undefined;
  if (env.resendApiKey && env.emailFrom) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.resendApiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: env.emailFrom, to: [mail.to], subject: mail.subject, text: body }),
        signal: AbortSignal.timeout(10_000),
      });
      status = res.ok ? "sent" : "failed";
      if (!res.ok) error = `HTTP ${res.status}`;
    } catch (err) {
      status = "failed";
      error = err instanceof Error ? err.message : "unknown error";
    }
  }
  try {
    const db = await getDb();
    await db.insert(schema.emailOutbox).values({ toEmail: mail.to, subject: mail.subject, body: env.isLiveSite ? redactTokens(body) : body, kind: mail.kind, status, error });
  } catch (err) {
    logError("email outbox write failed", err);
  }
}
