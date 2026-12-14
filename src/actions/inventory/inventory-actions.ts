"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { StockMovementType } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

class InventoryActionError extends Error {}

const requireAdminUser = async () => {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string } | undefined;
  if (!session?.user || !user?.id || user.role !== "admin") {
    return null;
  }
  return user;
};

export const getInventoryAndKardex = async () => {
  const admin = await requireAdminUser();
  if (!admin) {
    return { ok: false as const, message: "No autorizado" };
  }

  const [variants, movements] = await Promise.all([
    prisma.productVariant.findMany({
      orderBy: [{ stock: "asc" }, { sku: "asc" }],
      include: {
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
            price: true,
            isActive: true,
            category: { select: { name: true } },
          },
        },
      },
    }),
    prisma.stockMovement.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
      include: {
        product: { select: { title: true } },
        variant: { select: { sku: true, size: true } },
      },
    }),
  ]);

  const totalUnits = variants.reduce((acc, v) => acc + v.stock, 0);
  const lowStockCount = variants.filter((v) => v.product.isActive && v.stock <= 3).length;
  const outOfStockCount = variants.filter((v) => v.product.isActive && v.stock === 0).length;

  return {
    ok: true as const,
    summary: {
      totalSkus: variants.length,
      totalUnits,
      lowStockCount,
      outOfStockCount,
    },
    variants: variants.map((v) => ({
      id: v.id,
      productId: v.productId,
      productTitle: v.product.title,
      categoryName: v.product.category.name,
      isActive: v.product.isActive,
      size: v.size,
      sku: v.sku,
      barcode: v.barcode,
      stock: v.stock,
      reserved: v.reserved,
      weightGrams: v.weightGrams,
    })),
    movements: movements.map((m) => ({
      id: m.id,
      productTitle: m.product.title,
      sku: m.variant?.sku || "N/A",
      size: m.variant?.size || "-",
      type: m.type,
      quantity: m.quantity,
      previousStock: m.previousStock,
      newStock: m.newStock,
      note: m.note,
      createdBy: m.createdBy,
      createdAt: m.createdAt.toISOString(),
    })),
  };
};

interface RecordMovementInput {
  variantId: string;
  type: "PURCHASE_IN" | "RETURN_IN" | "ADJUSTMENT" | "SHRINKAGE";
  quantity: number;
  note: string;
}

const ALLOWED_MANUAL_TYPES = new Set<StockMovementType>([
  StockMovementType.PURCHASE_IN,
  StockMovementType.RETURN_IN,
  StockMovementType.ADJUSTMENT,
  StockMovementType.SHRINKAGE,
]);

export const recordStockMovement = async (input: RecordMovementInput) => {
  const admin = await requireAdminUser();
  if (!admin) {
    return { ok: false, message: "No autorizado" };
  }

  const cleanVariantId = typeof input.variantId === "string" ? input.variantId.trim() : "";
  const cleanNote = typeof input.note === "string" ? input.note.trim().slice(0, 180) : "";
  const qtyRaw = Number(input.quantity);

  if (!cleanVariantId || !Number.isSafeInteger(qtyRaw) || qtyRaw === 0) {
    return { ok: false, message: "Ingresa una cantidad entera distinta de cero" };
  }

  if (!ALLOWED_MANUAL_TYPES.has(input.type)) {
    return { ok: false, message: "Tipo de movimiento inválido" };
  }

  if (cleanNote.length < 3) {
    return { ok: false, message: "Indica un motivo breve para el Kardex (mín. 3 caracteres)" };
  }

  const signedDelta =
    input.type === "SHRINKAGE"
      ? -Math.abs(qtyRaw)
      : input.type === "PURCHASE_IN" || input.type === "RETURN_IN"
      ? Math.abs(qtyRaw)
      : qtyRaw;

  try {
    const out = await prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.findUnique({
        where: { id: cleanVariantId },
        include: { product: { select: { id: true, title: true } } },
      });

      if (!variant) {
        throw new InventoryActionError("Variante SKU no encontrada");
      }

      const nextStock = variant.stock + signedDelta;
      if (nextStock < 0) {
        throw new InventoryActionError(
          `El stock de ${variant.sku} no puede quedar negativo (actual: ${variant.stock})`
        );
      }

      await tx.productVariant.update({
        where: { id: variant.id },
        data: { stock: nextStock },
      });

      const aggregate = await tx.productVariant.aggregate({
        where: { productId: variant.productId },
        _sum: { stock: true },
      });
      const productTotalStock = aggregate._sum.stock ?? 0;

      await tx.product.update({
        where: { id: variant.productId },
        data: { inStock: productTotalStock },
      });

      await tx.stockMovement.create({
        data: {
          productId: variant.productId,
          variantId: variant.id,
          type: input.type,
          quantity: signedDelta,
          previousStock: variant.stock,
          newStock: nextStock,
          note: `${cleanNote} (${variant.sku})`,
          createdBy: admin.id!,
        },
      });

      return { sku: variant.sku, previousStock: variant.stock, newStock: nextStock };
    });

    revalidatePath("/admin/inventory");
    revalidatePath("/admin/pos");
    revalidatePath("/admin/products");
    revalidatePath("/");

    return {
      ok: true,
      message: `Kardex actualizado para ${out.sku}: ${out.previousStock} -> ${out.newStock}`,
    };
  } catch (error: unknown) {
    console.error("Error en movimiento Kardex:", error);
    return {
      ok: false,
      message: error instanceof InventoryActionError ? error.message : "No se pudo registrar el movimiento",
    };
  }
};
