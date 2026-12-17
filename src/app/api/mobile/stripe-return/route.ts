import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripeClient, markOrderPaidAtomic } from "@/lib/payments";
import { MOBILE_NO_STORE_HEADERS } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderId = (searchParams.get("orderId") || "").trim();
  const sessionId = (searchParams.get("stripe_session_id") || "").trim();
  const cancelled = searchParams.get("payment") === "cancelled";

  if (!orderId) {
    return NextResponse.redirect("delfistore://payment-return?status=error", {
      status: 302,
      headers: MOBILE_NO_STORE_HEADERS,
    });
  }

  if (cancelled || !sessionId) {
    return NextResponse.redirect(
      `delfistore://payment-return?orderId=${encodeURIComponent(orderId)}&status=cancelled`,
      { status: 302, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.redirect(
      `delfistore://payment-return?orderId=${encodeURIComponent(orderId)}&status=error`,
      { status: 302, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  try {
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent.latest_charge"],
    });

    const refOrderId =
      checkoutSession.metadata?.orderId || checkoutSession.client_reference_id || "";
    if (refOrderId !== orderId || checkoutSession.payment_status !== "paid") {
      return NextResponse.redirect(
        `delfistore://payment-return?orderId=${encodeURIComponent(orderId)}&status=pending`,
        { status: 302, headers: MOBILE_NO_STORE_HEADERS }
      );
    }

    const pi =
      checkoutSession.payment_intent &&
      typeof checkoutSession.payment_intent !== "string"
        ? (checkoutSession.payment_intent as Stripe.PaymentIntent)
        : null;
    const charge =
      pi?.latest_charge && typeof pi.latest_charge !== "string"
        ? (pi.latest_charge as Stripe.Charge)
        : null;
    const card = charge?.payment_method_details?.card;

    await markOrderPaidAtomic({
      orderId,
      provider: "stripe",
      transactionId: pi?.id || checkoutSession.id,
      cardBrand: card?.brand || "card",
      cardLast4: card?.last4 || null,
    });

    return NextResponse.redirect(
      `delfistore://payment-return?orderId=${encodeURIComponent(orderId)}&status=paid`,
      { status: 302, headers: MOBILE_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error en /api/mobile/stripe-return:", error);
    return NextResponse.redirect(
      `delfistore://payment-return?orderId=${encodeURIComponent(orderId)}&status=error`,
      { status: 302, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
}
