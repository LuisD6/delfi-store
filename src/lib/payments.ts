import Stripe from "stripe";
import prisma from "@/lib/prisma";

let stripeSingleton: Stripe | null = null;

export const isStripeConfigured = (): boolean => {
  const key = process.env.STRIPE_SECRET_KEY?.trim() || "";
  return key.startsWith("sk_");
};

export const getStripeClient = (): Stripe | null => {
  if (!isStripeConfigured()) return null;
  if (!stripeSingleton) {
    stripeSingleton = new Stripe(process.env.STRIPE_SECRET_KEY!.trim());
  }
  return stripeSingleton;
};

export const generateReceiptNumber = (orderId: string): string => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const suffix = orderId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 6).toUpperCase() || "ORD";
  return `DS-${yyyy}${mm}${dd}-${suffix}`;
};

interface MarkPaidParams {
  orderId: string;
  provider: string;
  transactionId: string;
  cardBrand?: string | null;
  cardLast4?: string | null;
}

export const markOrderPaidAtomic = async ({
  orderId,
  provider,
  transactionId,
  cardBrand,
  cardLast4,
}: MarkPaidParams) => {
  const cleanOrderId = orderId.trim();
  const order = await prisma.order.findUnique({
    where: { id: cleanOrderId },
    select: {
      id: true,
      userId: true,
      paymentMethod: true,
      status: true,
      isPaid: true,
      receiptNumber: true,
      transactionId: true,
      cardBrand: true,
      cardLast4: true,
    },
  });

  if (!order) {
    return { ok: false as const, statusCode: 404, message: "Orden no encontrada" };
  }

  if (order.isPaid) {
    return {
      ok: true as const,
      alreadyPaid: true,
      receiptNumber: order.receiptNumber || generateReceiptNumber(order.id),
      transactionId: order.transactionId || transactionId,
      cardBrand: order.cardBrand,
      cardLast4: order.cardLast4,
      message: "Esta orden ya fue pagada previamente.",
    };
  }

  if (order.paymentMethod !== "ONLINE") {
    return {
      ok: false as const,
      statusCode: 400,
      message: "Solo las órdenes de pago en línea admiten acreditación electrónica.",
    };
  }

  if (order.status !== "PENDING_PAYMENT") {
    return {
      ok: false as const,
      statusCode: 409,
      message: "La orden ya no se encuentra pendiente de pago.",
    };
  }

  const now = new Date();
  const receiptNumber = order.receiptNumber || generateReceiptNumber(order.id);
  const cleanProvider = provider.trim().slice(0, 32) || "sandbox";
  const cleanTransactionId = transactionId.trim().slice(0, 120);
  const cleanBrand = cardBrand?.trim().toLowerCase().slice(0, 32) || null;
  const cleanLast4 = cardLast4?.trim().slice(0, 8) || null;

  const updated = await prisma.order.updateMany({
    where: {
      id: cleanOrderId,
      paymentMethod: "ONLINE",
      status: "PENDING_PAYMENT",
      isPaid: false,
    },
    data: {
      isPaid: true,
      paidAt: now,
      status: "PREPARING",
      paymentProvider: cleanProvider,
      transactionId: cleanTransactionId,
      cardBrand: cleanBrand,
      cardLast4: cleanLast4,
      paymentFailureReason: null,
      receiptNumber,
    },
  });

  if (updated.count !== 1) {
    const latest = await prisma.order.findUnique({
      where: { id: cleanOrderId },
      select: {
        isPaid: true,
        receiptNumber: true,
        transactionId: true,
        cardBrand: true,
        cardLast4: true,
      },
    });
    if (latest?.isPaid) {
      return {
        ok: true as const,
        alreadyPaid: true,
        receiptNumber: latest.receiptNumber || receiptNumber,
        transactionId: latest.transactionId || cleanTransactionId,
        cardBrand: latest.cardBrand,
        cardLast4: latest.cardLast4,
        message: "Pago confirmado previamente.",
      };
    }
    return {
      ok: false as const,
      statusCode: 409,
      message: "No se pudo confirmar el pago porque la orden cambió de estado.",
    };
  }

  return {
    ok: true as const,
    alreadyPaid: false,
    receiptNumber,
    transactionId: cleanTransactionId,
    cardBrand: cleanBrand,
    cardLast4: cleanLast4,
    message: "Pago acreditado correctamente. Tu pedido pasó a preparación.",
  };
};

interface RecordFailureParams {
  orderId: string;
  provider: string;
  reason: string;
  cardBrand?: string | null;
  cardLast4?: string | null;
}

export const recordOrderPaymentFailure = async ({
  orderId,
  provider,
  reason,
  cardBrand,
  cardLast4,
}: RecordFailureParams) => {
  const cleanOrderId = orderId.trim();
  const cleanReason =
    reason.trim().slice(0, 250) || "Pago rechazado por el emisor o cancelado por el usuario.";
  const cleanProvider = provider.trim().slice(0, 32) || "sandbox";
  const cleanBrand = cardBrand?.trim().toLowerCase().slice(0, 32);
  const cleanLast4 = cardLast4?.trim().slice(0, 8);

  await prisma.order.updateMany({
    where: {
      id: cleanOrderId,
      paymentMethod: "ONLINE",
      status: "PENDING_PAYMENT",
      isPaid: false,
    },
    data: {
      paymentProvider: cleanProvider,
      paymentFailureReason: cleanReason,
      ...(cleanBrand ? { cardBrand: cleanBrand } : {}),
      ...(cleanLast4 ? { cardLast4: cleanLast4 } : {}),
    },
  });
};
