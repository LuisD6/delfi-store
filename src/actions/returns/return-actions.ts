"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { ReturnResolution, ReturnStatus } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

class ReturnActionError extends Error {}

interface CreateReturnInput {
  orderId: string;
  reason: string;
  resolution: ReturnResolution;
}

const ALLOWED_RESOLUTIONS = new Set<ReturnResolution>([
  ReturnResolution.SIZE_EXCHANGE,
  ReturnResolution.REFUND,
  ReturnResolution.STORE_CREDIT,
]);

export const createReturnRequest = async ({
  orderId,
  reason,
  resolution,
}: CreateReturnInput) => {
  const session = await getServerSession(authOptions);
  const sessionUserId = (session?.user as { id?: string } | undefined)?.id;

  if (!session?.user || !sessionUserId) {
    return { ok: false, message: "Debe iniciar sesión para solicitar una devolución" };
  }

  const cleanOrderId = (orderId || "").trim();
  const cleanReason = (reason || "").trim().slice(0, 350);

  if (!cleanOrderId || cleanReason.length < 5) {
    return {
      ok: false,
      message: "Describe brevemente el motivo de cambio o devolución (mín. 5 caracteres)",
    };
  }

  if (!ALLOWED_RESOLUTIONS.has(resolution)) {
    return { ok: false, message: "Selecciona un tipo de resolución válido" };
  }

  try {
    const order = await prisma.order.findUnique({
      where: { id: cleanOrderId },
      select: { id: true, userId: true, status: true },
    });

    if (!order) {
      return { ok: false, message: "Orden no encontrada" };
    }
    if (order.userId !== sessionUserId) {
      return { ok: false, message: "No autorizado sobre esta orden" };
    }
    if (order.status !== "DELIVERED") {
      return {
        ok: false,
        message: "Las devoluciones aplican únicamente sobre pedidos ya entregados",
      };
    }

    const existingPending = await prisma.returnRequest.findFirst({
      where: {
        orderId: cleanOrderId,
        status: ReturnStatus.REQUESTED,
      },
    });
    if (existingPending) {
      return {
        ok: false,
        message: "Ya existe una solicitud pendiente para este pedido",
      };
    }

    await prisma.returnRequest.create({
      data: {
        orderId: cleanOrderId,
        userId: sessionUserId,
        reason: cleanReason,
        resolution,
        status: ReturnStatus.REQUESTED,
      },
    });

    revalidatePath(`/orders/${cleanOrderId}`);
    revalidatePath("/admin/returns");
    revalidatePath("/admin");

    return {
      ok: true,
      message: "Solicitud RMA enviada. Tienda Ortiz la revisará a la brevedad.",
    };
  } catch (error) {
    console.error("Error al crear solicitud RMA:", error);
    return { ok: false, message: "No se pudo registrar la solicitud de devolución" };
  }
};

export const getReturnsAdmin = async () => {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "admin") {
    return { ok: false as const, returns: [], message: "No autorizado" };
  }

  const rows = await prisma.returnRequest.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      user: { select: { name: true, email: true } },
      order: {
        select: {
          id: true,
          total: true,
          receiptNumber: true,
          channel: true,
          OrderItem: {
            include: {
              product: { select: { title: true } },
            },
          },
        },
      },
    },
  });

  return {
    ok: true as const,
    returns: rows.map((r) => ({
      id: r.id,
      orderId: r.orderId,
      folio: r.order.receiptNumber || r.order.id.split("-")[0]?.toUpperCase() || r.order.id,
      orderTotal: r.order.total,
      channel: r.order.channel,
      customerName: r.user.name,
      customerEmail: r.user.email,
      reason: r.reason,
      resolution: r.resolution,
      status: r.status,
      restockApproved: r.restockApproved,
      adminNotes: r.adminNotes,
      createdAt: r.createdAt.toISOString(),
      items: r.order.OrderItem.map((it) => ({
        title: it.product.title,
        size: it.size,
        quantity: it.quantity,
      })),
    })),
  };
};

interface ResolveReturnInput {
  returnId: string;
  decision: "APPROVED" | "REJECTED" | "COMPLETED";
  restock: boolean;
  adminNotes?: string;
}

export const resolveReturnRequest = async ({
  returnId,
  decision,
  restock,
  adminNotes,
}: ResolveReturnInput) => {
  const session = await getServerSession(authOptions);
  const sessionUser = session?.user as { id?: string; role?: string } | undefined;
  if (!session?.user || !sessionUser?.id || sessionUser.role !== "admin") {
    return { ok: false, message: "No autorizado" };
  }

  const cleanId = (returnId || "").trim();
  const cleanNotes = (adminNotes || "").trim().slice(0, 280) || null;

  if (!cleanId || !["APPROVED", "REJECTED", "COMPLETED"].includes(decision)) {
    return { ok: false, message: "Datos inválidos para resolver la devolución" };
  }

  try {
    const out = await prisma.$transaction(async (tx) => {
      const reqRow = await tx.returnRequest.findUnique({
        where: { id: cleanId },
        include: {
          order: {
            include: {
              OrderItem: {
                select: { productId: true, size: true, quantity: true, sku: true },
              },
            },
          },
        },
      });

      if (!reqRow) {
        throw new ReturnActionError("Solicitud RMA no encontrada");
      }

      const shouldRestock =
        (decision === "APPROVED" || decision === "COMPLETED") &&
        restock &&
        !reqRow.restockApproved;

      if (shouldRestock) {
        const shortFolio = reqRow.order.id.split("-")[0]?.toUpperCase() || reqRow.order.id;

        for (const item of reqRow.order.OrderItem.toSorted((a, b) =>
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
              orderId: reqRow.orderId,
              type: "RETURN_IN",
              quantity: item.quantity,
              previousStock,
              newStock,
              note: `Reingreso RMA aprobado orden #${shortFolio} (${item.sku || item.size})`,
              createdBy: sessionUser.id!,
            },
          });
        }
      }

      await tx.returnRequest.update({
        where: { id: cleanId },
        data: {
          status: decision,
          adminNotes: cleanNotes,
          restockApproved: reqRow.restockApproved || shouldRestock,
        },
      });

      return {
        orderId: reqRow.orderId,
        restocked: shouldRestock,
      };
    });

    revalidatePath("/admin/returns");
    revalidatePath("/admin/inventory");
    revalidatePath("/admin/pos");
    revalidatePath("/admin");
    revalidatePath(`/orders/${out.orderId}`);
    revalidatePath("/");

    return {
      ok: true,
      message: out.restocked
        ? "Devolución aprobada y unidades reingresadas al inventario (Kardex RETURN_IN)"
        : `Solicitud actualizada a estado ${decision}`,
    };
  } catch (error: unknown) {
    console.error("Error al resolver RMA:", error);
    return {
      ok: false,
      message: error instanceof ReturnActionError ? error.message : "No se pudo actualizar la devolución",
    };
  }
};
