import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getMobileAuthUser, MOBILE_NO_STORE_HEADERS } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

class MobileCancelError extends Error {}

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

  const orderId = (params.id || "").trim();
  const body = (await req.json().catch(() => ({}))) as { reason?: string };
  const cleanReason = typeof body.reason === "string" ? body.reason.trim().slice(0, 250) : "";

  try {
    const shortFolio = orderId.split("-")[0]?.toUpperCase() || orderId;
    const restoredItems = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        select: { id: true, userId: true, status: true, isPaid: true, stockRestored: true },
      });

      if (!order) throw new MobileCancelError("La orden no existe");
      if (order.userId !== user.id) throw new MobileCancelError("No autorizado");
      if (order.status !== "PENDING_PAYMENT" || order.isPaid) {
        throw new MobileCancelError(
          "El pedido ya está en preparación o pagado; contáctanos por WhatsApp"
        );
      }

      const upd = await tx.order.updateMany({
        where: {
          id: orderId,
          userId: user.id,
          status: "PENDING_PAYMENT",
          isPaid: false,
          stockRestored: false,
        },
        data: {
          status: "CANCELLED",
          stockRestored: true,
          cancelledAt: new Date(),
          cancellationReason:
            cleanReason || "Cancelado por el cliente desde la app iOS antes de preparación",
        },
      });
      if (upd.count !== 1) {
        throw new MobileCancelError("La orden ya no puede cancelarse en este estado");
      }

      const items = await tx.orderItem.findMany({
        where: { orderId },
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
            orderId,
            type: "CANCEL_RESTORE",
            quantity: item.quantity,
            previousStock,
            newStock,
            note: `Reposición por cancelación iOS orden #${shortFolio} (${item.sku || item.size})`,
            createdBy: user.id,
          },
        });
        count += item.quantity;
      }

      return count;
    });

    return NextResponse.json(
      {
        ok: true,
        restoredItems,
        message: "Pedido cancelado y existencias devueltas al inventario",
      },
      { headers: MOBILE_NO_STORE_HEADERS }
    );
  } catch (error) {
    const msg = error instanceof MobileCancelError ? error.message : "No se pudo cancelar el pedido";
    return NextResponse.json(
      { ok: false, message: msg },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
}
