import { eq } from "drizzle-orm";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getDb, schema } from "@/server/db/client";
import { makeUser } from "./helpers";

async function pendingOrder(packageSlug = "test-prep-6", amountCents = 54000) {
  const db = await getDb();
  const parent = await makeUser("parent");
  const student = await makeUser("student");
  const [order] = await db.insert(schema.orders).values({ userId: parent.id, studentId: student.id, packageSlug, amountCents, provider: "stripe", termsVersion: "test", termsAcceptedAt: new Date() }).returning();
  return { order, parent, student };
}
const paid = (orderId: string, id: string) => ({ id, type: "checkout.session.completed", data: { object: { id: "cs_test_1", payment_status: "paid", metadata: { orderId } } } });

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("payment fulfilment (embedded Postgres)", () => {
  it("creates exactly one enrollment however many times fulfilment runs", async () => {
    const { fulfillOrder } = await import("@/server/payments");
    const { order, student } = await pendingOrder();
    const results = await Promise.all([fulfillOrder(order.id, "test"), fulfillOrder(order.id, "test"), fulfillOrder(order.id, "test")]);
    expect(results.filter(Boolean)).toHaveLength(1);
    const db = await getDb();
    const enrollments = await db.select().from(schema.enrollments).where(eq(schema.enrollments.orderId, order.id));
    expect(enrollments).toHaveLength(1);
    expect(enrollments[0]).toMatchObject({ studentId: student.id, sessionsTotal: 6, sessionsUsed: 0, status: "active" });
    const [after] = await db.select().from(schema.orders).where(eq(schema.orders.id, order.id));
    expect(after.status).toBe("paid");
    expect(after.paidAt).toBeInstanceOf(Date);
  });

  it("records a receipt email in the outbox", async () => {
    const { fulfillOrder } = await import("@/server/payments");
    const { order, parent } = await pendingOrder();
    await fulfillOrder(order.id, "test");
    const db = await getDb();
    const mail = await db.select().from(schema.emailOutbox).where(eq(schema.emailOutbox.toEmail, parent.email));
    expect(mail).toHaveLength(1);
    expect(mail[0].body).toContain("$540");
    // No email provider is configured in tests, so nothing is sent anywhere.
    expect(mail[0].status).toBe("logged");
  });

  it("ignores a repeated delivery of the same event", async () => {
    const { handleStripeEvent } = await import("@/server/payments");
    const { order } = await pendingOrder();
    const event = paid(order.id, `evt_${order.id}`);
    expect(await handleStripeEvent(event)).toBe("processed");
    expect(await handleStripeEvent(event)).toBe("duplicate");
    const db = await getDb();
    expect(await db.select().from(schema.enrollments).where(eq(schema.enrollments.orderId, order.id))).toHaveLength(1);
  });

  it("does not fulfil an unpaid session or an event without an order", async () => {
    const { handleStripeEvent } = await import("@/server/payments");
    const { order } = await pendingOrder();
    const unpaid = { id: `evt_unpaid_${order.id}`, type: "checkout.session.completed", data: { object: { payment_status: "unpaid", metadata: { orderId: order.id } } } };
    expect(await handleStripeEvent(unpaid)).toBe("ignored");
    expect(await handleStripeEvent({ id: `evt_none_${order.id}`, type: "checkout.session.completed", data: { object: { payment_status: "paid", metadata: {} } } })).toBe("ignored");
    expect(await handleStripeEvent({ id: `evt_bad_${order.id}`, type: "checkout.session.completed", data: { object: { payment_status: "paid", metadata: { orderId: "'; drop table orders; --" } } } })).toBe("ignored");
    const db = await getDb();
    const [after] = await db.select().from(schema.orders).where(eq(schema.orders.id, order.id));
    expect(after.status).toBe("pending");
  });

  it("cancels an expired checkout and marks refunds", async () => {
    const { handleStripeEvent, fulfillOrder } = await import("@/server/payments");
    const db = await getDb();
    const a = await pendingOrder();
    await handleStripeEvent({ id: `evt_exp_${a.order.id}`, type: "checkout.session.expired", data: { object: { metadata: { orderId: a.order.id } } } });
    expect((await db.select().from(schema.orders).where(eq(schema.orders.id, a.order.id)))[0].status).toBe("cancelled");
    // A cancelled order can no longer be fulfilled.
    expect(await fulfillOrder(a.order.id, "late")).toBe(false);
    const b = await pendingOrder();
    await fulfillOrder(b.order.id, "test");
    // A partial refund leaves the order and its sessions alone.
    await handleStripeEvent({ id: `evt_part_${b.order.id}`, type: "charge.refunded", data: { object: { refunded: false, metadata: { orderId: b.order.id } } } });
    expect((await db.select().from(schema.orders).where(eq(schema.orders.id, b.order.id)))[0].status).toBe("paid");
    expect((await db.select().from(schema.enrollments).where(eq(schema.enrollments.orderId, b.order.id)))[0].status).toBe("active");
    // A full refund ends both, so refunded sessions can no longer be scheduled.
    await handleStripeEvent({ id: `evt_ref_${b.order.id}`, type: "charge.refunded", data: { object: { refunded: true, metadata: { orderId: b.order.id } } } });
    expect((await db.select().from(schema.orders).where(eq(schema.orders.id, b.order.id)))[0].status).toBe("refunded");
    expect((await db.select().from(schema.enrollments).where(eq(schema.enrollments.orderId, b.order.id)))[0].status).toBe("cancelled");
    const { findEnrollmentWithRoom } = await import("@/server/booking");
    expect(await findEnrollmentWithRoom(db, [b.student.id])).toBeNull();
  });

  it("does not fulfil a payment for a different amount or a different checkout session", async () => {
    const { handleStripeEvent } = await import("@/server/payments");
    const db = await getDb();
    const a = await pendingOrder();
    await handleStripeEvent({ id: `evt_amt_${a.order.id}`, type: "checkout.session.completed", data: { object: { id: "cs_x", payment_status: "paid", amount_total: 100, currency: "usd", metadata: { orderId: a.order.id } } } });
    expect((await db.select().from(schema.orders).where(eq(schema.orders.id, a.order.id)))[0].status).toBe("pending");
    await db.update(schema.orders).set({ providerSessionId: `cs_real_${a.order.id}` }).where(eq(schema.orders.id, a.order.id));
    await handleStripeEvent({ id: `evt_ses_${a.order.id}`, type: "checkout.session.completed", data: { object: { id: "cs_other", payment_status: "paid", amount_total: 54000, currency: "usd", metadata: { orderId: a.order.id } } } });
    expect((await db.select().from(schema.orders).where(eq(schema.orders.id, a.order.id)))[0].status).toBe("pending");
    await handleStripeEvent({ id: `evt_ok_${a.order.id}`, type: "checkout.session.completed", data: { object: { id: `cs_real_${a.order.id}`, payment_status: "paid", amount_total: 54000, currency: "usd", metadata: { orderId: a.order.id } } } });
    expect((await db.select().from(schema.orders).where(eq(schema.orders.id, a.order.id)))[0].status).toBe("paid");
  });
});

