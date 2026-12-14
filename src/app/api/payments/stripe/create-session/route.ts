import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getStripeClient } from "@/lib/payments";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type Stripe from "stripe";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const sessionUserId = (session?.user as { id?: string; email?: string } | undefined)?.id;
  const sessionEmail = (session?.user as { email?: string } | undefined)?.email;

  if (!session?.user || !sessionUserId) {
    return NextResponse.json({ ok: false, message: "No autenticado" }, { status: 401 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`stripe-session:${sessionUserId}:${ip}`, 15, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: "Demasiados intentos de pago seguidos. Espera un momento antes de reintentar.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.json(
      {
        ok: false,
        message: "Stripe Test Mode no está configurado aún. Usa el Simulador interactivo.",
      },
      { status: 503 }
    );
  }

  let body: { orderId?: string } = {};
  try {
    body = (await req.json()) as { orderId?: string };
  } catch {
    return NextResponse.json({ ok: false, message: "Solicitud inválida" }, { status: 400 });
  }

  const cleanOrderId = typeof body.orderId === "string" ? body.orderId.trim() : "";
  if (!cleanOrderId) {
    return NextResponse.json({ ok: false, message: "Falta identificador de orden" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: cleanOrderId },
    include: {
      OrderItem: {
        include: {
          product: {
            select: { title: true },
          },
        },
      },
    },
  });

  if (!order) {
    return NextResponse.json({ ok: false, message: "Orden no encontrada" }, { status: 404 });
  }

  if (order.userId !== sessionUserId) {
    return NextResponse.json({ ok: false, message: "No autorizado" }, { status: 403 });
  }

  if (order.paymentMethod !== "ONLINE") {
    return NextResponse.json(
      { ok: false, message: "Esta orden no usa pago electrónico en línea" },
      { status: 400 }
    );
  }

  if (order.isPaid) {
    return NextResponse.json({ ok: false, message: "Esta orden ya fue pagada" }, { status: 409 });
  }

  if (order.status !== "PENDING_PAYMENT") {
    return NextResponse.json(
      { ok: false, message: "La orden ya no admite pago en su estado actual" },
      { status: 409 }
    );
  }

  const originHeader = req.headers.get("origin");
  const baseUrl =
    originHeader && /^https?:\/\//i.test(originHeader)
      ? originHeader.replace(/\/$/, "")
      : (process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/$/, "");

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = order.OrderItem.map(
    (item) => ({
      quantity: item.quantity,
      price_data: {
        currency: "mxn",
        unit_amount: Math.max(100, Math.round(item.price * 100)),
        product_data: {
          name: `${item.product.title} (${item.size})`,
        },
      },
    })
  );

  const taxCents = Math.round(order.tax * 100);
  if (taxCents > 0) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: "mxn",
        unit_amount: taxCents,
        product_data: {
          name: "IVA (16%)",
        },
      },
    });
  }

  const deliveryCents = Math.round(order.deliveryFee * 100);
  if (deliveryCents > 0) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: "mxn",
        unit_amount: deliveryCents,
        product_data: {
          name: "Envío local en Tlapa de Comonfort",
        },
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
        {
          idempotencyKey: `coupon-${order.id}-${safeDiscountCents}`,
        }
      );
      discounts = [{ coupon: stripeCoupon.id }];
    }

    const checkoutSession = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        currency: "mxn",
        customer_email: sessionEmail || undefined,
        client_reference_id: order.id,
        line_items: lineItems,
        ...(discounts ? { discounts } : {}),
        metadata: {
          orderId: order.id,
          userId: order.userId,
        },
        payment_intent_data: {
          metadata: {
            orderId: order.id,
            userId: order.userId,
          },
        },
        success_url: `${baseUrl}/orders/${order.id}?stripe_session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/orders/${order.id}?payment=cancelled`,
      },
      {
        idempotencyKey: `checkout-${order.id}-${order.updatedAt.getTime()}`,
      }
    );

    await prisma.order.updateMany({
      where: {
        id: order.id,
        userId: sessionUserId,
        status: "PENDING_PAYMENT",
        isPaid: false,
      },
      data: {
        paymentProvider: "stripe",
        transactionId: checkoutSession.id,
      },
    });

    return NextResponse.json({
      ok: true,
      url: checkoutSession.url,
      sessionId: checkoutSession.id,
      amountTotal: checkoutSession.amount_total,
    });
  } catch (error) {
    console.error("Error al crear sesión de Stripe:", error);
    return NextResponse.json(
      { ok: false, message: "No se pudo iniciar la sesión de Stripe en modo prueba" },
      { status: 500 }
    );
  }
}
