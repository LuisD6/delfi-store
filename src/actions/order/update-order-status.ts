"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export type ManageableOrderStatus = "PREPARING" | "SHIPPED" | "DELIVERED" | "CANCELLED";

interface UpdateOrderStatusInput {
  orderId: string;
  nextStatus: ManageableOrderStatus;
  cancellationReason?: string;
  markPaid?: boolean;
  carrierName?: string;
  trackingNumber?: string;
}

class OrderTransitionError extends Error {}

export async function applyOrderStatusTransition({
  orderId,
  nextStatus,
  cancellationReason,
  markPaid = false,
  carrierName,
  trackingNumber,
}: UpdateOrderStatusInput, actorId = "admin") {
  const cleanOrderId = typeof orderId === "string" ? orderId.trim() : "";
  if (!cleanOrderId) {
    return { ok: false, message: "El identificador de la orden no es válido" };
  }

  const cleanReason =
    typeof cancellationReason === "string" ? cancellationReason.trim().slice(0, 300) : "";
  const cleanCarrier =
    typeof carrierName === "string" ? carrierName.trim().slice(0, 60) : "";
  const cleanTracking =
    typeof trackingNumber === "string" ? trackingNumber.trim().slice(0, 80) : "";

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
      const shortFolio = cleanOrderId.split("-")[0]?.toUpperCase() || cleanOrderId;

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

      if (nextStatus === "SHIPPED") {
        const finalCarrier = cleanCarrier || "Reparto Local Tlapa";
        const finalTracking = cleanTracking || `DS-TLP-${shortFolio}`;
        const updated = await tx.order.updateMany({
          where: {
            id: cleanOrderId,
            status: { in: ["PENDING_PAYMENT", "PREPARING"] },
          },
          data: {
            status: "SHIPPED",
            carrierName: finalCarrier,
            trackingNumber: finalTracking,
            shippedAt: now,
          },
        });
        if (updated.count !== 1) {
          throw new OrderTransitionError(
            "Solo órdenes pendientes o en preparación pueden despacharse"
          );
        }
        return {
          status: "SHIPPED" as const,
          restoredItems: 0,
          message: `Orden despachada vía ${finalCarrier} (Guía ${finalTracking})`,
        };
      }

      if (nextStatus === "DELIVERED") {
        const updated = await tx.order.updateMany({
          where: {
            id: cleanOrderId,
            status: { in: ["PENDING_PAYMENT", "PREPARING", "SHIPPED"] },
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

      // CANCELLED con reposición atómica de inventario + variante SKU + Kardex
      const cancelled = await tx.order.updateMany({
        where: {
          id: cleanOrderId,
          status: { in: ["PENDING_PAYMENT", "PREPARING", "SHIPPED"] },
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
        select: { productId: true, quantity: true, size: true, sku: true },
      });

      let restoredItems = 0;
      for (const item of items.toSorted((a, b) =>
        `${a.productId}:${a.size}`.localeCompare(`${b.productId}:${b.size}`)
      )) {
        const variant = await tx.productVariant.findUnique({
          where: { productId_size: { productId: item.productId, size: item.size } },
        });

        let previousStock = 0;
        let newStock = item.quantity;

        if (variant) {
          previousStock = variant.stock;
          newStock = variant.stock + item.quantity;
          await tx.productVariant.update({
            where: { id: variant.id },
            data: { stock: { increment: item.quantity } },
          });
        } else {
          const prod = await tx.product.findUnique({
            where: { id: item.productId },
            select: { inStock: true },
          });
          previousStock = prod?.inStock ?? 0;
          newStock = previousStock + item.quantity;
        }

        await tx.product.update({
          where: { id: item.productId },
          data: { inStock: { increment: item.quantity } },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            variantId: variant?.id ?? null,
            orderId: cleanOrderId,
            type: "CANCEL_RESTORE",
            quantity: item.quantity,
            previousStock,
            newStock,
            note: `Reposición por cancelación admin orden #${shortFolio} (${item.sku || item.size})`,
            createdBy: actorId,
          },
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

  const sessionUser = session.user as { id?: string; role?: string };
  if (sessionUser.role !== "admin") {
    return { ok: false, message: "No tiene permisos de administrador" };
  }

  const res = await applyOrderStatusTransition(input, sessionUser.id || "admin");
  if (res.ok) {
    revalidatePath("/admin/orders");
    revalidatePath("/admin/inventory");
    revalidatePath(`/orders/${input.orderId}`);
    revalidatePath("/orders");
    revalidatePath("/");
  }

  return res;
};
