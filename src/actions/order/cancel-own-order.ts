"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

interface CancelOwnOrderInput {
  orderId: string;
  reason?: string;
}

class CustomerCancelError extends Error {}

export const cancelOwnOrder = async ({ orderId, reason }: CancelOwnOrderInput) => {
  const session = await getServerSession(authOptions);
  const sessionUserId = (session?.user as { id?: string } | undefined)?.id;

  if (!session?.user || !sessionUserId) {
    return { ok: false, message: "Debe iniciar sesión para cancelar el pedido" };
  }

  const cleanOrderId = typeof orderId === "string" ? orderId.trim() : "";
  if (!cleanOrderId) {
    return { ok: false, message: "Identificador de orden inválido" };
  }

  const cleanReason =
    typeof reason === "string" ? reason.trim().slice(0, 250) : "";

  try {
    const shortFolio = cleanOrderId.split("-")[0]?.toUpperCase() || cleanOrderId;
    const restoredItems = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: cleanOrderId },
        select: { id: true, userId: true, status: true, isPaid: true, stockRestored: true },
      });

      if (!order) {
        throw new CustomerCancelError("La orden no existe");
      }

      if (order.userId !== sessionUserId) {
        throw new CustomerCancelError("No tienes permiso para cancelar esta orden");
      }

      if (order.status !== "PENDING_PAYMENT" || order.isPaid) {
        throw new CustomerCancelError(
          "El pedido ya está en preparación o pagado; contáctanos por WhatsApp para cancelarlo"
        );
      }

      const now = new Date();
      const updated = await tx.order.updateMany({
        where: {
          id: cleanOrderId,
          userId: sessionUserId,
          status: "PENDING_PAYMENT",
          isPaid: false,
          stockRestored: false,
        },
        data: {
          status: "CANCELLED",
          stockRestored: true,
          cancelledAt: now,
          cancellationReason:
            cleanReason || "Cancelado por el cliente antes de iniciar preparación",
        },
      });

      if (updated.count !== 1) {
        throw new CustomerCancelError("La orden ya no puede cancelarse en este estado");
      }

      const items = await tx.orderItem.findMany({
        where: { orderId: cleanOrderId },
        select: { productId: true, quantity: true, size: true, sku: true },
      });

      let count = 0;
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
            note: `Reposición por cancelación del cliente orden #${shortFolio} (${item.sku || item.size})`,
            createdBy: sessionUserId,
          },
        });

        count += item.quantity;
      }

      return count;
    });

    revalidatePath(`/orders/${cleanOrderId}`);
    revalidatePath("/orders");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/inventory");
    revalidatePath("/");

    return {
      ok: true,
      restoredItems,
      message: "Tu pedido fue cancelado y las unidades volvieron al catálogo",
    };
  } catch (error: unknown) {
    console.error("Error al cancelar pedido propio:", error);
    return {
      ok: false,
      message:
        error instanceof CustomerCancelError
          ? error.message
          : "No se pudo cancelar el pedido",
    };
  }
};
