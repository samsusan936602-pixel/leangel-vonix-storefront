import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe-checkout";

const noStore = { "Cache-Control": "no-store" };

export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("session_id");
  if (!sessionId?.startsWith("cs_")) {
    return NextResponse.json({ ok: false, code: "INVALID_SESSION" }, { status: 400, headers: noStore });
  }

  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId, {
      expand: ["line_items"]
    });
    return NextResponse.json({
      ok: true,
      id: session.id,
      status: session.status,
      paymentStatus: session.payment_status,
      customerEmail: session.customer_details?.email ?? session.customer_email ?? null,
      amountTotal: session.amount_total,
      currency: session.currency
    }, { headers: noStore });
  } catch (error) {
    console.error("Stripe session lookup failed", error);
    return NextResponse.json({ ok: false, code: "SESSION_LOOKUP_FAILED" }, { status: 502, headers: noStore });
  }
}
