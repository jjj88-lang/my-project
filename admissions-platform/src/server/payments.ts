import "server-only";
import { and, eq } from "drizzle-orm";
import type Stripe from "stripe";
import { formatPrice, packageBySlug, pricingStatus } from "@/data/pricing";
import { hasLocale, localeMeta } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { audit } from "./audit";
import { getDb, schema } from "./db/client";
import { sendEmail } from "./email";
import { env } from "./env";
import { logError } from "@/server/log";

export type PaymentMode = "stripe-test" | "stripe-live" | "demo" | "closed";

/**
 * Which payment path is active. Pure, so every combination is unit-tested.
 *
 * On a production-stage site money is either real or checkout is closed: a demo
 * or test-mode payment there would hand out sessions for nothing.
 * - Production: live key + ALLOW_LIVE_PAYMENTS=true + approved prices, else "closed".
 * - Preview, no key: a clearly labelled demo checkout that moves no money.
 * - Preview, test key (sk_test_…): Stripe Checkout in test mode.
 * - Preview, live key: honoured only with both switches, else "closed". A live
 *   key never falls back to the demo path.
 */
export function resolvePaymentMode(input: { key?: string; allowLive: boolean; approved: boolean; production: boolean }): PaymentMode {
  const { key } = input;
  const isTestKey = !!key && (key.startsWith("sk_test_") || key.startsWith("rk_test_"));
  const liveOk = !!key && !isTestKey && input.allowLive && input.approved;
  if (input.production) return liveOk ? "stripe-live" : "closed";
  if (!key) return "demo";
  if (isTestKey) return "stripe-test";
  return liveOk ? "stripe-live" : "closed";
}

export function paymentMode(): PaymentMode {
  return resolvePaymentMode({ key: env.stripeSecretKey, allowLive: env.allowLivePayments, approved: pricingStatus.approved, production: env.isLiveSite });
}

let stripeClient: Stripe | undefined;
export async function getStripe(): Promise<Stripe> {
  if (!env.stripeSecretKey) throw new Error("Stripe is not configured");
  if (!stripeClient) {
    const { default: StripeCtor } = await import("stripe");
    stripeClient = new StripeCtor(env.stripeSecretKey);
  }
  return stripeClient;
}

export type OrderRow = typeof schema.orders.$inferSelect;

/**
 * Marks an order paid and creates the enrollment. Safe to call more than once
 * for the same order: only the first call that finds it "pending" does anything.
 */
export async function fulfillOrder(orderId: string, via: string): Promise<boolean> {
  const db = await getDb();
  const done = await db.transaction(async (tx) => {
    const updated = await tx.update(schema.orders).set({ status: "paid", paidAt: new Date() }).where(and(eq(schema.orders.id, orderId), eq(schema.orders.status, "pending"))).returning();
    const order = updated[0];
    if (!order) return false;
    const pkg = packageBySlug(order.packageSlug);
    await tx.insert(schema.enrollments).values({ orderId: order.id, studentId: order.studentId, packageSlug: order.packageSlug, sessionsTotal: pkg?.sessions ?? 0 }).onConflictDoNothing();
    return true;
  });
  if (done) {
    await audit({ action: "order.paid", entity: "order", entityId: orderId, meta: { via } });
    // A failed receipt email must never undo or block a recorded payment.
    await sendOrderEmail(orderId).catch((err) => logError("order email", err));
  }
  return done;
}

const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");

async function sendOrderEmail(orderId: string): Promise<void> {
  const db = await getDb();
  const rows = await db.select({ order: schema.orders, user: schema.users }).from(schema.orders).innerJoin(schema.users, eq(schema.users.id, schema.orders.userId)).where(eq(schema.orders.id, orderId)).limit(1);
  const row = rows[0];
  if (!row) return;
  const locale = hasLocale(row.user.locale) ? row.user.locale : "en";
  const dict = await getDictionary(locale);
  const t = dict.app.emails;
  const item = (dict.pricing.items as Record<string, { name: string } | undefined>)[row.order.packageSlug]?.name ?? row.order.packageSlug;
  await sendEmail({
    to: row.user.email,
    kind: "order-receipt",
    subject: fill(t.orderSubject, { item }),
    text: `${fill(t.greeting, { name: row.user.name })}\n\n${fill(t.orderBody, { amount: formatPrice(row.order.amountCents, localeMeta[locale].dateLocale), item, dashboard: `${env.siteUrl}/${locale}/dashboard`, refunds: `${env.siteUrl}/${locale}/legal/refunds` })}\n\n${t.signoff}`,
  });
}

/**
 * Handles a verified Stripe event. Event ids are recorded once processing has
 * succeeded, so a failed attempt is retried by Stripe while a repeat delivery
 * of a finished event is ignored. Fulfilment itself is idempotent as well, so
 * even two simultaneous deliveries cannot create two enrollments.
 */
export async function handleStripeEvent(event: { id: string; type: string; data: { object: unknown } }): Promise<"processed" | "duplicate" | "ignored"> {
  const db = await getDb();
  const seen = await db.select({ id: schema.webhookEvents.id }).from(schema.webhookEvents).where(eq(schema.webhookEvents.id, event.id)).limit(1);
  if (seen.length) return "duplicate";
  const result = await applyStripeEvent(event);
  await db.insert(schema.webhookEvents).values({ id: event.id, type: event.type }).onConflictDoNothing();
  return result;
}

type Ref = { id?: string; payment_status?: string; amount_total?: number | null; currency?: string | null; refunded?: boolean; metadata?: Record<string, string> | null; client_reference_id?: string | null };

async function applyStripeEvent(event: { type: string; data: { object: unknown } }): Promise<"processed" | "ignored"> {
  const db = await getDb();
  const obj = event.data.object as Ref;
  const orderId = obj.metadata?.orderId ?? obj.client_reference_id ?? undefined;
  if (!orderId || !/^[0-9a-f-]{36}$/i.test(orderId)) return "ignored";
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    if (obj.payment_status !== "paid") return "ignored";
    // Defence in depth: the paid session must be the one we created for this order, for the amount we set.
    const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, orderId)).limit(1);
    if (!order || order.provider !== "stripe") return "ignored";
    const sameSession = !order.providerSessionId || order.providerSessionId === obj.id;
    const sameAmount = obj.amount_total == null || (obj.amount_total === order.amountCents && (obj.currency ?? "usd").toLowerCase() === order.currency.toLowerCase());
    if (!sameSession || !sameAmount) {
      await audit({ action: "order.mismatch", entity: "order", entityId: orderId, meta: { session: obj.id ?? null, amount: obj.amount_total ?? null } });
      return "ignored";
    }
    await fulfillOrder(orderId, `stripe:${event.type}`);
    return "processed";
  }
  if (event.type === "checkout.session.expired") {
    await db.update(schema.orders).set({ status: "cancelled" }).where(and(eq(schema.orders.id, orderId), eq(schema.orders.status, "pending")));
    return "processed";
  }
  if (event.type === "charge.refunded") {
    // Stripe sends this for partial refunds too. Only a full refund ends the order and its remaining sessions.
    if (obj.refunded !== true) {
      await audit({ action: "order.partial_refund", entity: "order", entityId: orderId });
      return "processed";
    }
    await db.transaction(async (tx) => {
      await tx.update(schema.orders).set({ status: "refunded" }).where(eq(schema.orders.id, orderId));
      await tx.update(schema.enrollments).set({ status: "cancelled" }).where(eq(schema.enrollments.orderId, orderId));
    });
    await audit({ action: "order.refunded", entity: "order", entityId: orderId });
    return "processed";
  }
  return "ignored";
}