describe("payment mode", () => {
  const mode = async (input: { key?: string; allowLive?: boolean; approved?: boolean; production?: boolean }) =>
    (await import("@/server/payments")).resolvePaymentMode({ key: input.key, allowLive: input.allowLive ?? false, approved: input.approved ?? false, production: input.production ?? false });

  it("preview: a labelled demo with no key, Stripe test mode with a test key", async () => {
    expect(await mode({})).toBe("demo");
    expect(await mode({ key: "sk_test_123" })).toBe("stripe-test");
    expect(await mode({ key: "rk_test_123" })).toBe("stripe-test");
  });

  it("a live key is used only with the switch on AND approved prices, and never falls back to the demo", async () => {
    expect(await mode({ key: "sk_live_123" })).toBe("closed");
    expect(await mode({ key: "sk_live_123", allowLive: true })).toBe("closed");
    expect(await mode({ key: "sk_live_123", approved: true })).toBe("closed");
    expect(await mode({ key: "sk_live_123", allowLive: true, approved: true })).toBe("stripe-live");
  });

  it("a public site never offers demo or test payments, which would give sessions away", async () => {
    expect(await mode({ production: true })).toBe("closed");
    expect(await mode({ production: true, key: "sk_test_123" })).toBe("closed");
    expect(await mode({ production: true, key: "sk_test_123", allowLive: true, approved: true })).toBe("closed");
    expect(await mode({ production: true, key: "sk_live_123" })).toBe("closed");
    expect(await mode({ production: true, key: "sk_live_123", allowLive: true, approved: true })).toBe("stripe-live");
  });

  it("with today's settings (unapproved prices) a live key keeps checkout closed", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_123");
    vi.stubEnv("ALLOW_LIVE_PAYMENTS", "true");
    vi.resetModules();
    expect((await import("@/server/payments")).paymentMode()).toBe("closed");
  });
});

describe("Stripe webhook endpoint", () => {
  const secret = "whsec_test_secret";
  async function post(body: string, signature?: string) {
    const { POST } = await import("@/app/api/stripe/webhook/route");
    return POST(new Request("http://localhost/api/stripe/webhook", { method: "POST", body, headers: signature ? { "stripe-signature": signature } : {} }));
  }

  it("is switched off when payments are not configured", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    vi.resetModules();
    expect((await post("{}", "t=1,v1=x")).status).toBe(503);
  });

  it("rejects a missing or forged signature and accepts a genuine one", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_123");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", secret);
    vi.resetModules();
    const { order } = await pendingOrder("single-session", 9500);
    const payload = JSON.stringify({ id: `evt_signed_${order.id}`, object: "event", type: "checkout.session.completed", data: { object: { id: "cs_test_2", object: "checkout.session", payment_status: "paid", metadata: { orderId: order.id } } } });

    expect((await post(payload)).status).toBe(400);
    expect((await post(payload, "t=1700000000,v1=deadbeef")).status).toBe(400);
    const db = await getDb();
    expect((await db.select().from(schema.orders).where(eq(schema.orders.id, order.id)))[0].status).toBe("pending");

    const { default: Stripe } = await import("stripe");
    const header = await new Stripe("sk_test_123").webhooks.generateTestHeaderStringAsync({ payload, secret });
    // A body altered after signing fails.
    expect((await post(payload.replace("cs_test_2", "cs_test_3"), header)).status).toBe(400);
    expect((await post(`${payload} `, header)).status).toBe(400);

    const ok = await post(payload, header);
    expect(ok.status).toBe(200);
    expect(await ok.json()).toMatchObject({ received: true, result: "processed" });
    expect((await db.select().from(schema.orders).where(eq(schema.orders.id, order.id)))[0].status).toBe("paid");
    const again = await post(payload, header);
    expect(await again.json()).toMatchObject({ result: "duplicate" });
  });
});
