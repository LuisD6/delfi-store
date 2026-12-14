"use server";

import crypto from "node:crypto";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { buildCfdi40Xml } from "@/lib/cfdi-xml";
import prisma from "@/lib/prisma";

const requireAdminUser = async () => {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string } | undefined;
  if (!session?.user || !user?.id || user.role !== "admin") {
    return null;
  }
  return user;
};

export const getInvoicesAdmin = async () => {
  const admin = await requireAdminUser();
  if (!admin) {
    return { ok: false as const, message: "No autorizado" };
  }

  const [invoices, uninvoicedOrders] = await Promise.all([
    prisma.invoiceRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.order.findMany({
      where: {
        isPaid: true,
        status: { not: "CANCELLED" },
        invoicedAt: null,
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        channel: true,
        receiptNumber: true,
        subTotal: true,
        discountAmount: true,
        tax: true,
        deliveryFee: true,
        total: true,
        createdAt: true,
      },
    }),
  ]);

  const totalInvoicedAmount = invoices.reduce((acc, inv) => acc + inv.total, 0);
  const pendingGlobalAmount = uninvoicedOrders.reduce((acc, ord) => acc + ord.total, 0);

  return {
    ok: true as const,
    summary: {
      totalInvoices: invoices.length,
      totalInvoicedAmount,
      pendingGlobalCount: uninvoicedOrders.length,
      pendingGlobalAmount,
    },
    invoices: invoices.map((inv) => ({
      id: inv.id,
      orderId: inv.orderId,
      folioFiscal: inv.folioFiscal,
      rfc: inv.rfc,
      razonSocial: inv.razonSocial,
      usoCfdi: inv.usoCfdi,
      subTotal: inv.subTotal,
      iva: inv.iva,
      total: inv.total,
      isGlobal: inv.isGlobal,
      orderIdsSummary: inv.orderIdsSummary,
      createdAt: inv.createdAt.toISOString(),
    })),
    uninvoicedOrders: uninvoicedOrders.map((o) => ({
      id: o.id,
      folio: o.receiptNumber || o.id.split("-")[0]?.toUpperCase() || o.id,
      channel: o.channel,
      total: o.total,
      createdAt: o.createdAt.toISOString(),
    })),
  };
};

export const emitGlobalInvoice = async () => {
  const admin = await requireAdminUser();
  if (!admin) {
    return { ok: false, message: "No autorizado" };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const orders = await tx.order.findMany({
        where: {
          isPaid: true,
          status: { not: "CANCELLED" },
          invoicedAt: null,
        },
        orderBy: { createdAt: "asc" },
      });

      if (orders.length === 0) {
        return null;
      }

      const now = new Date();
      const folioFiscal = crypto.randomUUID().toUpperCase();
      const stamp = now.toISOString().slice(0, 10).replace(/-/g, "");
      const fechaIso = now.toISOString().slice(0, 19);

      const subTotal = Number(orders.reduce((a, o) => a + o.subTotal + o.deliveryFee, 0).toFixed(2));
      const discountAmount = Number(orders.reduce((a, o) => a + o.discountAmount, 0).toFixed(2));
      const iva = Number(orders.reduce((a, o) => a + o.tax, 0).toFixed(2));
      const total = Number(orders.reduce((a, o) => a + o.total, 0).toFixed(2));
      const foliosList = orders
        .map((o) => o.receiptNumber || o.id.split("-")[0]?.toUpperCase() || o.id.slice(0, 6))
        .join(", ");

      const xmlContent = buildCfdi40Xml({
        folioFiscal,
        fechaIso,
        serie: "GLB",
        folio: `GLOBAL-${stamp}`,
        receptorRfc: "XAXX010101000",
        receptorNombre: "PUBLICO EN GENERAL",
        receptorCp: "41304",
        receptorRegimen: "616",
        usoCfdi: "S01",
        formaPagoClave: "01",
        subTotal,
        discountAmount,
        iva,
        total,
        items: orders.map((o) => {
          const shortF = o.receiptNumber || o.id.split("-")[0]?.toUpperCase() || o.id.slice(0, 6);
          return {
            sku: `VTA-${shortF}`,
            description: `Venta al público en general (${o.channel}) Ticket/Orden #${shortF}`,
            quantity: 1,
            unitPrice: Number((o.subTotal + o.deliveryFee).toFixed(2)),
          };
        }),
      });

      const created = await tx.invoiceRequest.create({
        data: {
          folioFiscal,
          rfc: "XAXX010101000",
          razonSocial: "PUBLICO EN GENERAL",
          codigoPostal: "41304",
          regimenFiscal: "616",
          usoCfdi: "S01",
          email: "facturacion@delfistore.local",
          subTotal,
          iva,
          total,
          isGlobal: true,
          orderIdsSummary: `${orders.length} ventas: ${foliosList}`.slice(0, 500),
          xmlContent,
        },
      });

      await tx.order.updateMany({
        where: { id: { in: orders.map((o) => o.id) } },
        data: {
          invoicedAt: now,
          invoiceFolio: folioFiscal,
        },
      });

      return { folioFiscal: created.folioFiscal, count: orders.length, total };
    });

    if (!result) {
      return {
        ok: false,
        message: "No hay órdenes pagadas pendientes por incluir en Factura Global",
      };
    }

    revalidatePath("/admin/invoices");
    revalidatePath("/admin/orders");
    revalidatePath("/admin");

    return {
      ok: true,
      folioFiscal: result.folioFiscal,
      message: `Factura Global emitida por ${result.count} ventas ($${result.total.toFixed(2)} MXN)`,
    };
  } catch (error) {
    console.error("Error al emitir Factura Global:", error);
    return { ok: false, message: "No se pudo generar la Factura Global" };
  }
};
