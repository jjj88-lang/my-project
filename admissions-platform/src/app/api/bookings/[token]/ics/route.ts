import { eq } from "drizzle-orm";
import { brand } from "@/brand.config";
import { bookingIcs, findBookingByToken } from "@/server/booking";
import { getDb, schema } from "@/server/db/client";
import { env } from "@/server/env";

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const b = await findBookingByToken(token);
  if (!b || b.status !== "confirmed") return new Response("Not found", { status: 404 });
  const db = await getDb();
  const [mentor] = await db.select({ name: schema.users.name, meetingUrl: schema.users.meetingUrl }).from(schema.users).where(eq(schema.users.id, b.mentorId)).limit(1);
  const manage = `${env.siteUrl}/${b.locale}/book/manage/${token}`;
  const ics = bookingIcs(b, `${brand.name}: ${mentor?.name ?? ""}`, `${mentor?.meetingUrl ? `Video: ${mentor.meetingUrl}\n` : ""}Reschedule or cancel: ${manage}`, manage);
  return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="trailmark-call.ics"', "Cache-Control": "private, no-store" } });
}
