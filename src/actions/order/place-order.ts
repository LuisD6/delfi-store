"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { calculateOrderPricing, type AppliedCouponSummary } from "@/lib/pricing";
import { Address } from "@/interfaces";
import { DeliveryMethod, OrderChannel, PaymentMethod, Prisma, Size } from "@prisma/client";

class OrderValidationError extends Error {}

interface OrderItemDto {
  productId: string;
  quantity: number;
  size: Size;
}

interface PlaceOrderDto {
  orderItems: OrderItemDto[];
  address: Address;
  paymentMethod: PaymentMethod;
  expectedTotal: number;
  couponCode?: string;
  idempotencyKey?: string;
}

const ALLOWED_PAYMENT_METHODS = new Set<PaymentMethod>([
  PaymentMethod.CASH_ON_DELIVERY,
  PaymentMethod.TRANSFER,
  PaymentMethod.CARD_ON_DELIVERY,
  PaymentMethod.ONLINE,
]);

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

  const { orderItems, address, paymentMethod, expectedTotal, couponCode, idempotencyKey } = dto;
  const cleanIdempotencyKey =
    typeof idempotencyKey === "string" && idempotencyKey.trim().length > 0
      ? idempotencyKey.trim().slice(0, 100)
      : undefined;
  const cleanCouponCode =
    typeof couponCode === "string" && couponCode.trim().length > 0
      ? couponCode.trim().toUpperCase().slice(0, 24)
      : undefined;

  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    return { ok: false, message: "El carrito está vacío" };
  }
  if (!ALLOWED_PAYMENT_METHODS.has(paymentMethod)) {
    return { ok: false, message: "El método de pago seleccionado no es válido" };
  }
  if (!Number.isFinite(expectedTotal) || typeof address?.zoneId !== "string") {
    return { ok: false, message: "Los datos del pedido no son válidos" };
  }

  const firstName = typeof address.firstName === "string" ? address.firstName.trim() : "";
  const lastName = typeof address.lastName === "string" ? address.lastName.trim() : "";
  const noStreetName = Boolean(address.noStreetName);
  const rawStreet = typeof address.address === "string" ? address.address.trim() : "";
  const street = noStreetName ? rawStreet || "Calle sin nombre" : rawStreet;
  const address2 = typeof address.address2 === "string" ? address.address2.trim() : "";
  const postalCode = typeof address.postalCode === "string" ? address.postalCode.trim() : "";
  const phone = typeof address.phone === "string" ? address.phone.trim() : "";

  if (!firstName || !lastName || !phone || (!noStreetName && !street)) {
    return { ok: false, message: "Completa los datos de entrega requeridos" };
  }
  if (noStreetName && address2.length < 5) {
    return { ok: false, message: "Indica referencias claras cuando tu calle no tiene nombre" };
  }
  if (postalCode.length > 0 && !/^\d{5}$/.test(postalCode)) {
    return { ok: false, message: "El código postal opcional debe tener 5 dígitos" };
  }

  const hasLat = address.latitude !== undefined && address.latitude !== null;
  const hasLng = address.longitude !== undefined && address.longitude !== null;
  let latitude: number | null = null;
  let longitude: number | null = null;
  if (hasLat !== hasLng) {
    return { ok: false, message: "Coordenadas de mapa incompletas" };
  }
  if (hasLat && hasLng) {
    const lat = Number(address.latitude);
    const lng = Number(address.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 14 || lat > 33 || lng < -119 || lng > -86) {
      return { ok: false, message: "Coordenadas de ubicación fuera de rango" };
    }
    latitude = lat;
    longitude = lng;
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

    const transaction = await prisma.$transaction(async (tx) => {
      const zone = await tx.deliveryZone.findUnique({ where: { id: address.zoneId } });
      if (!zone) throw new OrderValidationError("Selecciona una zona de entrega válida");
      const isPickup = zone.name.toLowerCase().includes("retiro");
      const deliveryMethod = isPickup ? DeliveryMethod.PICKUP : DeliveryMethod.DELIVERY;

      const lines: Array<
        OrderItemDto & {
          price: number;
          sku: string | null;
          variantId: string | null;
          previousStock: number;
          newStock: number;
          title: string;
        }
      > = [];

      // Orden determinístico de bloqueo para evitar deadlocks en checkouts concurrentes
      for (const item of orderItems.toSorted((a, b) =>
        `${a.productId}:${a.size}`.localeCompare(`${b.productId}:${b.size}`)
      )) {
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

        // Descuento por variante SKU cuando existe la talla en ProductVariant
        const variant = await tx.productVariant.findUnique({
          where: { productId_size: { productId: item.productId, size: item.size } },
        });

        let previousStock = product.inStock;
        let newStock = product.inStock - item.quantity;

        if (variant) {
          const variantUpdated = await tx.productVariant.updateMany({
            where: { id: variant.id, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (variantUpdated.count !== 1) {
            throw new OrderValidationError(
              `Sin existencias suficientes de "${product.title}" en talla ${item.size}`
            );
          }
          previousStock = variant.stock;
          newStock = variant.stock - item.quantity;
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
          sku: variant?.sku ?? null,
          variantId: variant?.id ?? null,
          previousStock,
          newStock,
          title: product.title,
        });
      }

      const subTotalCents = lines.reduce((sum, item) => sum + item.price * item.quantity, 0);

      let appliedCoupon: AppliedCouponSummary | null = null;
      if (cleanCouponCode) {
        const dbCoupon = await tx.coupon.findUnique({ where: { code: cleanCouponCode } });
        if (!dbCoupon || !dbCoupon.isActive) {
          throw new OrderValidationError(`El cupón "${cleanCouponCode}" no es válido o ya no está activo`);
        }
        if (dbCoupon.expiresAt && dbCoupon.expiresAt.getTime() < Date.now()) {
          throw new OrderValidationError(`El cupón "${cleanCouponCode}" ya expiró`);
        }
        if (subTotalCents < Math.round(dbCoupon.minOrderAmount * 100)) {
          throw new OrderValidationError(
            `El cupón "${cleanCouponCode}" requiere una compra mínima de $${dbCoupon.minOrderAmount.toFixed(2)} MXN`
          );
        }

        if (dbCoupon.maxUses !== null) {
          const bumped = await tx.coupon.updateMany({
            where: { id: dbCoupon.id, isActive: true, usedCount: { lt: dbCoupon.maxUses } },
            data: { usedCount: { increment: 1 } },
          });
          if (bumped.count !== 1) {
            throw new OrderValidationError(`El cupón "${cleanCouponCode}" alcanzó su límite de usos`);
          }
        } else {
          await tx.coupon.update({
            where: { id: dbCoupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }

        appliedCoupon = {
          code: dbCoupon.code,
          type: dbCoupon.type,
          value: dbCoupon.value,
          minOrderAmount: dbCoupon.minOrderAmount,
          description: dbCoupon.description,
        };
      }

      const pricing = calculateOrderPricing({
        subTotalCents,
        baseDeliveryFeeCents: Math.round(zone.deliveryFee * 100),
        isPickup,
        coupon: appliedCoupon,
      });

      if (Math.round(expectedTotal * 100) !== pricing.totalCents) {
        throw new OrderValidationError(
          "El total cambió. Actualiza el carrito y revisa el importe antes de confirmar."
        );
      }

      const itemsInOrder = orderItems.reduce((acc, item) => acc + item.quantity, 0);
      const deliveryPin = String(Math.floor(1000 + Math.random() * 9000));

      const order = await tx.order.create({
        data: {
          userId,
          subTotal: pricing.subTotal,
          discountAmount: pricing.discountAmount,
          couponCode: appliedCoupon?.code ?? null,
          tax: pricing.tax,
          deliveryFee: pricing.deliveryFee,
          total: pricing.total,
          itemsInOrder,
          deliveryMethod,
          paymentMethod,
          channel: OrderChannel.WEB,
          deliveryPin,
          status: "PENDING_PAYMENT",
          isPaid: false,
          idempotencyKey: cleanIdempotencyKey ?? null,
          OrderItem: {
            create: lines.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              size: item.size,
              sku: item.sku,
              price: item.price / 100,
            })),
          },
        },
      });

      await tx.orderAddress.create({
        data: {
          orderId: order.id,
          firstName,
          lastName,
          address: street,
          address2,
          postalCode: postalCode || null,
          noStreetName,
          latitude,
          longitude,
          phone,
          zoneId: address.zoneId,
          city: "Tlapa de Comonfort",
          state: "Guerrero",
        },
      });

      const shortFolio = order.id.split("-")[0]?.toUpperCase() || order.id;
      await tx.stockMovement.createMany({
        data: lines.map((line) => ({
          productId: line.productId,
          variantId: line.variantId,
          orderId: order.id,
          type: "WEB_SALE_OUT",
          quantity: -line.quantity,
          previousStock: line.previousStock,
          newStock: line.newStock,
          note: `Venta web orden #${shortFolio} (${line.sku || line.size})`,
          createdBy: userId,
        })),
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
