"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { CouponType } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import type { AppliedCouponSummary } from "@/lib/pricing";

const requireAdmin = async () => {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "admin") {
    return null;
  }
  return session.user;
};

export const validateCoupon = async (
  rawCode: string,
  subTotal: number
): Promise<{ ok: boolean; coupon: AppliedCouponSummary | null; message: string }> => {
  const cleanCode = typeof rawCode === "string" ? rawCode.trim().toUpperCase() : "";
  if (!cleanCode) {
    return { ok: false, coupon: null, message: "Ingresa un código de cupón" };
  }

  const cleanSubTotal = Number.isFinite(subTotal) ? Math.max(0, subTotal) : 0;

  try {
    const coupon = await prisma.coupon.findUnique({
      where: { code: cleanCode },
    });

    if (!coupon || !coupon.isActive) {
      return { ok: false, coupon: null, message: "El cupón no existe o no está vigente" };
    }

    if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
      return { ok: false, coupon: null, message: "Este cupón ya expiró" };
    }

    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      return { ok: false, coupon: null, message: "Este cupón alcanzó el máximo de usos" };
    }

    if (cleanSubTotal < coupon.minOrderAmount) {
      return {
        ok: false,
        coupon: null,
        message: `El cupón ${coupon.code} requiere una compra mínima de $${coupon.minOrderAmount.toFixed(2)} MXN`,
      };
    }

    return {
      ok: true,
      coupon: {
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        minOrderAmount: coupon.minOrderAmount,
        description: coupon.description,
      },
      message: `Cupón ${coupon.code} aplicado correctamente`,
    };
  } catch (error) {
    console.error("Error al validar cupón:", error);
    return { ok: false, coupon: null, message: "No se pudo validar el cupón" };
  }
};

export const getCouponsAdmin = async () => {
  const admin = await requireAdmin();
  if (!admin) {
    return { ok: false as const, coupons: [], message: "No autorizado" };
  }

  const coupons = await prisma.coupon.findMany({
    orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
  });

  return { ok: true as const, coupons };
};

interface CreateCouponInput {
  code: string;
  description: string;
  type: CouponType;
  value: number;
  minOrderAmount: number;
  maxUses?: number | null;
}

export const createCoupon = async (input: CreateCouponInput) => {
  const admin = await requireAdmin();
  if (!admin) {
    return { ok: false, message: "No autorizado" };
  }

  const cleanCode = (input.code || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 24);
  const cleanDesc = (input.description || "").trim().slice(0, 140);
  const val = Number(input.value) || 0;
  const minAmount = Math.max(0, Number(input.minOrderAmount) || 0);
  const maxUses =
    input.maxUses && Number.isFinite(Number(input.maxUses)) && Number(input.maxUses) > 0
      ? Math.floor(Number(input.maxUses))
      : null;

  if (cleanCode.length < 3 || cleanDesc.length < 4) {
    return {
      ok: false,
      message: "Código (mín. 3 caracteres) y descripción son obligatorios",
    };
  }

  if (input.type === CouponType.PERCENTAGE && (val <= 0 || val > 80)) {
    return { ok: false, message: "El porcentaje de descuento debe estar entre 1% y 80%" };
  }

  if (input.type === CouponType.FIXED && val <= 0) {
    return { ok: false, message: "El monto fijo debe ser mayor a $0 MXN" };
  }

  try {
    const existing = await prisma.coupon.findUnique({ where: { code: cleanCode } });
    if (existing) {
      return { ok: false, message: `Ya existe un cupón con código ${cleanCode}` };
    }

    await prisma.coupon.create({
      data: {
        code: cleanCode,
        description: cleanDesc,
        type: input.type,
        value: input.type === CouponType.FREE_SHIPPING ? 0 : val,
        minOrderAmount: minAmount,
        maxUses,
        isActive: true,
      },
    });

    revalidatePath("/admin/coupons");
    revalidatePath("/checkout");
    return { ok: true, message: `Cupón ${cleanCode} creado correctamente` };
  } catch (error) {
    console.error("Error al crear cupón:", error);
    return { ok: false, message: "No se pudo crear el cupón" };
  }
};

export const toggleCouponActive = async (couponId: string) => {
  const admin = await requireAdmin();
  if (!admin) {
    return { ok: false, message: "No autorizado" };
  }

  const existing = await prisma.coupon.findUnique({ where: { id: couponId } });
  if (!existing) {
    return { ok: false, message: "Cupón no encontrado" };
  }

  await prisma.coupon.update({
    where: { id: couponId },
    data: { isActive: !existing.isActive },
  });

  revalidatePath("/admin/coupons");
  return {
    ok: true,
    message: `Cupón ${existing.code} ${existing.isActive ? "desactivado" : "activado"}`,
  };
};
