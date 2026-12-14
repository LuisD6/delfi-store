"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { DeliveryMethod, OrderChannel, PaymentMethod } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { calculateOrderPricing, type AppliedCouponSummary } from "@/lib/pricing";
import prisma from "@/lib/prisma";

class PosSaleError extends Error {}

const requireAdminUser = async () => {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string; name?: string } | undefined;
  if (!session?.user || !user?.id || user.role !== "admin") {
    return null;
  }
  return user;
};

export const getPosCatalogAndSummary = async () => {
  const admin = await requireAdminUser();
  if (!admin) {
    return { ok: false as const, message: "No autorizado" };
  }

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [products, todayOrders] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { title: "asc" },
      include: {
        category: { select: { name: true } },
        ProductImage: { take: 1, select: { url: true } },
        ProductVariant: { orderBy: { size: "asc" } },
      },
    }),
    prisma.order.findMany({
      where: {
        createdAt: { gte: startOfDay },
        status: { not: "CANCELLED" },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        total: true,
        channel: true,
        paymentMethod: true,
        isPaid: true,
        receiptNumber: true,
        createdAt: true,
      },
    }),
  ]);

  let posCount = 0;
  let webCount = 0;
  let cashTotal = 0;
  let cardTerminalTotal = 0;
  let transferTotal = 0;
  let onlineTotal = 0;
  let grandTotal = 0;

  for (const ord of todayOrders) {
    if (ord.channel === "POS") posCount++;
    else webCount++;
    grandTotal += ord.total;
    switch (ord.paymentMethod) {
      case "CASH_ON_DELIVERY":
        cashTotal += ord.total;
        break;
      case "CARD_ON_DELIVERY":
        cardTerminalTotal += ord.total;
        break;
      case "TRANSFER":
        transferTotal += ord.total;
        break;
      case "ONLINE":
        onlineTotal += ord.total;
        break;
    }
  }

  return {
    ok: true as const,
    products: products.map((p) => ({
      id: p.id,
      title: p.title,
      price: p.price,
      slug: p.slug,
      categoryName: p.category.name,
      image: p.ProductImage[0]?.url || "",
      inStock: p.inStock,
      variants: p.ProductVariant.map((v) => ({
        id: v.id,
        size: v.size,
        sku: v.sku,
        barcode: v.barcode,
        stock: v.stock,
      })),
    })),
    summary: {
      totalOrdersToday: todayOrders.length,
      posCount,
      webCount,
      cashTotal,
      cardTerminalTotal,
      transferTotal,
      onlineTotal,
      grandTotal,
      recentOrders: todayOrders.slice(0, 5),
    },
  };
};

interface PosSaleItemInput {
  variantId: string;
  quantity: number;
}

interface CreatePosSaleInput {
  items: PosSaleItemInput[];
  paymentMethod: "CASH_ON_DELIVERY" | "CARD_ON_DELIVERY" | "TRANSFER";
  customerName?: string;
  couponCode?: string;
  cashReceived?: number;
}

const POS_ALLOWED_METHODS = new Set<PaymentMethod>([
  PaymentMethod.CASH_ON_DELIVERY,
  PaymentMethod.CARD_ON_DELIVERY,
  PaymentMethod.TRANSFER,
]);

