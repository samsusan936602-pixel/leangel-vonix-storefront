import { NextResponse } from "next/server";
import { validateContactRequest } from "@/lib/contact-contract";
import { contactRateLimiter, getClientIp, verifyTurnstile } from "@/lib/contact-security";
import { deliverSupportRequest } from "@/lib/support-mail";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ ok: false, code: "INVALID" }, { status: 400, headers: noStore });
  }

  const validation = validateContactRequest(input);
  if (!validation.ok) {
    return NextResponse.json(
      { ok: false, code: "INVALID", fieldErrors: validation.fieldErrors },
      { status: 400, headers: noStore }
    );
  }

  const clientIp = getClientIp(request.headers);
  if (!contactRateLimiter.check(clientIp)) {
    return NextResponse.json({ ok: false, code: "RATE_LIMITED" }, { status: 429, headers: noStore });
  }

  if (!await verifyTurnstile(validation.data.turnstileToken, clientIp)) {
    return NextResponse.json({ ok: false, code: "BOT_CHECK" }, { status: 403, headers: noStore });
  }

  try {
    const delivery = await deliverSupportRequest(validation.data);
    return NextResponse.json({
      ok: true,
      requestId: delivery.requestId,
      acknowledgementDelivered: delivery.acknowledgementDelivered
    }, { status: 201, headers: noStore });
  } catch {
    return NextResponse.json({ ok: false, code: "DELIVERY_FAILED" }, { status: 502, headers: noStore });
  }
}
