"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const getExecutiveDashboard = async () => {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "admin") {
    return { ok: false as const, message: "No autorizado" };
  }

  const [orders, lowStockSkus, pendingReturnsCount, invoiceCount, topItems] =
    await Promise.all([
      prisma.order.findMany({
        select: {
          id: true,
          total: true,
          subTotal: true,
          tax: true,
          discountAmount: true,
          isPaid: true,
          status: true,
          channel: true,
          paymentMethod: true,
        },
      }),
      prisma.productVariant.count({
        where: {
          stock: { lte: 3 },
          product: { isActive: true },
        },
      }),
      prisma.returnRequest.count({
        where: { status: "REQUESTED" },
      }),
      prisma.invoiceRequest.count(),
      prisma.orderItem.groupBy({
        by: ["productId"],
        where: {
          order: { status: { not: "CANCELLED" } },
        },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
    ]);

  const topProductIds = topItems.map((t) => t.productId);
  const topProductsMeta =
    topProductIds.length > 0
      ? await prisma.product.findMany({
          where: { id: { in: topProductIds } },
          select: { id: true, title: true, price: true, slug: true },
        })
      : [];
  const metaMap = new Map(topProductsMeta.map((p) => [p.id, p]));

  const activePaid = orders.filter((o) => o.isPaid && o.status !== "CANCELLED");
  const collectedRevenue = activePaid.reduce((acc, o) => acc + o.total, 0);
  const collectedVat = activePaid.reduce((acc, o) => acc + o.tax, 0);
  const aov = activePaid.length > 0 ? collectedRevenue / activePaid.length : 0;

  // Estimación de comisión Stripe México (3.6% + $3.00 MXN + 16% IVA sobre comisión) en órdenes ONLINE pagadas
  const stripeFeesEstimated = activePaid
    .filter((o) => o.paymentMethod === "ONLINE")
    .reduce((acc, o) => acc + (o.total * 0.036 + 3) * 1.16, 0);

  const webOrders = orders.filter((o) => o.channel === "WEB" && o.status !== "CANCELLED");
  const posOrders = orders.filter((o) => o.channel === "POS" && o.status !== "CANCELLED");

  const webRevenue = webOrders
    .filter((o) => o.isPaid)
    .reduce((acc, o) => acc + o.total, 0);
  const posRevenue = posOrders
    .filter((o) => o.isPaid)
    .reduce((acc, o) => acc + o.total, 0);

  const pendingOrdersCount = orders.filter(
    (o) => !o.isPaid && o.status !== "CANCELLED"
  ).length;
  const shippedOrdersCount = orders.filter((o) => o.status === "SHIPPED").length;

  const byPaymentMethod = {
    CASH_ON_DELIVERY: 0,
    CARD_ON_DELIVERY: 0,
    TRANSFER: 0,
    ONLINE: 0,
  };
  for (const ord of activePaid) {
    if (ord.paymentMethod in byPaymentMethod) {
      byPaymentMethod[ord.paymentMethod as keyof typeof byPaymentMethod] += ord.total;
    }
  }

  return {
    ok: true as const,
    metrics: {
      totalOrders: orders.length,
      paidOrdersCount: activePaid.length,
      pendingOrdersCount,
      shippedOrdersCount,
      collectedRevenue,
      collectedVat,
      aov,
      stripeFeesEstimated,
      netAfterEstimatedFees: collectedRevenue - stripeFeesEstimated,
      webOrdersCount: webOrders.length,
      webRevenue,
      posOrdersCount: posOrders.length,
      posRevenue,
      lowStockSkus,
      pendingReturnsCount,
      invoiceCount,
      byPaymentMethod,
      topProducts: topItems.map((t) => {
        const meta = metaMap.get(t.productId);
        return {
          productId: t.productId,
          title: meta?.title || "Producto",
          slug: meta?.slug || "",
          price: meta?.price || 0,
          unitsSold: t._sum.quantity || 0,
        };
      }),
    },
  };
};
