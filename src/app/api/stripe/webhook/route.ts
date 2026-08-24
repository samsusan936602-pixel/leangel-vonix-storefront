import { NextRequest, NextResponse } from "next/server";
import { deliverOrderNotification } from "@/lib/order-mail";
import { getStripe } from "@/lib/stripe-checkout";
import type Stripe from "stripe";

const handledEvents = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded"
]);

async function sessionLineItems(stripe: Stripe, session: Stripe.Checkout.Session) {
  return stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });
}

export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!signature || !webhookSecret) {
    return NextResponse.json({ ok: false, code: "WEBHOOK_NOT_CONFIGURED" }, { status: 400 });
  }

  const stripe = getStripe();
  const rawBody = await request.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json({ ok: false, code: "INVALID_SIGNATURE" }, { status: 400 });
  }

  if (!handledEvents.has(event.type)) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  if (session.payment_status !== "paid") {
    return NextResponse.json({ ok: true, ignored: true });
  }

  try {
    await deliverOrderNotification({
      session,
      lineItems: await sessionLineItems(stripe, session)
    });
  } catch (error) {
    console.error("Stripe order notification failed", error);
    return NextResponse.json({ ok: false, code: "ORDER_NOTIFICATION_FAILED" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
