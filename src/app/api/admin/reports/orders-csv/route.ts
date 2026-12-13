import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatPaymentSummary } from "@/utils";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

const escapeCsvCell = (value: unknown): string => {
  const raw = value === null || value === undefined ? "" : String(value);
  const normalized = raw.replace(/\r?\n/g, " ");
  const safe = /^[=+\-@\t\r]/.test(normalized.trimStart())
    ? `'${normalized}`
    : normalized;
  return `"${safe.replace(/"/g, '""')}"`;
};

const formatDateIso = (value: Date | null | undefined): string => {
  if (!value) return "";
  return value.toISOString().replace("T", " ").slice(0, 19);
};

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json(
      { error: "No autenticado" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return NextResponse.json(
      { error: "No autorizado" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      OrderAddress: {
        select: {
          firstName: true,
          lastName: true,
          phone: true,
        },
      },
      OrderItem: {
        select: {
          quantity: true,
        },
      },
    },
  });

  const headers = [
    "Folio",
    "Fecha",
    "Cliente",
    "Telefono",
    "Estado",
    "Pagado",
    "MetodoPago",
    "ProveedorPago",
    "ResumenTarjeta",
    "Comprobante",
    "MetodoEntrega",
    "Articulos",
    "SubtotalMXN",
    "EnvioMXN",
    "ImpuestoMXN",
    "TotalMXN",
  ];

  const rows = orders.map((order) => {
    const folio = order.id.split("-")[0]?.toUpperCase() || order.id;
    const customer = order.OrderAddress
      ? `${order.OrderAddress.firstName} ${order.OrderAddress.lastName}`.trim()
      : "Usuario registrado";
    const phone = order.OrderAddress?.phone || "";
    const totalItems = order.OrderItem.reduce((acc, item) => acc + item.quantity, 0);
    const cardSummary =
      formatPaymentSummary(order.cardBrand, order.cardLast4) || "";

    return [
      folio,
      formatDateIso(order.createdAt),
      customer,
      phone,
      order.status,
      order.isPaid ? "SI" : "NO",
      order.paymentMethod,
      order.paymentProvider || "",
      cardSummary,
      order.receiptNumber || "",
      order.deliveryMethod,
      totalItems,
      order.subTotal.toFixed(2),
      order.deliveryFee.toFixed(2),
      order.tax.toFixed(2),
      order.total.toFixed(2),
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  const csvContent = "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="delfi-store-reporte-ordenes-${stamp}.csv"`,
      ...NO_STORE_HEADERS,
    },
  });
}
