"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export type ManageableOrderStatus = "PREPARING" | "DELIVERED" | "CANCELLED";

interface UpdateOrderStatusInput {
  orderId: string;
  nextStatus: ManageableOrderStatus;
  cancellationReason?: string;
  markPaid?: boolean;
}

class OrderTransitionError extends Error {}

export async function applyOrderStatusTransition({
  orderId,
  nextStatus,
  cancellationReason,
  markPaid = false,
}: UpdateOrderStatusInput) {
  const cleanOrderId = typeof orderId === "string" ? orderId.trim() : "";
  if (!cleanOrderId) {
    return { ok: false, message: "El identificador de la orden no es válido" };
  }

  const cleanReason =
    typeof cancellationReason === "string" ? cancellationReason.trim().slice(0, 300) : "";

  try {
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: cleanOrderId },
        select: {
          id: true,
          status: true,
          stockRestored: true,
          isPaid: true,
          paidAt: true,
          paymentMethod: true,
        },
      });

      if (!existing) {
        throw new OrderTransitionError("La orden solicitada no existe");
      }

      const now = new Date();

      if (nextStatus === "PREPARING") {
        const shouldMarkPaid = Boolean(markPaid) && !existing.isPaid;
        const updated = await tx.order.updateMany({
          where: { id: cleanOrderId, status: "PENDING_PAYMENT" },
          data: {
            status: "PREPARING",
            ...(shouldMarkPaid ? { isPaid: true, paidAt: now } : {}),
          },
        });
        if (updated.count !== 1) {
          throw new OrderTransitionError(
            "Solo las órdenes recién recibidas pueden pasar a preparación"
          );
        }
        return {
          status: "PREPARING" as const,
          restoredItems: 0,
          message: shouldMarkPaid
            ? "Pago confirmado y orden marcada en preparación"
            : "Orden marcada en preparación",
        };
      }

      if (nextStatus === "DELIVERED") {
        const updated = await tx.order.updateMany({
          where: {
            id: cleanOrderId,
            status: { in: ["PENDING_PAYMENT", "PREPARING"] },
          },
          data: {
            status: "DELIVERED",
            isPaid: true,
            paidAt: existing.paidAt ?? now,
            deliveredAt: now,
          },
        });
        if (updated.count !== 1) {
          throw new OrderTransitionError(
            "La orden no se encuentra activa para entrega y cobro"
          );
        }
        return {
          status: "DELIVERED" as const,
          restoredItems: 0,
          message: existing.isPaid
            ? "Entrega registrada correctamente"
            : existing.paymentMethod === "CARD_ON_DELIVERY"
            ? "Entrega y cobro con tarjeta en terminal registrados"
            : "Entrega y cobro registrados correctamente",
        };
      }

      // CANCELLED con reposición atómica de inventario una sola vez
      const cancelled = await tx.order.updateMany({
        where: {
          id: cleanOrderId,
          status: { in: ["PENDING_PAYMENT", "PREPARING"] },
          stockRestored: false,
        },
        data: {
          status: "CANCELLED",
          stockRestored: true,
          cancelledAt: now,
          cancellationReason: cleanReason || "Cancelado por administrador",
        },
      });

      if (cancelled.count !== 1) {
        throw new OrderTransitionError(
          "La orden ya fue cancelada o entregada y no puede modificarse"
        );
      }

      const items = await tx.orderItem.findMany({
        where: { orderId: cleanOrderId },
        select: { productId: true, quantity: true },
      });

      let restoredItems = 0;
      for (const item of items.toSorted((a, b) => a.productId.localeCompare(b.productId))) {
        await tx.product.update({
          where: { id: item.productId },
          data: { inStock: { increment: item.quantity } },
        });
        restoredItems += item.quantity;
      }

      return {
        status: "CANCELLED" as const,
        restoredItems,
        message: "Orden cancelada y existencias repuestas en inventario",
      };
    });

    return {
      ok: true,
      status: result.status,
      restoredItems: result.restoredItems,
      message: result.message,
    };
  } catch (error: unknown) {
    console.error("Error al actualizar estado de orden:", error);
    return {
      ok: false,
      message:
        error instanceof OrderTransitionError
          ? error.message
          : "No se pudo actualizar el estado de la orden",
    };
  }
}

export const updateOrderStatus = async (input: UpdateOrderStatusInput) => {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return { ok: false, message: "Debe estar autenticado para realizar esta acción" };
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return { ok: false, message: "No tiene permisos de administrador" };
  }

  const res = await applyOrderStatusTransition(input);
  if (res.ok) {
    revalidatePath("/admin/orders");
    revalidatePath(`/orders/${input.orderId}`);
    revalidatePath("/orders");
    revalidatePath("/");
  }

  return res;
};
