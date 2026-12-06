import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { AuthShell } from "@/components/forms/AuthShell";
import { ButtonLink } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { requireUser } from "@/server/auth";
import { getDb, schema } from "@/server/db/client";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

/** Shows what the database says about the order. The browser reaching this URL proves nothing; only a verified payment event marks an order paid. */
export default async function CheckoutResultPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ order?: string }> }) {
  const { locale, dict } = await loadLocale(params);
  const { order: orderId } = await searchParams;
  const user = await requireUser(locale);
  if (!orderId || !z.uuid().safeParse(orderId).success) notFound();
  const db = await getDb();
  const [order] = await db.select().from(schema.orders).where(and(eq(schema.orders.id, orderId), eq(schema.orders.userId, user.id))).limit(1);
  if (!order) notFound();
  const t = dict.app.checkout;
  const [title, body] = order.status === "paid" ? [t.successTitle, t.successBody] : order.status === "pending" ? [t.pendingTitle, t.pendingBody] : [t.cancelledTitle, t.cancelledBody];
  return (
    <AuthShell title={title} body={body}>
      <div className="flex flex-col gap-3">
        <ButtonLink href={href(locale, "/dashboard")} variant="primary" className="w-full">
          {t.toDashboard}
        </ButtonLink>
        {order.status === "cancelled" ? (
          <ButtonLink href={href(locale, `/checkout/${order.packageSlug}`)} variant="ghost" className="w-full">
            {dict.pricing.labels.buy}
          </ButtonLink>
        ) : null}
      </div>
    </AuthShell>
  );
}
