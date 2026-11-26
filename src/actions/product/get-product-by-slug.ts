"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const getProductBySlug = async (slug: string, includeInactive = false) => {
  try {
    let allowInactive = false;
    if (includeInactive) {
      const session = await getServerSession(authOptions);
      const role = (session?.user as { role?: string } | undefined)?.role;
      allowInactive = role === "admin";
    }

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        ProductImage: {
          select: {
            id: true,
            url: true,
          },
        },
      },
    });

    if (!product || (!allowInactive && !product.isActive)) return null;

    return {
      ...product,
      images: product.ProductImage.map((image) => image.url),
      ProductImage: product.ProductImage,
    };
  } catch (error) {
    console.error(error);
    throw new Error("Error al obtener producto por slug");
  }
};
