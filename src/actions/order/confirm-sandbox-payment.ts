"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { markOrderPaidAtomic, recordOrderPaymentFailure } from "@/lib/payments";

export interface ConfirmSandboxPaymentInput {
  orderId: string;
  channel?: "CARD" | "SPEI";
  outcome?: "APPROVED" | "DECLINED";
  cardBrand?: string;
  cardLast4?: string;
  holderName?: string;
  failureReason?: string;
  used3ds?: boolean;
}

const ALLOWED_BRANDS = new Set(["visa", "mastercard", "amex", "spei", "unknown"]);

export const confirmSandboxPayment = async (
  rawInput: string | ConfirmSandboxPaymentInput
) => {
  const input: ConfirmSandboxPaymentInput =
    typeof rawInput === "string" ? { orderId: rawInput } : rawInput;

  const session = await getServerSession(authOptions);
  const sessionUserId = (session?.user as { id?: string } | undefined)?.id;

  if (!session?.user || !sessionUserId) {
    return { ok: false, message: "Debe iniciar sesión para confirmar el pago" };
  }

  const cleanOrderId = typeof input.orderId === "string" ? input.orderId.trim() : "";
  if (!cleanOrderId) {
    return { ok: false, message: "Identificador de orden inválido" };
  }

  const channel = input.channel === "SPEI" ? "SPEI" : "CARD";
  const outcome = input.outcome === "DECLINED" ? "DECLINED" : "APPROVED";

  const rawBrand = (input.cardBrand || (channel === "SPEI" ? "spei" : "visa"))
    .trim()
    .toLowerCase();
  const safeBrand = ALLOWED_BRANDS.has(rawBrand) ? rawBrand : "unknown";

  let safeLast4: string | null = null;
  if (channel === "SPEI") {
    safeLast4 = "SPEI";
  } else if (typeof input.cardLast4 === "string" && /^\d{4}$/.test(input.cardLast4.trim())) {
    safeLast4 = input.cardLast4.trim();
  } else {
    safeLast4 = "4242";
  }

  try {
    const order = await prisma.order.findUnique({
      where: { id: cleanOrderId },
      select: { id: true, userId: true, paymentMethod: true, status: true, isPaid: true },
    });

    if (!order) {
      return { ok: false, message: "Orden no encontrada" };
    }

    if (order.userId !== sessionUserId) {
      return { ok: false, message: "No autorizado para pagar esta orden" };
    }

    if (order.paymentMethod !== "ONLINE") {
      return { ok: false, message: "Solo las órdenes en línea admiten pago electrónico" };
    }

    if (order.isPaid) {
      return { ok: false, message: "Esta orden ya fue pagada" };
    }

    if (order.status !== "PENDING_PAYMENT") {
      return { ok: false, message: "La orden ya no admite cobro en este estado" };
    }

    if (outcome === "DECLINED") {
      const cleanReason =
        typeof input.failureReason === "string" && input.failureReason.trim().length > 0
          ? input.failureReason.trim().slice(0, 250)
          : "Tarjeta rechazada por el banco emisor: fondos insuficientes (código 51).";

      await recordOrderPaymentFailure({
        orderId: cleanOrderId,
        provider: "sandbox",
        reason: cleanReason,
        cardBrand: safeBrand,
        cardLast4: safeLast4,
      });

      revalidatePath(`/orders/${cleanOrderId}`);

      return {
        ok: false,
        declined: true,
        message: cleanReason,
      };
    }

    const prefix = channel === "SPEI" ? "SBX-SPEI" : input.used3ds ? "SBX-3DS" : "SBX-CARD";
    const randomToken = Math.random().toString(36).slice(2, 8).toUpperCase();
    const transactionId = `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomToken}`;

    const result = await markOrderPaidAtomic({
      orderId: cleanOrderId,
      provider: "sandbox",
      transactionId,
      cardBrand: safeBrand,
      cardLast4: safeLast4,
    });

    if (!result.ok) {
      return { ok: false, message: result.message };
    }

    revalidatePath(`/orders/${cleanOrderId}`);
    revalidatePath("/orders");
    revalidatePath("/admin/orders");

    return {
      ok: true,
      receiptNumber: result.receiptNumber,
      transactionId: result.transactionId,
      cardBrand: result.cardBrand,
      cardLast4: result.cardLast4,
      message:
        channel === "SPEI"
          ? "Transferencia SPEI simulada acreditada. Tu pedido pasó a preparación."
          : input.used3ds
          ? "Autenticación 3D Secure y cobro simulado aprobados. Tu pedido pasó a preparación."
          : "Pago simulado (Sandbox) aprobado. Tu pedido pasó a preparación.",
    };
  } catch (error) {
    console.error("Error al confirmar pago Sandbox:", error);
    return { ok: false, message: "No se pudo procesar la simulación de pago" };
  }
};
