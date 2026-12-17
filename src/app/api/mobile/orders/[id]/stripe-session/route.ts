import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import type Stripe from "stripe";
import { getStripeClient } from "@/lib/payments";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  getMobileAuthUser,
  getRequestOrigin,
  MOBILE_NO_STORE_HEADERS,
} from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getMobileAuthUser(req);
  if (!user) {
    return NextResponse.json(
      { ok: false, message: "No autenticado" },
      { status: 401, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`mobile-stripe:${user.id}:${ip}`, 15, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, message: "Demasiados intentos de pago seguidos. Espera un momento." },
      {
        status: 429,
        headers: { ...MOBILE_NO_STORE_HEADERS, "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.json(
      { ok: false, message: "Stripe Test Mode no está configurado. Usa el Simulador." },
      { status: 503, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const orderId = (params.id || "").trim();
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      OrderItem: { include: { product: { select: { title: true } } } },
    },
  });

  if (!order) {
    return NextResponse.json(
      { ok: false, message: "Orden no encontrada" },
      { status: 404, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
  if (order.userId !== user.id) {
    return NextResponse.json(
      { ok: false, message: "No autorizado" },
      { status: 403, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
  if (order.paymentMethod !== "ONLINE" || order.isPaid || order.status !== "PENDING_PAYMENT") {
    return NextResponse.json(
      { ok: false, message: "La orden no admite una nueva sesión de Stripe en su estado actual" },
      { status: 409, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const baseUrl = getRequestOrigin(req);

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = order.OrderItem.map(
    (item) => ({
      quantity: item.quantity,
      price_data: {
        currency: "mxn",
        unit_amount: Math.max(100, Math.round(item.price * 100)),
        product_data: { name: `${item.product.title} (${item.size})` },
      },
    })
  );

  const taxCents = Math.round(order.tax * 100);
  if (taxCents > 0) {
    lineItems.push({
      quantity: 1,
      price_data: { currency: "mxn", unit_amount: taxCents, product_data: { name: "IVA (16%)" } },
    });
  }

  const deliveryCents = Math.round(order.deliveryFee * 100);
  if (deliveryCents > 0) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: "mxn",
        unit_amount: deliveryCents,
        product_data: { name: "Envío local en Tlapa de Comonfort" },
      },
    });
  }

  const discountCents = Math.max(0, Math.round((order.discountAmount || 0) * 100));
  const grossCents = lineItems.reduce(
    (acc, li) => acc + (li.price_data?.unit_amount ?? 0) * (li.quantity ?? 1),
    0
  );
  const safeDiscountCents = Math.min(discountCents, Math.max(0, grossCents - 100));

  try {
    let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;
    if (safeDiscountCents > 0) {
      const stripeCoupon = await stripe.coupons.create(
        {
          amount_off: safeDiscountCents,
          currency: "mxn",
          duration: "once",
          name: order.couponCode ? `Cupón ${order.couponCode}` : "Descuento Delfi Store",
        },
        { idempotencyKey: `mob-coupon-${order.id}-${safeDiscountCents}` }
      );
      discounts = [{ coupon: stripeCoupon.id }];
    }

    const checkoutSession = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        currency: "mxn",
        customer_email: user.email || undefined,
        client_reference_id: order.id,
        line_items: lineItems,
        ...(discounts ? { discounts } : {}),
        metadata: { orderId: order.id, userId: order.userId },
        payment_intent_data: { metadata: { orderId: order.id, userId: order.userId } },
        success_url: `${baseUrl}/api/mobile/stripe-return?orderId=${order.id}&stripe_session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/api/mobile/stripe-return?orderId=${order.id}&payment=cancelled`,
      },
      { idempotencyKey: `mob-checkout-${order.id}-${order.updatedAt.getTime()}` }
    );

    await prisma.order.updateMany({
      where: { id: order.id, userId: user.id, status: "PENDING_PAYMENT", isPaid: false },
      data: { paymentProvider: "stripe", transactionId: checkoutSession.id },
    });

    return NextResponse.json(
      {
        ok: true,
        url: checkoutSession.url,
        sessionId: checkoutSession.id,
        amountTotal: checkoutSession.amount_total,
      },
      { headers: MOBILE_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error Stripe Mobile session:", error);
    return NextResponse.json(
      { ok: false, message: "No se pudo iniciar la sesión de Stripe" },
      { status: 500, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
}
