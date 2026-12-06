"use server";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { LEGAL_VERSION } from "@/content/en/legal";
import { packageBySlug } from "@/data/pricing";
import { getDictionary } from "@/i18n/dictionaries";
import { audit } from "@/server/audit";
import { getCurrentUser } from "@/server/auth";
import { getDb, schema } from "@/server/db/client";
import { env } from "@/server/env";
import { fail, parseForm, zChecked, zLocale, type FormState } from "@/server/form";
import { fulfillOrder, getStripe, paymentMode } from "@/server/payments";
import { rateLimit } from "@/server/rate-limit";
import { ageOn } from "@/server/time";
import { logError } from "@/server/log";

const checkoutSchema = z.object({
  slug: z.string().max(60),
  // A linked student's id, "self" for an adult student, or "later" when the student has no account yet.
  student: z.string().max(40),
  agree: zChecked,
  locale: zLocale,
});

/**
 * Creates an order and sends the buyer to payment.
 * The price is read on the server from src/data/pricing.ts; nothing the browser
 * sends can change what is charged. Students under 18 cannot purchase.
 */
export async function createCheckout(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseForm(checkoutSchema, formData);
  if ("error" in parsed) return parsed.error;
  const d = parsed.data;
  const user = await getCurrentUser();
  if (!user) redirect(`/${d.locale}/login`);
  const pkg = packageBySlug(d.slug);
  if (!pkg || !pkg.purchasable || pkg.priceCents <= 0) return fail("not_found");
  if (!(await rateLimit(`checkout:${user.id}`, 10, 3600))) return fail("rate");

  const db = await getDb();
  let studentId: string | null = null;
  if (user.role === "student") {
    if (!user.birthDate || ageOn(user.birthDate) < 18) return fail("adult_only");
    studentId = user.id;
  } else if (user.role === "parent") {
    if (d.student !== "later") {
      const id = z.uuid().safeParse(d.student);
      if (!id.success) return fail("validation", { student: "required" });
      const link = await db.select({ s: schema.familyLinks.studentId }).from(schema.familyLinks).where(and(eq(schema.familyLinks.parentId, user.id), eq(schema.familyLinks.studentId, id.data))).limit(1);
      if (!link.length) return fail("forbidden");
      studentId = id.data;
    }
  } else {
    return fail("forbidden");
  }

  const mode = paymentMode();
  if (mode === "closed") return fail("checkout_closed");
  let target: string;
  try {
    const [order] = await db
      .insert(schema.orders)
      .values({ userId: user.id, studentId, packageSlug: pkg.slug, amountCents: pkg.priceCents, provider: mode === "demo" ? "demo" : "stripe", termsVersion: LEGAL_VERSION, termsAcceptedAt: new Date() })
      .returning();
    await audit({ actorId: user.id, action: "order.created", entity: "order", entityId: order.id, meta: { slug: pkg.slug, mode } });

    if (mode === "demo") {
      target = `/${d.locale}/checkout/demo/${order.id}`;
    } else {
      const dict = await getDictionary(d.locale);
      const item = (dict.pricing.items as Record<string, { name: string; tagline: string } | undefined>)[pkg.slug];
      const stripe = await getStripe();
      const session = await stripe.checkout.sessions.create(
        {
          mode: "payment",
          client_reference_id: order.id,
          customer_email: user.email,
          line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: pkg.priceCents, product_data: { name: item?.name ?? pkg.slug, description: item?.tagline } } }],
          metadata: { orderId: order.id, packageSlug: pkg.slug },
          // Copied onto the charge, so a later refund event can be matched to this order.
          payment_intent_data: { metadata: { orderId: order.id } },
          success_url: `${env.siteUrl}/${d.locale}/checkout/success?order=${order.id}`,
          cancel_url: `${env.siteUrl}/${d.locale}/checkout/${pkg.slug}?cancelled=1`,
          locale: d.locale === "zh" ? "zh" : d.locale === "ko" ? "ko" : "en",
        },
        // A retried request can never create a second payment page for one order.
        { idempotencyKey: `order-${order.id}` },
      );
      if (!session.url) throw new Error("Stripe returned no checkout URL");
      await db.update(schema.orders).set({ providerSessionId: session.id }).where(eq(schema.orders.id, order.id));
      target = session.url;
    }
  } catch (err) {
    logError("checkout", err);
    return fail("generic");
  }
  redirect(target);
}

const demoSchema = z.object({ orderId: z.uuid(), locale: zLocale, outcome: z.enum(["pay", "cancel"]) });

/** Stands in for the payment provider when none is configured. No money moves. */
export async function settleDemoOrder(formData: FormData): Promise<void> {
  const d = demoSchema.parse(Object.fromEntries(formData));
  const user = await getCurrentUser();
  if (!user) redirect(`/${d.locale}/login`);
  // The demo path exists only while no real payment provider is active.
  if (paymentMode() !== "demo") redirect(`/${d.locale}/pricing`);
  const db = await getDb();
  const [order] = await db.select().from(schema.orders).where(and(eq(schema.orders.id, d.orderId), eq(schema.orders.userId, user.id), eq(schema.orders.provider, "demo"))).limit(1);
  if (!order) redirect(`/${d.locale}/pricing`);
  if (d.outcome === "pay") await fulfillOrder(order.id, "demo");
  else await db.update(schema.orders).set({ status: "cancelled" }).where(and(eq(schema.orders.id, order.id), eq(schema.orders.status, "pending")));
  redirect(`/${d.locale}/checkout/success?order=${order.id}`);
}
