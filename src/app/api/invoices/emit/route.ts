import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  buildCfdi40Xml,
  isValidRfc,
  SAT_REGIMENES,
  SAT_USOS_CFDI,
} from "@/lib/cfdi-xml";
import prisma from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

function mapSatFormaPago(method: string): string {
  switch (method) {
    case "CASH_ON_DELIVERY":
      return "01";
    case "TRANSFER":
      return "03";
    case "CARD_ON_DELIVERY":
    case "ONLINE":
      return "04";
    default:
      return "99";
  }
}

export async function POST(req: Request) {
  const rl = checkRateLimit(
    `invoice-emit:${getClientIp(req)}`,
    10,
    5 * 60 * 1000
  );
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, message: "Límite de solicitudes de facturación alcanzado. Intenta en unos minutos." },
      { status: 429, headers: { ...NO_STORE, "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: {
    orderRef?: string;
    rfc?: string;
    razonSocial?: string;
    codigoPostal?: string;
    regimenFiscal?: string;
    usoCfdi?: string;
    email?: string;
  } = {};

  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, message: "Cuerpo JSON inválido" }, { status: 400, headers: NO_STORE });
  }

  const orderRef = (body.orderRef || "").trim();
  const rfc = (body.rfc || "").trim().toUpperCase();
  const razonSocial = (body.razonSocial || "").trim().toUpperCase();
  const codigoPostal = (body.codigoPostal || "").trim();
  const regimenFiscal = (body.regimenFiscal || "").trim();
  const usoCfdi = (body.usoCfdi || "").trim().toUpperCase();
  const email = (body.email || "").trim().toLowerCase();

  if (orderRef.length < 6) {
    return NextResponse.json(
      { ok: false, message: "Ingresa el folio de orden, ticket POS o recibo (mín. 6 caracteres)" },
      { status: 400, headers: NO_STORE }
    );
  }
  if (!isValidRfc(rfc)) {
    return NextResponse.json(
      { ok: false, message: "RFC inválido. Verifica el formato de 12 o 13 caracteres." },
      { status: 400, headers: NO_STORE }
    );
  }
  if (razonSocial.length < 3 || razonSocial.length > 140) {
    return NextResponse.json(
      { ok: false, message: "La Razón Social es obligatoria (3 a 140 caracteres)" },
      { status: 400, headers: NO_STORE }
    );
  }
  if (!/^\d{5}$/.test(codigoPostal)) {
    return NextResponse.json(
      { ok: false, message: "El Código Postal fiscal debe tener 5 dígitos" },
      { status: 400, headers: NO_STORE }
    );
  }
  if (!SAT_REGIMENES[regimenFiscal]) {
    return NextResponse.json(
      { ok: false, message: "Régimen fiscal SAT inválido" },
      { status: 400, headers: NO_STORE }
    );
  }
  if (!SAT_USOS_CFDI[usoCfdi]) {
    return NextResponse.json(
      { ok: false, message: "Uso de CFDI SAT inválido" },
      { status: 400, headers: NO_STORE }
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, message: "Correo electrónico inválido para envío de factura" },
      { status: 400, headers: NO_STORE }
    );
  }

  const normalizedLower = orderRef.toLowerCase();
  const normalizedUpper = orderRef.toUpperCase();

  const matches = await prisma.order.findMany({
    where: {
      OR: [
        { id: orderRef },
        { receiptNumber: { equals: normalizedUpper, mode: "insensitive" } },
        { invoiceFolio: { equals: normalizedUpper, mode: "insensitive" } },
        ...(normalizedLower.length >= 6 && normalizedLower.length <= 36
          ? [{ id: { startsWith: normalizedLower } }]
          : []),
      ],
    },
    take: 2,
    include: {
      user: { select: { id: true, email: true } },
      InvoiceRequest: true,
      OrderItem: {
        include: {
          product: { select: { title: true } },
        },
      },
    },
  });

  if (matches.length === 0) {
    return NextResponse.json(
      { ok: false, message: "No encontramos una orden o ticket con ese folio" },
      { status: 404, headers: NO_STORE }
    );
  }
  if (matches.length > 1) {
    return NextResponse.json(
      { ok: false, message: "Folio ambiguo; ingresa el folio completo del ticket o ID de orden" },
      { status: 400, headers: NO_STORE }
    );
  }

  const order = matches[0];
  if (order.status === "CANCELLED") {
    return NextResponse.json(
      { ok: false, message: "Una orden cancelada no puede facturarse" },
      { status: 409, headers: NO_STORE }
    );
  }
  if (!order.isPaid) {
    return NextResponse.json(
      { ok: false, message: "Solo pueden facturarse compras ya pagadas/acreditadas" },
      { status: 409, headers: NO_STORE }
    );
  }

  const session = await getServerSession(authOptions);
  const sessionUser = session?.user as { id?: string; role?: string; email?: string } | undefined;
  const isAdmin = sessionUser?.role === "admin";
  const isOwner = Boolean(sessionUser?.id && sessionUser.id === order.userId);
  const emailMatchesOwner = order.user.email.toLowerCase() === email;
  const isExactPosReceipt =
    order.channel === "POS" &&
    Boolean(order.receiptNumber && order.receiptNumber.toUpperCase() === normalizedUpper);

  if (!isAdmin && !isOwner && !emailMatchesOwner && !isExactPosReceipt) {
    return NextResponse.json(
      {
        ok: false,
        message: "Para facturar este pedido inicia sesión con tu cuenta o usa el correo de tu compra.",
      },
      { status: 403, headers: NO_STORE }
    );
  }

  if (order.InvoiceRequest) {
    return NextResponse.json(
      {
        ok: true,
        alreadyInvoiced: true,
        message: "Esta orden ya contaba con un CFDI emitido previamente.",
        invoice: {
          folioFiscal: order.InvoiceRequest.folioFiscal,
          rfc: order.InvoiceRequest.rfc,
          razonSocial: order.InvoiceRequest.razonSocial,
          codigoPostal: order.InvoiceRequest.codigoPostal,
          regimenFiscal: order.InvoiceRequest.regimenFiscal,
          usoCfdi: order.InvoiceRequest.usoCfdi,
          subTotal: order.InvoiceRequest.subTotal,
          iva: order.InvoiceRequest.iva,
          total: order.InvoiceRequest.total,
          createdAt: order.InvoiceRequest.createdAt.toISOString(),
        },
      },
      { status: 200, headers: NO_STORE }
    );
  }

  const now = new Date();
  const folioFiscal = crypto.randomUUID().toUpperCase();
  const shortFolio = order.receiptNumber || order.id.split("-")[0]?.toUpperCase() || "0001";
  const fechaIso = now.toISOString().slice(0, 19);

  const itemsForXml = order.OrderItem.map((it) => ({
    sku: it.sku,
    description: `${it.product.title} (${it.size})`,
    quantity: it.quantity,
    unitPrice: it.price,
  }));

  if (order.deliveryFee > 0) {
    itemsForXml.push({
      sku: "ENV-TLAPA",
      description: "Servicio de entrega local Tlapa de Comonfort",
      quantity: 1,
      unitPrice: order.deliveryFee,
    });
  }

  const xmlContent = buildCfdi40Xml({
    folioFiscal,
    fechaIso,
    serie: order.channel === "POS" ? "POS" : "WEB",
    folio: shortFolio,
    receptorRfc: rfc,
    receptorNombre: razonSocial,
    receptorCp: codigoPostal,
    receptorRegimen: regimenFiscal,
    usoCfdi,
    formaPagoClave: mapSatFormaPago(order.paymentMethod),
    subTotal: order.subTotal + order.deliveryFee,
    discountAmount: order.discountAmount,
    iva: order.tax,
    total: order.total,
    items: itemsForXml,
  });

  const saved = await prisma.$transaction(async (tx) => {
    const inv = await tx.invoiceRequest.create({
      data: {
        orderId: order.id,
        folioFiscal,
        rfc,
        razonSocial,
        codigoPostal,
        regimenFiscal,
        usoCfdi,
        email,
        subTotal: order.subTotal,
        iva: order.tax,
        total: order.total,
        isGlobal: false,
        xmlContent,
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: {
        invoicedAt: now,
        invoiceFolio: folioFiscal,
      },
    });

    return inv;
  });

  return NextResponse.json(
    {
      ok: true,
      alreadyInvoiced: false,
      message: "CFDI 4.0 (Modo Práctica Sandbox) generado correctamente",
      invoice: {
        folioFiscal: saved.folioFiscal,
        rfc: saved.rfc,
        razonSocial: saved.razonSocial,
        codigoPostal: saved.codigoPostal,
        regimenFiscal: saved.regimenFiscal,
        usoCfdi: saved.usoCfdi,
        subTotal: saved.subTotal,
        iva: saved.iva,
        total: saved.total,
        createdAt: saved.createdAt.toISOString(),
      },
    },
    { status: 200, headers: NO_STORE }
  );
}
