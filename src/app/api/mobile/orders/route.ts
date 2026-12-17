import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DeliveryMethod, OrderChannel, PaymentMethod, Prisma, Size } from "@prisma/client";
import { calculateOrderPricing, type AppliedCouponSummary } from "@/lib/pricing";
import { isStripeConfigured } from "@/lib/payments";
import {
  getMobileAuthUser,
  getRequestOrigin,
  MOBILE_NO_STORE_HEADERS,
  resolveAbsoluteImageUrl,
} from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

class MobileOrderError extends Error {}

const ALLOWED_PAYMENT_METHODS = new Set<PaymentMethod>([
  PaymentMethod.CASH_ON_DELIVERY,
  PaymentMethod.TRANSFER,
  PaymentMethod.CARD_ON_DELIVERY,
  PaymentMethod.ONLINE,
]);

export async function GET(req: Request) {
  const user = await getMobileAuthUser(req);
  if (!user) {
    return NextResponse.json(
      { ok: false, message: "No autenticado" },
      { status: 401, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const origin = getRequestOrigin(req);
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      OrderAddress: { include: { deliveryZone: true } },
      OrderItem: {
        include: {
          product: {
            select: {
              title: true,
              slug: true,
              ProductImage: { take: 1, select: { url: true }, orderBy: { id: "asc" } },
            },
          },
        },
      },
      InvoiceRequest: { select: { folioFiscal: true } },
    },
  });

  const serialized = orders.map((ord) => ({
    ...ord,
    OrderItem: ord.OrderItem.map((item) => ({
      id: item.id,
      productId: item.productId,
      title: item.product.title,
      slug: item.product.slug,
      quantity: item.quantity,
      price: item.price,
      size: item.size,
      sku: item.sku,
      image: resolveAbsoluteImageUrl(item.product.ProductImage[0]?.url, origin),
    })),
  }));

  return NextResponse.json(
    {
      ok: true,
      stripeEnabled: isStripeConfigured(),
      orders: serialized,
    },
    { headers: MOBILE_NO_STORE_HEADERS }
  );
}

interface CreateOrderBody {
  orderItems?: Array<{ productId: string; quantity: number; size: Size }>;
  address?: {
    firstName: string;
    lastName: string;
    address: string;
    address2?: string;
    postalCode?: string | null;
    noStreetName?: boolean;
    latitude?: number | null;
    longitude?: number | null;
    phone: string;
    zoneId: string;
  };
  paymentMethod?: PaymentMethod;
  couponCode?: string;
  expectedTotal?: number;
  idempotencyKey?: string;
}

