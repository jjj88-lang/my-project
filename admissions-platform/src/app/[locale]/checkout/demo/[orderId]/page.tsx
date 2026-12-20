import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { buttonClass } from "@/components/ui/primitives";
import { AuthShell } from "@/components/forms/AuthShell";
import { formatPrice } from "@/data/pricing";
import { href, localeMeta } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { settleDemoOrder } from "@/server/actions/checkout";
import { requireUser } from "@/server/auth";
import { getDb, schema } from "@/server/db/client";
import { paymentMode } from "@/server/payments";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

/** Stand-in payment page used only while no payment provider is configured. */
export default async function DemoPaymentPage({ params }: { params: Promise<{ locale: string; orderId: string }> }) {
  const { orderId } = await params;
  const { locale, dict } = await loadLocale(params);
  const user = await requireUser(locale);
  if (paymentMode() !== "demo" || !z.uuid().safeParse(orderId).success) notFound();
  const db = await getDb();
  const [order] = await db.select().from(schema.orders).where(and(eq(schema.orders.id, orderId), eq(schema.orders.userId, user.id), eq(schema.orders.provider, "demo"))).limit(1);
  if (!order) notFound();
  if (order.status !== "pending") redirect(href(locale, `/checkout/success?order=${order.id}`));
  const t = dict.app.checkout;
  const item = (dict.pricing.items as Record<string, { name: string } | undefined>)[order.packageSlug]?.name ?? order.packageSlug;
  return (
    <AuthShell title={t.demoTitle} body={t.demoBody}>
      <dl className="rounded-card border border-line bg-card p-5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{t.summary}</dt>
          <dd className="text-right font-medium">{item}</dd>
        </div>
        <div className="mt-3 flex justify-between gap-4 border-t border-line pt-3">
          <dt className="text-muted">{t.total}</dt>
          <dd className="num font-medium">{formatPrice(order.amountCents, localeMeta[locale].dateLocale)}</dd>
        </div>
      </dl>
      <form action={settleDemoOrder} className="mt-6 flex flex-col gap-3">
        <input type="hidden" name="orderId" value={order.id} />
        <input type="hidden" name="locale" value={locale} />
        <button name="outcome" value="pay" className={buttonClass("primary", "lg", "w-full")}>
          {t.demoPay}
        </button>
        <button name="outcome" value="cancel" className={buttonClass("ghost", "md", "w-full")}>
          {t.demoCancel}
        </button>
      </form>
    </AuthShell>
  );
}
