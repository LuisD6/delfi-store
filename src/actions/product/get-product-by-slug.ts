"use server";

import prisma from "@/lib/prisma";

export const getProductBySlug = async (slug: string, includeInactive = false) => {
  try {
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

    if (!product || (!includeInactive && !product.isActive)) return null;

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
