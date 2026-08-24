import { NextRequest, NextResponse } from "next/server";
import { CheckoutValidationError, buildCheckoutSessionParams, getStripe, type CheckoutLineInput } from "@/lib/stripe-checkout";

const noStore = { "Cache-Control": "no-store" };

function requestOrigin(request: NextRequest) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured;
  return request.nextUrl.origin;
}

export async function POST(request: NextRequest) {
  let body: { lines?: CheckoutLineInput[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, code: "INVALID_JSON" }, { status: 400, headers: noStore });
  }

  try {
    const stripe = getStripe();
    const params = buildCheckoutSessionParams({
      origin: requestOrigin(request),
      lines: body.lines ?? []
    });
    const session = await stripe.checkout.sessions.create(params);
    if (!session.client_secret) {
      return NextResponse.json({ ok: false, code: "MISSING_CLIENT_SECRET" }, { status: 502, headers: noStore });
    }
    return NextResponse.json({ ok: true, clientSecret: session.client_secret }, { headers: noStore });
  } catch (error) {
    if (error instanceof CheckoutValidationError) {
      return NextResponse.json({ ok: false, code: "INVALID_CART", message: error.message }, { status: 400, headers: noStore });
    }
    console.error("Stripe checkout session creation failed", error);
    return NextResponse.json({ ok: false, code: "CHECKOUT_FAILED" }, { status: 502, headers: noStore });
  }
}
