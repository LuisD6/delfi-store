import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { markOrderPaidAtomic, recordOrderPaymentFailure } from "@/lib/payments";
import { getMobileAuthUser, MOBILE_NO_STORE_HEADERS } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

const ALLOWED_BRANDS = new Set(["visa", "mastercard", "amex", "spei", "unknown"]);

export async function POST(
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

  const ip = getClientIp(req);
  const rl = checkRateLimit(`mobile-pay:${user.id}:${ip}`, 20, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, message: "Demasiados intentos seguidos. Espera un momento." },
      {
        status: 429,
        headers: { ...MOBILE_NO_STORE_HEADERS, "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  const orderId = (params.id || "").trim();
  const body = (await req.json().catch(() => ({}))) as {
    channel?: "CARD" | "SPEI";
    outcome?: "APPROVED" | "DECLINED";
    cardBrand?: string;
    cardLast4?: string;
    failureReason?: string;
    used3ds?: boolean;
  };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, userId: true, paymentMethod: true, status: true, isPaid: true },
  });

  if (!order) {
    return NextResponse.json(
      { ok: false, message: "Orden no encontrada" },
      { status: 404, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
  if (order.userId !== user.id) {
    return NextResponse.json(
      { ok: false, message: "No autorizado" },
      { status: 403, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
  if (order.paymentMethod !== "ONLINE") {
    return NextResponse.json(
      { ok: false, message: "Esta orden no usa pago electrónico en línea" },
      { status: 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
  if (order.isPaid) {
    return NextResponse.json(
      { ok: false, message: "Esta orden ya fue pagada" },
      { status: 409, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
  if (order.status !== "PENDING_PAYMENT") {
    return NextResponse.json(
      { ok: false, message: "La orden ya no admite cobro en este estado" },
      { status: 409, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const channel = body.channel === "SPEI" ? "SPEI" : "CARD";
  const outcome = body.outcome === "DECLINED" ? "DECLINED" : "APPROVED";
  const rawBrand = (body.cardBrand || (channel === "SPEI" ? "spei" : "visa")).trim().toLowerCase();
  const safeBrand = ALLOWED_BRANDS.has(rawBrand) ? rawBrand : "unknown";
  const safeLast4 =
    channel === "SPEI"
      ? "SPEI"
      : typeof body.cardLast4 === "string" && /^\d{4}$/.test(body.cardLast4.trim())
      ? body.cardLast4.trim()
      : "4242";

  if (outcome === "DECLINED") {
    const cleanReason =
      typeof body.failureReason === "string" && body.failureReason.trim().length > 0
        ? body.failureReason.trim().slice(0, 250)
        : "Tarjeta rechazada por el banco emisor: fondos insuficientes (código 51).";

    await recordOrderPaymentFailure({
      orderId,
      provider: "sandbox",
      reason: cleanReason,
      cardBrand: safeBrand,
      cardLast4: safeLast4,
    });

    return NextResponse.json(
      { ok: false, declined: true, message: cleanReason },
      { status: 402, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  const prefix = channel === "SPEI" ? "SBX-SPEI" : body.used3ds ? "SBX-3DS" : "SBX-CARD";
  const randomToken = Math.random().toString(36).slice(2, 8).toUpperCase();
  const transactionId = `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomToken}`;

  const result = await markOrderPaidAtomic({
    orderId,
    provider: "sandbox",
    transactionId,
    cardBrand: safeBrand,
    cardLast4: safeLast4,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message },
      { status: result.statusCode || 400, headers: MOBILE_NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      receiptNumber: result.receiptNumber,
      transactionId: result.transactionId,
      cardBrand: result.cardBrand,
      cardLast4: result.cardLast4,
      message:
        channel === "SPEI"
          ? "Transferencia SPEI simulada acreditada. Tu pedido pasó a preparación."
          : body.used3ds
          ? "Autenticación 3D Secure aprobada. Tu pedido pasó a preparación."
          : "Pago simulado aprobado. Tu pedido pasó a preparación.",
    },
    { headers: MOBILE_NO_STORE_HEADERS }
  );
}
