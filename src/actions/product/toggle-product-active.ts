"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const toggleProductActive = async (productId: string, isActive: boolean) => {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return { ok: false, message: "Debe estar autenticado" };
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return { ok: false, message: "No tiene permisos de administrador" };
  }

  const cleanId = typeof productId === "string" ? productId.trim() : "";
  if (!cleanId) {
    return { ok: false, message: "Identificador de producto inválido" };
  }

  try {
    const updated = await prisma.product.update({
      where: { id: cleanId },
      data: { isActive: Boolean(isActive) },
      select: { id: true, slug: true, gender: true, isActive: true },
    });

    revalidatePath("/");
    revalidatePath("/admin/products");
    revalidatePath(`/product/${updated.slug}`);
    revalidatePath(`/category/${updated.gender}`);
    revalidatePath("/search");

    return {
      ok: true,
      isActive: updated.isActive,
      message: updated.isActive ? "Producto activado en catálogo" : "Producto desactivado del catálogo",
    };
  } catch (error: unknown) {
    console.error("Error al cambiar disponibilidad del producto:", error);
    return {
      ok: false,
      message: "No se pudo actualizar la disponibilidad del producto",
    };
  }
};
