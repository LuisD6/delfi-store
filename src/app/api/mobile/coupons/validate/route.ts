import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { calculateOrderPricing, type AppliedCouponSummary } from "@/lib/pricing";
import { MOBILE_NO_STORE_HEADERS } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      code?: string;
      subTotal?: number;
      deliveryFee?: number;
      isPickup?: boolean;
    };

    const code = typeof body.code === "string" ? body.code.trim().toUpperCase().slice(0, 24) : "";
    const subTotalCents = Math.max(0, Math.round(Number(body.subTotal || 0) * 100));
    const baseDeliveryFeeCents = Math.max(0, Math.round(Number(body.deliveryFee || 0) * 100));
    const isPickup = Boolean(body.isPickup);

    if (!code) {
      return NextResponse.json(
        { ok: false, message: "Ingresa un código de cupón" },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }

    const coupon = await prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) {
      return NextResponse.json(
        { ok: false, message: `El cupón "${code}" no existe o ya no está activo` },
        { status: 404, headers: MOBILE_NO_STORE_HEADERS }
      );
    }
    if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { ok: false, message: `El cupón "${code}" ya expiró` },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }
    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json(
        { ok: false, message: `El cupón "${code}" alcanzó su límite de usos` },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }
    if (subTotalCents < Math.round(coupon.minOrderAmount * 100)) {
      return NextResponse.json(
        {
          ok: false,
          message: `El cupón "${code}" requiere compra mínima de $${coupon.minOrderAmount.toFixed(2)} MXN`,
        },
        { status: 400, headers: MOBILE_NO_STORE_HEADERS }
      );
    }

    const summary: AppliedCouponSummary = {
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minOrderAmount: coupon.minOrderAmount,
      description: coupon.description,
    };

    const pricing = calculateOrderPricing({
      subTotalCents,
      baseDeliveryFeeCents,
      isPickup,
      coupon: summary,
    });

    return NextResponse.json(
      {
        ok: true,
        coupon: summary,
        pricing,
        message: `Cupón ${coupon.code} aplicado: ${coupon.description}`,
      },
      { headers: MOBILE_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error en /api/mobile/coupons/validate:", error);
    return NextResponse.json(
      { ok: false, message: "No se pudo validar el cupón" },
      { status: 500, headers: MOBILE_NO_STORE_HEADERS }
    );
  }
}