export async function POST(req: Request) {
  const user = await getMobileAuthUser(req);
  if (!user) {
    return NextResponse.json(
      { ok: false, message: "No autenticado" },
      { status: 401, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const body = (await req.json().catch(() => ({}))) as CreateOrderBody;
  const orderItems = body.orderItems || [];
  const address = body.address;
  const paymentMethod = body.paymentMethod;
  const cleanIdempotencyKey =
    typeof body.idempotencyKey === "string" && body.idempotencyKey.trim().length > 0
      ? body.idempotencyKey.trim().slice(0, 100)
      : undefined;
  const cleanCouponCode =
    typeof body.couponCode === "string" && body.couponCode.trim().length > 0
      ? body.couponCode.trim().toUpperCase().slice(0, 24)
      : undefined;

  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    return NextResponse.json(
      { ok: false, message: "El carrito está vacío" },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
  if (!paymentMethod || !ALLOWED_PAYMENT_METHODS.has(paymentMethod)) {
    return NextResponse.json(
      { ok: false, message: "Método de pago no válido" },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
  if (!address || typeof address.zoneId !== "string") {
    return NextResponse.json(
      { ok: false, message: "Falta la dirección de entrega" },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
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
    return NextResponse.json(
      { ok: false, message: "Completa nombre, apellidos, teléfono y calle" },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
  if (noStreetName && address2.length < 5) {
    return NextResponse.json(
      { ok: false, message: "Indica referencias claras cuando tu calle no tiene nombre" },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
  if (postalCode.length > 0 && !/^\d{5}$/.test(postalCode)) {
    return NextResponse.json(
      { ok: false, message: "El código postal opcional debe tener 5 dígitos" },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const hasLat = address.latitude !== undefined && address.latitude !== null;
  const hasLng = address.longitude !== undefined && address.longitude !== null;
  let latitude: number | null = null;
  let longitude: number | null = null;
  if (hasLat !== hasLng) {
    return NextResponse.json(
      { ok: false, message: "Coordenadas de mapa incompletas" },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
  if (hasLat && hasLng) {
    const lat = Number(address.latitude);
    const lng = Number(address.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 14 || lat > 33 || lng < -119 || lng > -86) {
      return NextResponse.json(
        { ok: false, message: "Coordenadas fuera de rango" },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }
    latitude = lat;
    longitude = lng;
  }

  try {
    if (cleanIdempotencyKey) {
      const existing = await prisma.order.findUnique({
        where: { userId_idempotencyKey: { userId: user.id, idempotencyKey: cleanIdempotencyKey } },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json(
          { ok: true, orderId: existing.id, idempotentReplay: true, message: "Orden ya registrada" },
          { headers: MOBILE_NO_STORE_HEADERS }
        );
      }
    }

    const order = await prisma.$transaction(async (tx) => {
      const zone = await tx.deliveryZone.findUnique({ where: { id: address.zoneId } });
      if (!zone) throw new MobileOrderError("Selecciona una zona de entrega válida");

      const isPickup = zone.name.toLowerCase().includes("retiro");
      const deliveryMethod = isPickup ? DeliveryMethod.PICKUP : DeliveryMethod.DELIVERY;

      const lines: Array<{
        productId: string;
        quantity: number;
        size: Size;
        price: number;
        sku: string | null;
        variantId: string | null;
        previousStock: number;
        newStock: number;
      }> = [];

      for (const item of orderItems.toSorted((a, b) =>
        `${a.productId}:${a.size}`.localeCompare(`${b.productId}:${b.size}`)
      )) {
        if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
          throw new MobileOrderError("La cantidad debe ser un entero positivo");
        }
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product || !product.isActive) {
          throw new MobileOrderError("Uno de los productos no está disponible");
        }
        if (!product.sizes.includes(item.size)) {
          throw new MobileOrderError(`Talla ${item.size} no disponible para ${product.title}`);
        }

        const variant = await tx.productVariant.findUnique({
          where: { productId_size: { productId: item.productId, size: item.size } },
        });

        let previousStock = product.inStock;
        let newStock = product.inStock - item.quantity;

        if (variant) {
          const vUpd = await tx.productVariant.updateMany({
            where: { id: variant.id, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (vUpd.count !== 1) {
            throw new MobileOrderError(
              `Sin existencias suficientes de "${product.title}" en talla ${item.size}`
            );
          }
          previousStock = variant.stock;
          newStock = variant.stock - item.quantity;
        }

        const pUpd = await tx.product.updateMany({
          where: { id: item.productId, inStock: { gte: item.quantity } },
          data: { inStock: { decrement: item.quantity } },
        });
        if (pUpd.count !== 1) {
          throw new MobileOrderError(`Inventario insuficiente para "${product.title}"`);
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
        });
      }

      const subTotalCents = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

      let appliedCoupon: AppliedCouponSummary | null = null;
      if (cleanCouponCode) {
        const dbCoupon = await tx.coupon.findUnique({ where: { code: cleanCouponCode } });
        if (!dbCoupon || !dbCoupon.isActive) {
          throw new MobileOrderError(`El cupón "${cleanCouponCode}" no está activo`);
        }
        if (dbCoupon.expiresAt && dbCoupon.expiresAt.getTime() < Date.now()) {
          throw new MobileOrderError(`El cupón "${cleanCouponCode}" ya expiró`);
        }
        if (subTotalCents < Math.round(dbCoupon.minOrderAmount * 100)) {
          throw new MobileOrderError(
            `El cupón "${cleanCouponCode}" requiere compra mínima de $${dbCoupon.minOrderAmount.toFixed(2)} MXN`
          );
        }
        if (dbCoupon.maxUses !== null) {
          const bumped = await tx.coupon.updateMany({
            where: { id: dbCoupon.id, isActive: true, usedCount: { lt: dbCoupon.maxUses } },
            data: { usedCount: { increment: 1 } },
          });
          if (bumped.count !== 1) {
            throw new MobileOrderError(`El cupón "${cleanCouponCode}" alcanzó su límite de usos`);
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

      if (
        typeof body.expectedTotal === "number" &&
        Number.isFinite(body.expectedTotal) &&
        Math.round(body.expectedTotal * 100) !== pricing.totalCents
      ) {
        throw new MobileOrderError(
          "El total del carrito cambió. Revisa los importes antes de confirmar."
        );
      }

      const itemsInOrder = lines.reduce((acc, l) => acc + l.quantity, 0);
      const deliveryPin = String(Math.floor(1000 + Math.random() * 9000));

      const created = await tx.order.create({
        data: {
          userId: user.id,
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
            create: lines.map((l) => ({
              productId: l.productId,
              quantity: l.quantity,
              size: l.size,
              sku: l.sku,
              price: l.price / 100,
            })),
          },
        },
      });

      await tx.orderAddress.create({
        data: {
          orderId: created.id,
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

      const shortFolio = created.id.split("-")[0]?.toUpperCase() || created.id;
      await tx.stockMovement.createMany({
        data: lines.map((line) => ({
          productId: line.productId,
          variantId: line.variantId,
          orderId: created.id,
          type: "WEB_SALE_OUT",
          quantity: -line.quantity,
          previousStock: line.previousStock,
          newStock: line.newStock,
          note: `Venta iOS orden #${shortFolio} (${line.sku || line.size})`,
          createdBy: user.id,
        })),
      });

      return created;
    });

    return NextResponse.json(
      { ok: true, orderId: order.id, message: "Orden creada con éxito" },
      { status: 201, headers: MOBILE_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    if (
      cleanIdempotencyKey &&
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existing = await prisma.order.findUnique({
        where: { userId_idempotencyKey: { userId: user.id, idempotencyKey: cleanIdempotencyKey } },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json(
          { ok: true, orderId: existing.id, idempotentReplay: true, message: "Orden ya registrada" },
          { headers: MOBILE_NO_STORE_HEADERS }
        );
      }
    }

    const msg = error instanceof MobileOrderError ? error.message : "No se pudo procesar la compra";
    const status = error instanceof MobileOrderError ? 400 : 500;
    return NextResponse.json({ ok: false, message: msg }, { status, headers: MOBILE_NO_STORE_HEADERS });
  }
}
