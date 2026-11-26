"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const confirmSandboxPayment = async (orderId: string) => {
  const session = await getServerSession(authOptions);
  const sessionUserId = (session?.user as { id?: string } | undefined)?.id;

  if (!session?.user || !sessionUserId) {
    return { ok: false, message: "Debe iniciar sesión para confirmar el pago" };
  }

  const cleanOrderId = typeof orderId === "string" ? orderId.trim() : "";
  if (!cleanOrderId) {
    return { ok: false, message: "Identificador de orden inválido" };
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
      return { ok: false, message: "Solo las órdenes en línea admiten confirmación Sandbox" };
    }

    if (order.isPaid) {
      return { ok: false, message: "Esta orden ya fue pagada" };
    }

    if (order.status !== "PENDING_PAYMENT") {
      return { ok: false, message: "La orden ya no admite cobro en este estado" };
    }

    const now = new Date();
    const updated = await prisma.order.updateMany({
      where: {
        id: cleanOrderId,
        userId: sessionUserId,
        paymentMethod: "ONLINE",
        status: "PENDING_PAYMENT",
        isPaid: false,
      },
      data: {
        isPaid: true,
        paidAt: now,
        status: "PREPARING",
      },
    });

    if (updated.count !== 1) {
      return { ok: false, message: "No se pudo confirmar el pago en línea" };
    }

    revalidatePath(`/orders/${cleanOrderId}`);
    revalidatePath("/orders");
    revalidatePath("/admin/orders");

    return {
      ok: true,
      message: "Pago simulado (Sandbox) aprobado. Tu pedido pasó a preparación.",
    };
  } catch (error) {
    console.error("Error al confirmar pago Sandbox:", error);
    return { ok: false, message: "No se pudo procesar la simulación de pago" };
  }
};
