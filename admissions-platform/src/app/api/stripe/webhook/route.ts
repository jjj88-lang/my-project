import { getStripe, handleStripeEvent } from "@/server/payments";
import { env } from "@/server/env";
import { logError } from "@/server/log";

export const dynamic = "force-dynamic";

/**
 * Stripe webhook. The signature is verified against the raw request body
 * before anything is trusted, and each event id is processed at most once.
 */
export async function POST(req: Request) {
  if (!env.stripeSecretKey || !env.stripeWebhookSecret) return new Response("Payments are not configured.", { status: 503 });
  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature.", { status: 400 });
  const raw = await req.text();
  let event;
  try {
    const stripe = await getStripe();
    event = await stripe.webhooks.constructEventAsync(raw, signature, env.stripeWebhookSecret);
  } catch {
    return new Response("Invalid signature.", { status: 400 });
  }
  try {
    const result = await handleStripeEvent(event as unknown as { id: string; type: string; data: { object: unknown } });
    return Response.json({ received: true, result });
  } catch (err) {
    logError("stripe webhook", err);
    // A 500 makes Stripe retry later. The event id is only recorded after success, so the retry is processed.
    return new Response("Processing error.", { status: 500 });
  }
}
