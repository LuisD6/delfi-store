"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { del } from "@vercel/blob";
import fs from "fs";
import path from "path";

export const deleteProduct = async (productId: string) => {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return { ok: false, message: "Debe estar autenticado" };
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return { ok: false, message: "No tiene permisos de administrador" };
  }

  const cleanId = typeof productId === "string" ? productId.trim() : "";
  if (!cleanId) {
    return { ok: false, message: "Producto inválido" };
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id: cleanId },
      include: { ProductImage: true },
    });

    if (!product) {
      return { ok: false, message: "El producto no existe" };
    }

    const orderRefs = await prisma.orderItem.count({
      where: { productId: cleanId },
    });

    if (orderRefs > 0) {
      await prisma.product.update({
        where: { id: cleanId },
        data: { isActive: false, inStock: 0 },
      });

      revalidatePath("/admin/products");
      revalidatePath("/");
      revalidatePath(`/product/${product.slug}`);

      return {
        ok: true,
        mode: "archived" as const,
        message:
          "El producto ya forma parte de órdenes existentes; se desactivó y ocultó del catálogo para preservar el historial.",
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({
        where: { productId: cleanId },
      });
      await tx.product.delete({
        where: { id: cleanId },
      });
    });

    for (const img of product.ProductImage) {
      if (img.url.includes(".public.blob.vercel-storage.com")) {
        const remaining = await prisma.productImage.count({
          where: { url: img.url },
        });
        const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
        if (remaining === 0 && blobToken) {
          await del(img.url, { token: blobToken }).catch(() => undefined);
        }
      } else if (!img.url.startsWith("http://") && !img.url.startsWith("https://")) {
        const remaining = await prisma.productImage.count({
          where: { url: img.url },
        });
        if (remaining === 0) {
          const safeBase = path.basename(img.url);
          const localPath = path.join(process.cwd(), "public", "products", safeBase);
          if (fs.existsSync(localPath)) {
            fs.unlinkSync(localPath);
          }
        }
      }
    }

    revalidatePath("/admin/products");
    revalidatePath("/");
    revalidatePath(`/product/${product.slug}`);

    return {
      ok: true,
      mode: "deleted" as const,
      message: "Producto eliminado definitivamente del catálogo",
    };
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    return {
      ok: false,
      message: "No se pudo eliminar el producto",
    };
  }
};
