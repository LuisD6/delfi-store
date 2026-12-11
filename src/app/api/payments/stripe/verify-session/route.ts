import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getStripeClient, markOrderPaidAtomic } from "@/lib/payments";
import type Stripe from "stripe";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const sessionUserId = (session?.user as { id?: string } | undefined)?.id;

  if (!session?.user || !sessionUserId) {
    return NextResponse.json({ ok: false, message: "No autenticado" }, { status: 401 });
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.json(
      { ok: false, message: "Stripe Test Mode no configurado" },
      { status: 503 }
    );
  }

  let body: { orderId?: string; sessionId?: string } = {};
  try {
    body = (await req.json()) as { orderId?: string; sessionId?: string };
  } catch {
    return NextResponse.json({ ok: false, message: "Solicitud inválida" }, { status: 400 });
  }

  const orderId = typeof body.orderId === "string" ? body.orderId.trim() : "";
  const sessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : "";
  if (!orderId || !sessionId) {
    return NextResponse.json({ ok: false, message: "Datos incompletos" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, userId: true, isPaid: true },
  });

  if (!order) {
    return NextResponse.json({ ok: false, message: "Orden no encontrada" }, { status: 404 });
  }

  if (order.userId !== sessionUserId) {
    return NextResponse.json({ ok: false, message: "No autorizado" }, { status: 403 });
  }

  try {
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent.latest_charge"],
    });

    const refOrderId =
      checkoutSession.metadata?.orderId || checkoutSession.client_reference_id || "";
    if (refOrderId !== orderId) {
      return NextResponse.json(
        { ok: false, message: "La sesión de Stripe no pertenece a esta orden" },
        { status: 403 }
      );
    }

    if (checkoutSession.payment_status !== "paid") {
      return NextResponse.json(
        { ok: false, message: "El pago en Stripe todavía no aparece acreditado" },
        { status: 409 }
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

    const result = await markOrderPaidAtomic({
      orderId,
      provider: "stripe",
      transactionId: pi?.id || checkoutSession.id,
      cardBrand: card?.brand || "card",
      cardLast4: card?.last4 || null,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, message: result.message },
        { status: result.statusCode }
      );
    }

    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/orders");
    revalidatePath("/admin/orders");

    return NextResponse.json({
      ok: true,
      receiptNumber: result.receiptNumber,
      transactionId: result.transactionId,
      message: result.message,
    });
  } catch (error) {
    console.error("Error verificando sesión de Stripe:", error);
    return NextResponse.json(
      { ok: false, message: "No se pudo verificar la sesión en Stripe" },
      { status: 500 }
    );
  }
}
