"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

const requireAdmin = async () => {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  return Boolean(session?.user && role === "admin");
};

export const createCategory = async (name: string) => {
  if (!(await requireAdmin())) {
    return { ok: false, message: "No tiene permisos de administrador" };
  }

  const cleanName = typeof name === "string" ? name.trim() : "";
  if (cleanName.length < 2 || cleanName.length > 60) {
    return { ok: false, message: "El nombre debe tener entre 2 y 60 caracteres" };
  }

  try {
    const duplicate = await prisma.category.findFirst({
      where: { name: { equals: cleanName, mode: "insensitive" } },
      select: { id: true },
    });
    if (duplicate) {
      return { ok: false, message: "Ya existe una categoría con ese nombre" };
    }

    const category = await prisma.category.create({
      data: { name: cleanName },
    });

    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    revalidatePath("/");

    return { ok: true, category, message: "Categoría creada" };
  } catch (error) {
    console.error("Error al crear categoría:", error);
    return { ok: false, message: "No se pudo crear la categoría" };
  }
};

export const updateCategory = async (id: string, name: string) => {
  if (!(await requireAdmin())) {
    return { ok: false, message: "No tiene permisos de administrador" };
  }

  const cleanId = typeof id === "string" ? id.trim() : "";
  const cleanName = typeof name === "string" ? name.trim() : "";
  if (!cleanId || cleanName.length < 2 || cleanName.length > 60) {
    return { ok: false, message: "Datos inválidos para actualizar la categoría" };
  }

  try {
    const duplicate = await prisma.category.findFirst({
      where: {
        name: { equals: cleanName, mode: "insensitive" },
        NOT: { id: cleanId },
      },
      select: { id: true },
    });
    if (duplicate) {
      return { ok: false, message: "Ya existe otra categoría con ese nombre" };
    }

    const category = await prisma.category.update({
      where: { id: cleanId },
      data: { name: cleanName },
    });

    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    revalidatePath("/");

    return { ok: true, category, message: "Categoría actualizada" };
  } catch (error) {
    console.error("Error al actualizar categoría:", error);
    return { ok: false, message: "No se pudo actualizar la categoría" };
  }
};

export const deleteCategory = async (id: string) => {
  if (!(await requireAdmin())) {
    return { ok: false, message: "No tiene permisos de administrador" };
  }

  const cleanId = typeof id === "string" ? id.trim() : "";
  if (!cleanId) {
    return { ok: false, message: "Identificador inválido" };
  }

  try {
    const count = await prisma.product.count({
      where: { categoryId: cleanId },
    });
    if (count > 0) {
      return {
        ok: false,
        message: `No se puede eliminar porque tiene ${count} producto(s) asignado(s). Muévelos antes de eliminar.`,
      };
    }

    await prisma.category.delete({
      where: { id: cleanId },
    });

    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    revalidatePath("/");

    return { ok: true, message: "Categoría eliminada" };
  } catch (error) {
    console.error("Error al eliminar categoría:", error);
    return { ok: false, message: "No se pudo eliminar la categoría" };
  }
};
