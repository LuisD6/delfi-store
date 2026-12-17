import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isStripeConfigured } from "@/lib/payments";
import {
  getMobileAuthUser,
  getRequestOrigin,
  MOBILE_NO_STORE_HEADERS,
  resolveAbsoluteImageUrl,
} from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export async function GET(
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
  const origin = getRequestOrigin(req);

  const order = await prisma.order.findUnique({
    where: { id: orderId },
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

  if (!order) {
    return NextResponse.json(
      { ok: false, message: "Orden no encontrada" },
      { status: 404, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  if (order.userId !== user.id && user.role !== "admin") {
    return NextResponse.json(
      { ok: false, message: "No autorizado" },
      { status: 403, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      stripeEnabled: isStripeConfigured(),
      order: {
        ...order,
        OrderItem: order.OrderItem.map((item) => ({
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
      },
    },
    { headers: MOBILE_NO_STORE_HEADERS }
  );
}
