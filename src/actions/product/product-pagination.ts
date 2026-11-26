"use server";

import prisma from "@/lib/prisma";
import { Gender, Prisma } from "@prisma/client";

interface PaginationOptions {
  page?: number;
  take?: number;
  gender?: Gender;
  searchQuery?: string;
  includeInactive?: boolean;
}

export const getPaginatedProductsWithImages = async ({
  page = 1,
  take = 12,
  gender,
  searchQuery,
  includeInactive = false,
}: PaginationOptions) => {
  if (isNaN(Number(page))) page = 1;
  if (page < 1) page = 1;

  try {
    const whereCondition: Prisma.ProductWhereInput = {};
    if (!includeInactive) whereCondition.isActive = true;
    if (gender) whereCondition.gender = gender;
    
    if (searchQuery) {
      whereCondition.OR = [
        {
          title: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
      ];
    }

    // 1. Obtener los productos
    const products = await prisma.product.findMany({
      take: take,
      skip: (page - 1) * take,
      where: whereCondition,
      include: {
        ProductImage: {
          take: 2,
          select: {
            url: true,
          },
        },
      },
    });

    // 2. Obtener el total de páginas
    const totalCount = await prisma.product.count({
      where: whereCondition,
    });
    const totalPages = Math.ceil(totalCount / take);

    return {
      currentPage: page,
      totalPages: totalPages,
      products: products.map((product) => ({
        ...product,
        images: product.ProductImage.map((image) => image.url),
      })),
    };
  } catch (error) {
    console.error(error);
    throw new Error("No se pudo cargar los productos");
  }
};
