import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  getStripeClient,
  markOrderPaidAtomic,
  recordOrderPaymentFailure,
} from "@/lib/payments";
import type Stripe from "stripe";

export const dynamic = "force-dynamic";

async function extractCardDetailsFromPaymentIntent(
  stripe: Stripe,
  paymentIntentRef: string | Stripe.PaymentIntent | null
): Promise<{ cardBrand: string | null; cardLast4: string | null; transactionId: string | null }> {
  if (!paymentIntentRef) {
    return { cardBrand: null, cardLast4: null, transactionId: null };
  }

  const piId = typeof paymentIntentRef === "string" ? paymentIntentRef : paymentIntentRef.id;
  try {
    const pi = await stripe.paymentIntents.retrieve(piId, {
      expand: ["latest_charge"],
    });
    const charge =
      pi.latest_charge && typeof pi.latest_charge !== "string"
        ? pi.latest_charge
        : null;
    const card = charge?.payment_method_details?.card;
    return {
      cardBrand: card?.brand || null,
      cardLast4: card?.last4 || null,
      transactionId: pi.id,
    };
  } catch {
    return { cardBrand: null, cardLast4: null, transactionId: piId };
  }
}

export async function POST(req: Request) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || "";

  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe Webhook no configurado en el servidor" },
      { status: 503 }
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Firma stripe-signature faltante" }, { status: 400 });
  }

  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Firma de webhook Stripe inválida:", err);
    return NextResponse.json({ error: "Firma inválida" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const sessionObj = event.data.object as Stripe.Checkout.Session;
        const orderId = sessionObj.metadata?.orderId || sessionObj.client_reference_id || "";
        if (!orderId) break;
        if (sessionObj.payment_status !== "paid") break;

        const details = await extractCardDetailsFromPaymentIntent(
          stripe,
          sessionObj.payment_intent
        );

        await markOrderPaidAtomic({
          orderId,
          provider: "stripe",
          transactionId: details.transactionId || sessionObj.id,
          cardBrand: details.cardBrand || "card",
          cardLast4: details.cardLast4,
        });

        revalidatePath(`/orders/${orderId}`);
        revalidatePath("/orders");
        revalidatePath("/admin/orders");
        break;
      }

      case "checkout.session.async_payment_failed": {
        const sessionObj = event.data.object as Stripe.Checkout.Session;
        const orderId = sessionObj.metadata?.orderId || sessionObj.client_reference_id || "";
        if (!orderId) break;

        await recordOrderPaymentFailure({
          orderId,
          provider: "stripe",
          reason: "El pago electrónico no pudo completarse en Stripe.",
        });
        revalidatePath(`/orders/${orderId}`);
        break;
      }

      case "payment_intent.payment_failed": {
        const pi = event.data.object as Stripe.PaymentIntent;
        const orderId = pi.metadata?.orderId || "";
        if (!orderId) break;

        const failureMessage =
          pi.last_payment_error?.message || "Pago rechazado por el emisor en Stripe.";
        await recordOrderPaymentFailure({
          orderId,
          provider: "stripe",
          reason: failureMessage,
        });
        revalidatePath(`/orders/${orderId}`);
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error("Error procesando webhook de Stripe:", err);
    return NextResponse.json({ error: "Error procesando webhook" }, { status: 500 });
  }
}