export const createPosSale = async (input: CreatePosSaleInput) => {
  const admin = await requireAdminUser();
  if (!admin) {
    return { ok: false as const, message: "No autorizado para operar caja POS" };
  }

  if (!Array.isArray(input.items) || input.items.length === 0) {
    return { ok: false as const, message: "Agrega al menos un producto al ticket" };
  }

  if (!POS_ALLOWED_METHODS.has(input.paymentMethod)) {
    return { ok: false as const, message: "Método de pago no válido en mostrador" };
  }

  const customerName =
    typeof input.customerName === "string" && input.customerName.trim().length > 0
      ? input.customerName.trim().slice(0, 80)
      : "Público General";
  const cleanCoupon =
    typeof input.couponCode === "string" && input.couponCode.trim().length > 0
      ? input.couponCode.trim().toUpperCase().slice(0, 24)
      : undefined;

  // Consolidar cantidades por variante en caso de duplicados en carrito POS
  const qtyByVariant = new Map<string, number>();
  for (const row of input.items) {
    const vid = typeof row.variantId === "string" ? row.variantId.trim() : "";
    if (!vid || !Number.isSafeInteger(row.quantity) || row.quantity <= 0) {
      return { ok: false as const, message: "Cantidad o variante inválida en el ticket" };
    }
    qtyByVariant.set(vid, (qtyByVariant.get(vid) || 0) + row.quantity);
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const pickupZone =
        (await tx.deliveryZone.findFirst({
          where: { name: { contains: "Retiro", mode: "insensitive" } },
        })) || (await tx.deliveryZone.findFirst());

      if (!pickupZone) {
        throw new PosSaleError("No hay zona base configurada para tickets de mostrador");
      }

      const soldLines: Array<{
        productId: string;
        variantId: string;
        title: string;
        size: string;
        sku: string;
        quantity: number;
        priceCents: number;
        previousStock: number;
        newStock: number;
      }> = [];

      const sortedEntries = Array.from(qtyByVariant.entries()).toSorted((a, b) =>
        a[0].localeCompare(b[0])
      );

      for (const [variantId, quantity] of sortedEntries) {
        const variant = await tx.productVariant.findUnique({
          where: { id: variantId },
          include: {
            product: true,
          },
        });

        if (!variant || !variant.product.isActive) {
          throw new PosSaleError("Uno de los artículos escaneados no está activo");
        }

        const vUpdated = await tx.productVariant.updateMany({
          where: { id: variant.id, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (vUpdated.count !== 1) {
          throw new PosSaleError(
            `Sin existencias suficientes para "${variant.product.title}" (${variant.size})`
          );
        }

        const pUpdated = await tx.product.updateMany({
          where: { id: variant.productId, inStock: { gte: quantity } },
          data: { inStock: { decrement: quantity } },
        });
        if (pUpdated.count !== 1) {
          throw new PosSaleError(`Stock insuficiente en producto "${variant.product.title}"`);
        }

        soldLines.push({
          productId: variant.productId,
          variantId: variant.id,
          title: variant.product.title,
          size: variant.size,
          sku: variant.sku,
          quantity,
          priceCents: Math.round(variant.product.price * 100),
          previousStock: variant.stock,
          newStock: variant.stock - quantity,
        });
      }

      const subTotalCents = soldLines.reduce((acc, l) => acc + l.priceCents * l.quantity, 0);

      let appliedCoupon: AppliedCouponSummary | null = null;
      if (cleanCoupon) {
        const dbCoupon = await tx.coupon.findUnique({ where: { code: cleanCoupon } });
        if (!dbCoupon || !dbCoupon.isActive) {
          throw new PosSaleError(`Cupón ${cleanCoupon} inválido o inactivo`);
        }
        if (subTotalCents < Math.round(dbCoupon.minOrderAmount * 100)) {
          throw new PosSaleError(
            `Cupón ${cleanCoupon} requiere mínimo $${dbCoupon.minOrderAmount.toFixed(2)} MXN`
          );
        }
        if (dbCoupon.maxUses !== null) {
          const bumped = await tx.coupon.updateMany({
            where: { id: dbCoupon.id, isActive: true, usedCount: { lt: dbCoupon.maxUses } },
            data: { usedCount: { increment: 1 } },
          });
          if (bumped.count !== 1) {
            throw new PosSaleError(`Cupón ${cleanCoupon} agotó sus usos`);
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
        baseDeliveryFeeCents: 0,
        isPickup: true,
        coupon: appliedCoupon,
      });

      const cashReceived = Number(input.cashReceived);
      if (input.paymentMethod === "CASH_ON_DELIVERY") {
        if (!Number.isFinite(cashReceived) || cashReceived < pricing.total) {
          throw new PosSaleError(
            `El efectivo recibido debe ser al menos $${pricing.total.toFixed(2)} MXN`
          );
        }
      }

      const now = new Date();
      const stamp = now.toISOString().slice(0, 10).replace(/-/g, "");
      const itemsInOrder = soldLines.reduce((acc, l) => acc + l.quantity, 0);

      const order = await tx.order.create({
        data: {
          userId: admin.id!,
          subTotal: pricing.subTotal,
          discountAmount: pricing.discountAmount,
          couponCode: appliedCoupon?.code ?? null,
          tax: pricing.tax,
          deliveryFee: 0,
          total: pricing.total,
          itemsInOrder,
          deliveryMethod: DeliveryMethod.PICKUP,
          paymentMethod: input.paymentMethod,
          channel: OrderChannel.POS,
          status: "DELIVERED",
          isPaid: true,
          paidAt: now,
          deliveredAt: now,
          paymentProvider: "pos_mostrador",
          OrderItem: {
            create: soldLines.map((l) => ({
              productId: l.productId,
              quantity: l.quantity,
              size: l.size as never,
              sku: l.sku,
              price: l.priceCents / 100,
            })),
          },
          OrderAddress: {
            create: {
              firstName: customerName,
              lastName: "(Mostrador)",
              address: "Venta en tienda física Delfi Store",
              phone: "2227584482",
              zoneId: pickupZone.id,
              city: "Tlapa de Comonfort",
              state: "Guerrero",
            },
          },
        },
      });

      const shortFolio = order.id.split("-")[0]?.toUpperCase() || order.id.slice(0, 8);
      const receiptNumber = `POS-${stamp}-${shortFolio.slice(0, 6)}`;

      await tx.order.update({
        where: { id: order.id },
        data: { receiptNumber },
      });

      await tx.stockMovement.createMany({
        data: soldLines.map((l) => ({
          productId: l.productId,
          variantId: l.variantId,
          orderId: order.id,
          type: "POS_SALE_OUT",
          quantity: -l.quantity,
          previousStock: l.previousStock,
          newStock: l.newStock,
          note: `Venta mostrador POS ${receiptNumber} (${l.sku})`,
          createdBy: admin.id!,
        })),
      });

      const changeDue =
        input.paymentMethod === "CASH_ON_DELIVERY"
          ? Math.max(0, Number((cashReceived - pricing.total).toFixed(2)))
          : 0;

      return {
        orderId: order.id,
        folio: shortFolio,
        receiptNumber,
        createdAt: now.toISOString(),
        customerName,
        paymentMethod: input.paymentMethod,
        subTotal: pricing.subTotal,
        discountAmount: pricing.discountAmount,
        couponCode: appliedCoupon?.code ?? null,
        tax: pricing.tax,
        total: pricing.total,
        cashReceived:
          input.paymentMethod === "CASH_ON_DELIVERY" ? cashReceived : pricing.total,
        changeDue,
        items: soldLines.map((l) => ({
          title: l.title,
          size: l.size,
          sku: l.sku,
          quantity: l.quantity,
          unitPrice: l.priceCents / 100,
        })),
      };
    });

    revalidatePath("/admin/pos");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/inventory");
    revalidatePath("/admin");
    revalidatePath("/");

    return {
      ok: true as const,
      ticket: result,
      message: `Venta registrada (${result.receiptNumber})`,
    };
  } catch (error: unknown) {
    console.error("Error al registrar venta POS:", error);
    return {
      ok: false as const,
      message: error instanceof PosSaleError ? error.message : "No se pudo completar la venta en caja",
    };
  }
};
