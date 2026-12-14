import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json(
      { error: "No autenticado" },
      { status: 401, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  const sessionUser = session.user as { id?: string; role?: string };
  const cleanId = typeof context?.params?.id === "string" ? context.params.id.trim() : "";

  if (!cleanId) {
    return NextResponse.json(
      { error: "Orden inválida" },
      { status: 400, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  const order = await prisma.order.findUnique({
    where: { id: cleanId },
    select: {
      id: true,
      userId: true,
      status: true,
      isPaid: true,
      paidAt: true,
      deliveredAt: true,
      shippedAt: true,
      carrierName: true,
      trackingNumber: true,
      deliveryPin: true,
      channel: true,
      cancelledAt: true,
      cancellationReason: true,
      paymentProvider: true,
      transactionId: true,
      cardBrand: true,
      cardLast4: true,
      paymentFailureReason: true,
      receiptNumber: true,
      updatedAt: true,
    },
  });

  if (!order) {
    return NextResponse.json(
      { error: "Orden no encontrada" },
      { status: 404, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  if (order.userId !== sessionUser.id && sessionUser.role !== "admin") {
    return NextResponse.json(
      { error: "No autorizado" },
      { status: 403, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  return NextResponse.json(
    {
      id: order.id,
      status: order.status,
      isPaid: order.isPaid,
      paidAt: order.paidAt,
      deliveredAt: order.deliveredAt,
      shippedAt: order.shippedAt,
      carrierName: order.carrierName,
      trackingNumber: order.trackingNumber,
      deliveryPin: order.deliveryPin,
      channel: order.channel,
      cancelledAt: order.cancelledAt,
      cancellationReason: order.cancellationReason,
      paymentProvider: order.paymentProvider,
      transactionId: order.transactionId,
      cardBrand: order.cardBrand,
      cardLast4: order.cardLast4,
      paymentFailureReason: order.paymentFailureReason,
      receiptNumber: order.receiptNumber,
      updatedAt: order.updatedAt.toISOString(),
    },
    { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
