import { and, eq } from "drizzle-orm";
import { sha256 } from "@/server/crypto";
import { getDb, schema } from "@/server/db/client";

/** Double opt-in: the subscription only becomes active when the emailed link is opened. `?unsubscribe=1` reverses it. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") ?? "";
  const unsubscribe = url.searchParams.get("unsubscribe") === "1";
  if (token.length < 20) return new Response("Invalid link.", { status: 400 });
  const db = await getDb();
  const rows = await db.select().from(schema.newsletterSubscribers).where(eq(schema.newsletterSubscribers.tokenHash, sha256(token))).limit(1);
  const sub = rows[0];
  if (!sub) return new Response("This link is no longer valid.", { status: 404 });
  if (unsubscribe) await db.update(schema.newsletterSubscribers).set({ status: "unsubscribed", unsubscribedAt: new Date() }).where(eq(schema.newsletterSubscribers.id, sub.id));
  else await db.update(schema.newsletterSubscribers).set({ status: "confirmed", confirmedAt: new Date() }).where(and(eq(schema.newsletterSubscribers.id, sub.id), eq(schema.newsletterSubscribers.status, "pending")));
  const locale = ["en", "zh", "ko"].includes(sub.locale) ? sub.locale : "en";
  return Response.redirect(new URL(`/${locale}?newsletter=${unsubscribe ? "unsubscribed" : "confirmed"}`, url.origin), 303);
}
