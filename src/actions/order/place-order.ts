"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Address } from "@/interfaces";
import { DeliveryMethod, PaymentMethod, Prisma, Size } from "@prisma/client";

class OrderValidationError extends Error {}

interface OrderItemDto {
  productId: string;
  quantity: number;
  size: Size;
}

interface PlaceOrderDto {
  orderItems: OrderItemDto[];
  address: Address;
  paymentMethod: typeof PaymentMethod.CASH_ON_DELIVERY;
  expectedTotal: number;
  idempotencyKey?: string;
}

export const placeOrder = async (dto: PlaceOrderDto) => {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return {
      ok: false,
      message: "No hay sesión de usuario activa",
    };
  }

  const userId = (session.user as { id?: string }).id;
  if (!userId) return { ok: false, message: "No hay sesión de usuario activa" };

  const { orderItems, address, paymentMethod, expectedTotal, idempotencyKey } = dto;
  const cleanIdempotencyKey =
    typeof idempotencyKey === "string" && idempotencyKey.trim().length > 0
      ? idempotencyKey.trim().slice(0, 100)
      : undefined;

  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    return { ok: false, message: "El carrito está vacío" };
  }
  if (paymentMethod !== PaymentMethod.CASH_ON_DELIVERY) {
    return { ok: false, message: "El único método disponible es efectivo al recibir" };
  }
  if (!Number.isFinite(expectedTotal) || typeof address?.zoneId !== "string") {
    return { ok: false, message: "Los datos del pedido no son válidos" };
  }

  try {
    if (cleanIdempotencyKey) {
      const existingOrder = await prisma.order.findUnique({
        where: {
          userId_idempotencyKey: {
            userId,
            idempotencyKey: cleanIdempotencyKey,
          },
        },
        select: { id: true },
      });

      if (existingOrder) {
        return {
          ok: true,
          orderId: existingOrder.id,
          idempotentReplay: true,
          message: "Orden ya registrada",
        };
      }
    }

    // Iniciar transacción de base de datos
    const transaction = await prisma.$transaction(async (tx) => {
      const zone = await tx.deliveryZone.findUnique({ where: { id: address.zoneId } });
      if (!zone) throw new OrderValidationError("Selecciona una zona de entrega válida");
      const deliveryMethod = zone.name.toLowerCase().includes("retiro")
        ? DeliveryMethod.PICKUP
        : DeliveryMethod.DELIVERY;
      const lines: Array<OrderItemDto & { price: number }> = [];

      // Use the same lock order for checkouts that share products.
      for (const item of orderItems.toSorted((a, b) => a.productId.localeCompare(b.productId))) {
        if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
          throw new OrderValidationError("La cantidad de cada artículo debe ser un entero positivo");
        }
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product || !product.isActive) {
          throw new OrderValidationError("Uno de los productos seleccionados no existe o no está disponible");
        }

        if (!product.sizes.includes(item.size)) {
          throw new OrderValidationError(`La talla seleccionada no está disponible para "${product.title}"`);
        }

        const updated = await tx.product.updateMany({
          where: { id: item.productId, inStock: { gte: item.quantity } },
          data: { inStock: { decrement: item.quantity } },
        });
        if (updated.count !== 1) {
          throw new OrderValidationError(
            `El producto "${product.title}" no cuenta con suficiente inventario`
          );
        }
        lines.push({
          productId: item.productId,
          quantity: item.quantity,
          size: item.size,
          price: Math.round(product.price * 100),
        });
      }

      const subTotal = lines.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const tax = Math.round(subTotal * 0.16);
      const deliveryFee = Math.round(zone.deliveryFee * 100);
      const total = subTotal + tax + deliveryFee;
      if (Math.round(expectedTotal * 100) !== total) {
        throw new OrderValidationError("El total cambió. Actualiza el carrito y revisa el importe antes de confirmar.");
      }

      const itemsInOrder = orderItems.reduce((acc, item) => acc + item.quantity, 0);

      const order = await tx.order.create({
        data: {
          userId,
          subTotal: subTotal / 100,
          tax: tax / 100,
          deliveryFee: deliveryFee / 100,
          total: total / 100,
          itemsInOrder,
          deliveryMethod,
          paymentMethod,
          status: "PENDING_PAYMENT",
          isPaid: false,
          idempotencyKey: cleanIdempotencyKey ?? null,
          OrderItem: {
            create: lines.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              size: item.size,
              price: item.price / 100,
            })),
          },
        },
      });

      // 3. Crear la dirección asociada a la orden
      await tx.orderAddress.create({
        data: {
          orderId: order.id,
          firstName: address.firstName,
          lastName: address.lastName,
          address: address.address,
          address2: address.address2 || "",
          postalCode: address.postalCode,
          phone: address.phone,
          zoneId: address.zoneId,
          city: "Tlapa de Comonfort",
          state: "Guerrero",
        },
      });

      return order;
    });

    return {
      ok: true,
      orderId: transaction.id,
      message: "Orden creada con éxito",
    };
  } catch (error: unknown) {
    if (
      cleanIdempotencyKey &&
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existingOrder = await prisma.order.findUnique({
        where: {
          userId_idempotencyKey: {
            userId,
            idempotencyKey: cleanIdempotencyKey,
          },
        },
        select: { id: true },
      });
      if (existingOrder) {
        return {
          ok: true,
          orderId: existingOrder.id,
          idempotentReplay: true,
          message: "Orden ya registrada",
        };
      }
    }
    console.error("Error al procesar la orden:", error);
    return {
      ok: false,
      message: error instanceof OrderValidationError ? error.message : "No se pudo procesar la compra",
    };
  }
};
